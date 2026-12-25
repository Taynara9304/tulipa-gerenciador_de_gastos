require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const axios = require('axios');
const { PrismaClient } = require('@prisma/client');
const { authMiddleware, JWT_SECRET } = require('./middleware/auth');
const { standardizeProductName, normalizeKey, guessCategorySlug } = require('./utils/productNormalizer');
const { fetchAndParseNfce } = require('./utils/nfceParser');

const prisma = new PrismaClient();
const app = express();

app.use(cors());
app.use(express.json());

async function ensureHouseMember(userId, houseId) {
  return prisma.houseMember.findUnique({ where: { userId_houseId: { userId, houseId } } });
}

async function upsertHouseProduct(houseId, rawName, unitPrice, categoryIdOverride = null) {
  const cleanName = standardizeProductName(rawName);
  const key = normalizeKey(cleanName);
  const existing = await prisma.product.findUnique({
    where: { houseId_normalizedKey: { houseId, normalizedKey: key } },
    include: { category: true },
  });

  if (existing) {
    const aliases = existing.rawAliases.includes(rawName) ? existing.rawAliases : [...existing.rawAliases, rawName];
    return prisma.product.update({
      where: { id: existing.id },
      data: {
        lastUnitPrice: unitPrice > 0 ? unitPrice : existing.lastUnitPrice,
        rawAliases: aliases,
        ...(categoryIdOverride ? { categoryId: categoryIdOverride } : {}),
      },
      include: { category: true },
    });
  }

  let categoryId = categoryIdOverride;
  if (!categoryId) {
    const slug = guessCategorySlug(cleanName);
    const cat = await prisma.category.findUnique({ where: { slug } })
      || await prisma.category.findUnique({ where: { slug: 'sem-categoria' } });
    categoryId = cat.id;
  }

  return prisma.product.create({
    data: { houseId, categoryId, name: cleanName, normalizedKey: key, rawAliases: [rawName], lastUnitPrice: unitPrice || 0 },
    include: { category: true },
  });
}

async function buildUserPayload(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true, name: true, email: true,
      memberships: {
        include: {
          house: {
            include: { members: { include: { user: { select: { id: true, name: true, email: true } } } } },
          },
        },
      },
    },
  });
  const houses = (user?.memberships || []).map((m) => ({ ...m.house, myRole: m.role }));
  return { user: { id: user.id, name: user.name, email: user.email }, houses };
}

app.get('/health', (_, res) => res.json({ status: 'ok', app: 'Tulípa API v3' }));

app.post('/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password || password.length < 6) {
      return res.status(400).json({ error: 'Nome, e-mail e senha (mín. 6 caracteres) são obrigatórios.' });
    }
    const normalizedEmail = email.trim().toLowerCase();
    if (await prisma.user.findUnique({ where: { email: normalizedEmail } })) {
      return res.status(409).json({ error: 'E-mail já cadastrado.' });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({ data: { name: name.trim(), email: normalizedEmail, passwordHash } });
    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '30d' });
    res.status(201).json({ ...(await buildUserPayload(user.id)), token });
  } catch (err) {
    res.status(500).json({ error: 'Erro ao cadastrar usuário.' });
  }
});

app.post('/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Informe e-mail e senha.' });
    const user = await prisma.user.findUnique({ where: { email: email.trim().toLowerCase() } });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ error: 'E-mail ou senha inválidos.' });
    }
    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '30d' });
    res.json({ ...(await buildUserPayload(user.id)), token });
  } catch (err) {
    res.status(500).json({ error: 'Erro ao fazer login.' });
  }
});

app.post('/auth/google', async (req, res) => {
  try {
    const { accessToken, idToken } = req.body;
    let profile;
    if (idToken) {
      const r = await axios.get(`https://oauth2.googleapis.com/tokeninfo?id_token=${idToken}`);
      profile = { email: r.data.email, name: r.data.name || r.data.email.split('@')[0] };
    } else if (accessToken) {
      const r = await axios.get('https://www.googleapis.com/userinfo/v2/me', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      profile = { email: r.data.email, name: r.data.name || r.data.email.split('@')[0] };
    } else {
      return res.status(400).json({ error: 'Token do Google não fornecido.' });
    }
    const email = profile.email.toLowerCase();
    let user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      const randomPass = await bcrypt.hash(crypto.randomBytes(24).toString('hex'), 10);
      user = await prisma.user.create({ data: { name: profile.name, email, passwordHash: randomPass } });
    }
    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '30d' });
    res.json({ ...(await buildUserPayload(user.id)), token });
  } catch (err) {
    res.status(401).json({ error: 'Falha ao validar login com Google.' });
  }
});

app.post('/auth/facebook', async (req, res) => {
  try {
    const { accessToken } = req.body;
    if (!accessToken) return res.status(400).json({ error: 'Token do Facebook não fornecido.' });
    const r = await axios.get(`https://graph.facebook.com/me?fields=id,name,email&access_token=${accessToken}`);
    const email = (r.data.email || `${r.data.id}@facebook.tulipa.app`).toLowerCase();
    const name = r.data.name || 'Usuário Facebook';
    let user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      const randomPass = await bcrypt.hash(crypto.randomBytes(24).toString('hex'), 10);
      user = await prisma.user.create({ data: { name, email, passwordHash: randomPass } });
    }
    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '30d' });
    res.json({ ...(await buildUserPayload(user.id)), token });
  } catch (err) {
    res.status(401).json({ error: 'Falha ao validar login com Facebook.' });
  }
});

app.post('/auth/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Informe o e-mail.' });
    const user = await prisma.user.findUnique({ where: { email: email.trim().toLowerCase() } });
    if (!user) return res.json({ message: 'Se o e-mail estiver cadastrado, um código foi gerado.' });
    const code = String(Math.floor(100000 + Math.random() * 900000));
    await prisma.passwordReset.create({
      data: { userId: user.id, code, expiresAt: new Date(Date.now() + 30 * 60 * 1000) },
    });
    res.json({ message: 'Código de recuperação gerado com sucesso!', devCode: code });
  } catch (err) {
    res.status(500).json({ error: 'Erro ao solicitar recuperação de senha.' });
  }
});

app.post('/auth/reset-password', async (req, res) => {
  try {
    const { email, code, newPassword } = req.body;
    if (!email || !code || !newPassword || newPassword.length < 6) {
      return res.status(400).json({ error: 'Preencha todos os campos (senha mín. 6 caracteres).' });
    }
    const user = await prisma.user.findUnique({ where: { email: email.trim().toLowerCase() } });
    if (!user) return res.status(404).json({ error: 'Usuário não encontrado.' });
    const reset = await prisma.passwordReset.findFirst({
      where: { userId: user.id, code: String(code).trim(), used: false, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: 'desc' },
    });
    if (!reset) return res.status(400).json({ error: 'Código inválido ou expirado.' });
    const passwordHash = await bcrypt.hash(newPassword, 10);
    await prisma.$transaction([
      prisma.user.update({ where: { id: user.id }, data: { passwordHash } }),
      prisma.passwordReset.update({ where: { id: reset.id }, data: { used: true } }),
    ]);
    res.json({ message: 'Senha redefinida com sucesso!' });
  } catch (err) {
    res.status(500).json({ error: 'Erro ao redefinir senha.' });
  }
});

app.get('/auth/me', authMiddleware, async (req, res) => {
  try { res.json(await buildUserPayload(req.userId)); }
  catch { res.status(404).json({ error: 'Usuário não encontrado.' }); }
});

app.get('/categories', authMiddleware, async (_, res) => {
  res.json(await prisma.category.findMany({ orderBy: { name: 'asc' } }));
});

app.post('/houses', authMiddleware, async (req, res) => {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) return res.status(400).json({ error: 'Nome da casa obrigatório.' });
    const inviteCode = crypto.randomBytes(3).toString('hex').toUpperCase();
    const house = await prisma.house.create({
      data: {
        name: name.trim(),
        inviteCode,
        members: { create: { userId: req.userId, role: 'adm' } },
        simLists: { create: { name: 'Lista Principal' } },
      },
      include: { members: { include: { user: { select: { id: true, name: true, email: true } } } } },
    });
    res.status(201).json({ ...house, myRole: 'adm' });
  } catch {
    res.status(500).json({ error: 'Erro ao criar casa.' });
  }
});

app.post('/houses/join', authMiddleware, async (req, res) => {
  try {
    const code = (req.body.inviteCode || '').trim().toUpperCase();
    if (!code) return res.status(400).json({ error: 'Informe o código de convite.' });
    const house = await prisma.house.findUnique({ where: { inviteCode: code } });
    if (!house) return res.status(404).json({ error: 'Código de convite inválido.' });
    await prisma.houseMember.upsert({
      where: { userId_houseId: { userId: req.userId, houseId: house.id } },
      update: {},
      create: { userId: req.userId, houseId: house.id, role: 'membro' },
    });
    const fullHouse = await prisma.house.findUnique({
      where: { id: house.id },
      include: { members: { include: { user: { select: { id: true, name: true, email: true } } } } },
    });
    res.json({ ...fullHouse, myRole: 'membro' });
  } catch {
    res.status(500).json({ error: 'Erro ao entrar na casa.' });
  }
});

app.get('/houses/:houseId/bills', authMiddleware, async (req, res) => {
  if (!(await ensureHouseMember(req.userId, req.params.houseId))) return res.status(403).json({ error: 'Acesso negado.' });
  res.json(await prisma.bill.findMany({ where: { houseId: req.params.houseId }, include: { category: true }, orderBy: { dueDate: 'asc' } }));
});

app.post('/houses/:houseId/bills', authMiddleware, async (req, res) => {
  try {
    if (!(await ensureHouseMember(req.userId, req.params.houseId))) return res.status(403).json({ error: 'Acesso negado.' });
    const { name, amount, dueDay, categoryId, remind } = req.body;
    if (!name || !amount || !categoryId) return res.status(400).json({ error: 'Nome, valor e categoria são obrigatórios.' });
    const now = new Date();
    const day = Math.min(31, Math.max(1, parseInt(dueDay, 10) || now.getDate()));
    const dueDate = new Date(now.getFullYear(), now.getMonth(), day);
    const bill = await prisma.bill.create({
      data: { houseId: req.params.houseId, categoryId, name: name.trim(), amount: Number(amount), dueDay: day, dueDate, remind: remind !== false, status: dueDate < now ? 'Atrasado' : 'Pendente' },
      include: { category: true },
    });
    res.status(201).json(bill);
  } catch {
    res.status(500).json({ error: 'Erro ao cadastrar conta.' });
  }
});

app.patch('/houses/:houseId/bills/:billId', authMiddleware, async (req, res) => {
  if (!(await ensureHouseMember(req.userId, req.params.houseId))) return res.status(403).json({ error: 'Acesso negado.' });
  const { status, name, amount, remind } = req.body;
  const bill = await prisma.bill.update({
    where: { id: req.params.billId },
    data: {
      ...(name !== undefined ? { name } : {}),
      ...(amount !== undefined ? { amount: Number(amount) } : {}),
      ...(remind !== undefined ? { remind } : {}),
      ...(status !== undefined ? { status, paidAt: status === 'Pago' ? new Date() : null } : {}),
    },
    include: { category: true },
  });
  res.json(bill);
});

app.delete('/houses/:houseId/bills/:billId', authMiddleware, async (req, res) => {
  if (!(await ensureHouseMember(req.userId, req.params.houseId))) return res.status(403).json({ error: 'Acesso negado.' });
  await prisma.bill.delete({ where: { id: req.params.billId } });
  res.json({ message: 'Conta removida.' });
});

app.get('/houses/:houseId/products', authMiddleware, async (req, res) => {
  if (!(await ensureHouseMember(req.userId, req.params.houseId))) return res.status(403).json({ error: 'Acesso negado.' });
  res.json(await prisma.product.findMany({ where: { houseId: req.params.houseId }, include: { category: true }, orderBy: { name: 'asc' } }));
});

app.post('/houses/:houseId/receipts/parse', authMiddleware, async (req, res) => {
  try {
    if (!(await ensureHouseMember(req.userId, req.params.houseId))) return res.status(403).json({ error: 'Acesso negado.' });
    res.json(await fetchAndParseNfce(req.body.qrCodeUrl));
  } catch {
    res.status(400).json({ error: 'Não foi possível ler os dados desta nota fiscal.' });
  }
});

app.get('/houses/:houseId/purchases', authMiddleware, async (req, res) => {
  if (!(await ensureHouseMember(req.userId, req.params.houseId))) return res.status(403).json({ error: 'Acesso negado.' });
  res.json(await prisma.purchase.findMany({ where: { houseId: req.params.houseId }, include: { items: { include: { product: { include: { category: true } } } } }, orderBy: { date: 'desc' } }));
});

app.post('/houses/:houseId/purchases', authMiddleware, async (req, res) => {
  try {
    if (!(await ensureHouseMember(req.userId, req.params.houseId))) return res.status(403).json({ error: 'Acesso negado.' });
    const { store, total, items, qrCodeUrl, source } = req.body;
    if (!items || !Array.isArray(items) || items.length === 0) return res.status(400).json({ error: 'A compra precisa ter ao menos um item.' });
    const resolvedItems = [];
    for (const item of items) {
      const product = item.productId
        ? await prisma.product.findUnique({ where: { id: item.productId } })
        : await upsertHouseProduct(req.params.houseId, item.name || item.rawName, Number(item.unitPrice) || 0, item.categoryId || null);
      const qty = Number(item.quantity) || 1;
      const unitPrice = Number(item.unitPrice) || product.lastUnitPrice || 0;
      resolvedItems.push({ productId: product.id, quantity: qty, unitPrice, totalPrice: qty * unitPrice });
    }
    const computedTotal = resolvedItems.reduce((s, i) => s + i.totalPrice, 0);
    const purchase = await prisma.purchase.create({
      data: { houseId: req.params.houseId, store: store || 'Compra', total: Number(total) > 0 ? Number(total) : computedTotal, qrCodeUrl: qrCodeUrl || null, source: source || 'qrcode', items: { create: resolvedItems } },
      include: { items: { include: { product: { include: { category: true } } } } },
    });
    res.status(201).json(purchase);
  } catch {
    res.status(500).json({ error: 'Erro ao salvar compra.' });
  }
});

app.get('/houses/:houseId/simulation', authMiddleware, async (req, res) => {
  if (!(await ensureHouseMember(req.userId, req.params.houseId))) return res.status(403).json({ error: 'Acesso negado.' });
  let list = await prisma.simulationList.findFirst({
    where: { houseId: req.params.houseId },
    include: { items: { include: { product: { include: { category: true } } } } },
  });
  if (!list) {
    list = await prisma.simulationList.create({
      data: { houseId: req.params.houseId, name: 'Lista Principal' },
      include: { items: { include: { product: { include: { category: true } } } } },
    });
  }
  res.json(list);
});

app.post('/houses/:houseId/simulation/items', authMiddleware, async (req, res) => {
  try {
    if (!(await ensureHouseMember(req.userId, req.params.houseId))) return res.status(403).json({ error: 'Acesso negado.' });
    const { productId, name, categoryId, unitPrice, quantity } = req.body;
    let list = await prisma.simulationList.findFirst({ where: { houseId: req.params.houseId } });
    if (!list) list = await prisma.simulationList.create({ data: { houseId: req.params.houseId, name: 'Lista Principal' } });
    const product = productId
      ? await prisma.product.findUnique({ where: { id: productId } })
      : await upsertHouseProduct(req.params.houseId, name, Number(unitPrice) || 0, categoryId);
    const simItem = await prisma.simulationItem.create({
      data: { listId: list.id, productId: product.id, quantity: Number(quantity) || 1, unitPrice: Number(unitPrice) || product.lastUnitPrice || 0, checked: false },
      include: { product: { include: { category: true } } },
    });
    res.status(201).json(simItem);
  } catch {
    res.status(500).json({ error: 'Erro ao adicionar item na lista.' });
  }
});

app.patch('/houses/:houseId/simulation/items/:itemId', authMiddleware, async (req, res) => {
  if (!(await ensureHouseMember(req.userId, req.params.houseId))) return res.status(403).json({ error: 'Acesso negado.' });
  const { checked, quantity, unitPrice } = req.body;
  const item = await prisma.simulationItem.update({
    where: { id: req.params.itemId },
    data: {
      ...(checked !== undefined ? { checked } : {}),
      ...(quantity !== undefined ? { quantity: Number(quantity) } : {}),
      ...(unitPrice !== undefined ? { unitPrice: Number(unitPrice) } : {}),
    },
    include: { product: { include: { category: true } } },
  });
  res.json(item);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Tulípa API v3 rodando na porta ${PORT}`));
