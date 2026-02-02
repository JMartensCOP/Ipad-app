import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create admin user
  const hashedPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      password: hashedPassword,
      role: 'admin',
    },
  });
  console.log('Created admin user:', admin.email);

  // Create option categories
  const categories = [
    { name: 'type', displayName: 'Type' },
    { name: 'generation', displayName: 'Generatie' },
    { name: 'grading', displayName: 'Grading' },
    { name: 'storage', displayName: 'Opslag' },
    { name: 'managementStatus', displayName: 'Beheerstatus' },
    { name: 'supplier', displayName: 'Leverancier' },
  ];

  for (const cat of categories) {
    await prisma.optionCategory.upsert({
      where: { name: cat.name },
      update: {},
      create: cat,
    });
  }

  // Create options
  const options = [
    { category: 'type', values: ['B', 'A', 'M', 'P'] },
    {
      category: 'generation',
      values: ['2', '3', '4', '5', '6', '7', '8', '9', '10', '11'],
    },
    { category: 'grading', values: ['A', 'B', 'C'] },
    {
      category: 'storage',
      values: ['32GB', '64GB', '128GB', '256GB', '512GB', '1TB', '2TB', 'M'],
    },
    { category: 'managementStatus', values: ['E', 'F', 'G'] },
    { category: 'supplier', values: ['GG', 'GU', 'AC', 'NP', 'SOOG', '22', '0'] },
  ];

  for (const opt of options) {
    const category = await prisma.optionCategory.findUnique({
      where: { name: opt.category },
    });
    if (category) {
      for (let i = 0; i < opt.values.length; i++) {
        await prisma.option.upsert({
          where: {
            categoryId_value: {
              categoryId: category.id,
              value: opt.values[i],
            },
          },
          update: {},
          create: {
            categoryId: category.id,
            value: opt.values[i],
            label: opt.values[i],
            sortOrder: i,
            active: true,
          },
        });
      }
    }
  }

  // Create damage codes
  const damageCodes = [
    { code: 'S', name: 'Scherm' },
    { code: 'L', name: 'Lader' },
    { code: 'T', name: 'Touch' },
    { code: 'N', name: 'Netwerk' },
    { code: 'F', name: 'Functie' },
    { code: 'V', name: 'Vorm' },
    { code: 'W', name: 'Wifi' },
    { code: 'H', name: 'Housing' },
    { code: 'I', name: 'Intern' },
    { code: 'HB', name: 'Home button' },
  ];

  for (let i = 0; i < damageCodes.length; i++) {
    await prisma.damageCode.upsert({
      where: { code: damageCodes[i].code },
      update: {},
      create: {
        ...damageCodes[i],
        sortOrder: i,
        active: true,
      },
    });
  }

  console.log('Seeding completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
