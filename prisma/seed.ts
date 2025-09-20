import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting database seed...');

  // Create admin user
  const adminEmail = 'admin@example.com';
  const adminPassword = 'admin123'; // Change this in production
  const hashedPassword = await bcrypt.hash(adminPassword, 12);

  const adminUser = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      passwordHash: hashedPassword,
      role: 'admin',
    },
  });

  console.log('Created admin user:', adminUser.email);

  // Migrate existing inventory data if it exists
  const inventoryPath = path.join(process.cwd(), 'data', 'inventory.json');
  
  if (fs.existsSync(inventoryPath)) {
    console.log('Migrating existing inventory data...');
    
    const inventoryData = JSON.parse(fs.readFileSync(inventoryPath, 'utf-8'));
    const products = inventoryData.products || [];
    
    for (const item of products) {
      // Create product (don't use the old ID since it's not a UUID)
      const existingProduct = await prisma.product.findFirst({
        where: { name: item.name }
      });

      const product = existingProduct || await prisma.product.create({
        data: {
          name: item.name,
          description: item.description || '',
          price: parseFloat(item.price.toString()),
          category: item.category || 'dresses',
          images: item.images || [],
          sizes: item.sizes || [],
          colors: item.colors || [],
          featured: item.featured || false,
          active: true,
        },
      });

      // Create inventory entries for each size
      if (item.sizes && Array.isArray(item.sizes)) {
        for (const size of item.sizes) {
          const stockQuantity = item.stock && typeof item.stock === 'object' 
            ? (item.stock[size] || 0) 
            : (item.stock || 10);
            
          await prisma.inventory.upsert({
            where: {
              productId_size: {
                productId: product.id,
                size: size,
              },
            },
            update: {
              quantity: stockQuantity,
            },
            create: {
              productId: product.id,
              size: size,
              quantity: stockQuantity,
              reservedQuantity: 0,
            },
          });
        }
      }

      console.log(`Migrated product: ${product.name}`);
    }
  } else {
    // Create sample products if no inventory data exists
    console.log('Creating sample products...');
    
    const sampleProducts = [
      {
        name: 'Floral Summer Dress',
        description: 'Beautiful floral print dress perfect for summer occasions',
        price: 45.99,
        category: 'dresses',
        images: ['/products/sample-dress-001-main.jpg'],
        sizes: ['2T', '3T', '4T', '5T', '6T'],
        colors: ['Pink', 'Blue', 'Yellow'],
        featured: true,
      },
      {
        name: 'Elegant Party Dress',
        description: 'Sophisticated dress for special occasions',
        price: 65.99,
        category: 'dresses',
        images: [],
        sizes: ['2T', '3T', '4T', '5T', '6T'],
        colors: ['Navy', 'Burgundy', 'Black'],
        featured: false,
      },
    ];

    for (const productData of sampleProducts) {
      const product = await prisma.product.create({
        data: productData,
      });

      // Create inventory for each size
      for (const size of productData.sizes) {
        await prisma.inventory.create({
          data: {
            productId: product.id,
            size: size,
            quantity: 10,
            reservedQuantity: 0,
          },
        });
      }

      console.log(`Created sample product: ${product.name}`);
    }
  }

  console.log('Database seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('Error during seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });