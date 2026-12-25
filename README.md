# Tulípa — App Completo (Backend + Mobile)

## 1. Subir o Backend na nuvem (grátis, sem rodar na sua máquina)
1. Crie um banco **PostgreSQL grátis** no [Neon](https://neon.tech) ou [Supabase](https://supabase.com) e copie a `DATABASE_URL`.
2. Suba a pasta `backend/` para um repositório no GitHub.
3. No [Render](https://render.com) (plano gratuito), crie um **Web Service** apontando para a pasta `backend`:
   - **Build Command:** `npm install && npx prisma generate && npx prisma db push && npm run seed`
   - **Start Command:** `npm start`
   - **Variáveis de ambiente:** `DATABASE_URL` e `JWT_SECRET`.
4. Copie a URL gerada pelo Render (ex: `https://tulipa-api.onrender.com`) e cole em `mobile/src/services/api.js`.

## 2. Rodar o App Mobile
```bash
cd mobile
npm install --legacy-peer-deps
npx expo start -c
```

## Regras de negócio implementadas
- **Autenticação real:** JWT + bcryptjs + recuperação de senha com código temporário.
- **Fluxo sem dados mockados:** Ao criar conta, o usuário é direcionado diretamente para **Criar Casa**.
- **Isolamento por casa:** Produtos, contas, compras e listas de simulação pertencem exclusivamente à casa (`houseId`) — nunca são vazados para outras casas/usuários.
- **Padronização de nomes NFC-e:** `productNormalizer.js` expande siglas comuns de supermercado (`ARR PARB` -> `Arroz Parboilizado`, `DET LIQ` -> `Detergente Líquido`) e usa `normalizedKey` único por casa para evitar duplicação.
- **Categorias pré-definidas:** 36 categorias fixas criadas pelo `prisma/seed.js` (usuário não pode criar novas).
- **SafeAreaView corrigido:** Todas as telas usam `react-native-safe-area-context` (`edges={['top', 'bottom']}`) para não sobrepor a barra de status nem os botões do celular.
