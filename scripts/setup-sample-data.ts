#!/usr/bin/env tsx

import { ProductService } from '../src/lib/services/product-service';
import { InventoryService } from '../src/lib/services/inventory-service';

async function setupSampleData() {
    console.log('🚀 Setting up sample data for Kids Dress Store...');

    try {
        // Check if we already have products
        const { products: existingProducts } = await ProductService.getAll({ limit: 5 });

        if (existingProducts.length > 0) {
            console.log(`📦 Found ${existingProducts.length} existing products`);

            // Initialize inventory for existing products that might not have it
            console.log('🔄 Initializing inventory for existing products...');

            for (const product of existingProducts) {
                const productWithInventory = await ProductService.getById(product.id, true);
                if (!productWithInventory) continue;

                const sizes = Array.isArray(product.sizes) ? product.sizes as string[] : ['2T', '3T', '4T', '5T', '6', '7', '8'];
                const existingInventory = productWithInventory.inventory || [];
                const existingSizes = new Set(existingInventory.map(inv => inv.size));

                // Create inventory for missing sizes
                for (const size of sizes) {
                    if (!existingSizes.has(size)) {
                        await InventoryService.upsert({
                            productId: product.id,
                            size,
                            quantity: Math.floor(Math.random() * 20) + 5, // Random stock between 5-24
                        });
                        console.log(`  ✅ Added inventory for ${product.name} - Size ${size}`);
                    }
                }
            }
        } else {
            // Create sample products
            console.log('📝 Creating sample products...');

            const sampleProducts = [
                {
                    name: 'Princess Aurora Dress',
                    description: 'A magical pink princess dress perfect for special occasions. Features sparkly details and a flowing skirt that makes every little girl feel like royalty.',
                    price: 34.99,
                    category: 'Party Dresses',
                    images: ['/products/sample-dress-001-main.jpg'],
                    sizes: ['2T', '3T', '4T', '5T', '6', '7', '8'],
                    colors: ['Pink', 'Purple', 'Blue'],
                    featured: true,
                },
                {
                    name: 'Fairy Tale Ball Gown',
                    description: 'An enchanting ball gown with tulle layers and glittery accents. Perfect for parties, weddings, or any time your princess wants to dress up.',
                    price: 42.99,
                    category: 'Formal Dresses',
                    images: ['/products/sample-dress-001-main.jpg'],
                    sizes: ['2T', '3T', '4T', '5T', '6', '7', '8'],
                    colors: ['Purple', 'Pink', 'Gold'],
                    featured: true,
                },
                {
                    name: 'Summer Butterfly Dress',
                    description: 'A light and comfortable summer dress with beautiful butterfly prints. Perfect for everyday wear and summer adventures.',
                    price: 24.99,
                    category: 'Summer Dresses',
                    images: ['/products/sample-dress-001-main.jpg'],
                    sizes: ['2T', '3T', '4T', '5T', '6', '7', '8'],
                    colors: ['Yellow', 'Pink', 'Green'],
                    featured: false,
                }
            ];

            for (const productData of sampleProducts) {
                const product = await ProductService.create(productData);
                console.log(`  ✅ Created product: ${product.name}`);

                // Add random inventory for each size
                for (const size of productData.sizes) {
                    const quantity = Math.floor(Math.random() * 15) + 10; // Random stock between 10-24
                    await InventoryService.upsert({
                        productId: product.id,
                        size,
                        quantity,
                    });
                    console.log(`    📦 Added ${quantity} units for size ${size}`);
                }
            }
        }

        console.log('✨ Sample data setup complete!');
        console.log('🌐 Visit http://localhost:3000 to see your Kids Dress Store');
        console.log('🔧 Visit http://localhost:3000/admin to manage products and inventory');

    } catch (error) {
        console.error('❌ Error setting up sample data:', error);
        process.exit(1);
    }
}

// Run the setup
setupSampleData().then(() => {
    process.exit(0);
}).catch((error) => {
    console.error('❌ Setup failed:', error);
    process.exit(1);
});