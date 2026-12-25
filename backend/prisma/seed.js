const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const PREDEFINED_CATEGORIES = [
  // Contas e utilidades
  { name: 'Moradia', slug: 'moradia', icon: 'home-outline' },
  { name: 'Energia', slug: 'energia', icon: 'flash-outline' },
  { name: 'Água', slug: 'agua', icon: 'water-outline' },
  { name: 'Internet', slug: 'internet', icon: 'wifi-outline' },
  { name: 'Gás', slug: 'gas', icon: 'flame-outline' },
  { name: 'Telefone', slug: 'telefone', icon: 'call-outline' },
  { name: 'Assinatura', slug: 'assinatura', icon: 'repeat-outline' },
  { name: 'Imposto', slug: 'imposto', icon: 'document-text-outline' },
  { name: 'Condomínio', slug: 'condominio', icon: 'business-outline' },
  { name: 'Aluguel', slug: 'aluguel', icon: 'key-outline' },
  { name: 'Seguro', slug: 'seguro', icon: 'shield-checkmark-outline' },
  // Mercado e dia a dia
  { name: 'Alimentação', slug: 'alimentacao', icon: 'fast-food-outline' },
  { name: 'Hortifruti', slug: 'hortifruti', icon: 'leaf-outline' },
  { name: 'Açougue e Peixaria', slug: 'acougue', icon: 'restaurant-outline' },
  { name: 'Padaria', slug: 'padaria', icon: 'cafe-outline' },
  { name: 'Laticínios e Frios', slug: 'laticinios', icon: 'ice-cream-outline' },
  { name: 'Bebidas', slug: 'bebidas', icon: 'beer-outline' },
  { name: 'Mercearia', slug: 'mercearia', icon: 'basket-outline' },
  { name: 'Congelados', slug: 'congelados', icon: 'snow-outline' },
  { name: 'Doces e Snacks', slug: 'doces-snacks', icon: 'nutrition-outline' },
  // Casa e cuidados
  { name: 'Limpeza', slug: 'limpeza', icon: 'sparkles-outline' },
  { name: 'Higiene', slug: 'higiene', icon: 'bandage-outline' },
  { name: 'Beleza e Cuidados', slug: 'beleza', icon: 'flower-outline' },
  { name: 'Utilidades Domésticas', slug: 'utilidades', icon: 'construct-outline' },
  { name: 'Pet', slug: 'pet', icon: 'paw-outline' },
  { name: 'Bebê', slug: 'bebe', icon: 'happy-outline' },
  // Pessoal e outros
  { name: 'Saúde', slug: 'saude', icon: 'medkit-outline' },
  { name: 'Farmácia', slug: 'farmacia', icon: 'medical-outline' },
  { name: 'Transporte', slug: 'transporte', icon: 'car-outline' },
  { name: 'Combustível', slug: 'combustivel', icon: 'speedometer-outline' },
  { name: 'Educação', slug: 'educacao', icon: 'school-outline' },
  { name: 'Academia', slug: 'academia', icon: 'barbell-outline' },
  { name: 'Lazer', slug: 'lazer', icon: 'game-controller-outline' },
  { name: 'Vestuário', slug: 'vestuario', icon: 'shirt-outline' },
  { name: 'Eletrônicos', slug: 'eletronicos', icon: 'laptop-outline' },
  { name: 'Sem categoria', slug: 'sem-categoria', icon: 'pricetag-outline' },
];

async function main() {
  console.log('Cadastrando categorias pré-definidas...');
  for (const cat of PREDEFINED_CATEGORIES) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, icon: cat.icon },
      create: cat,
    });
  }
  console.log(`${PREDEFINED_CATEGORIES.length} categorias garantidas no banco!`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
