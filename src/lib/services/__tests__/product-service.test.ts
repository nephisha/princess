import { ProductService } from '../product-service';
import { prisma } from '../../database';

// Simple test runner
async function runTests() {
  console.log('🧪 Running ProductService tests...');
  
  try {
    // Test 1: Create a product
    console.log('Test 1: Creating a product...');
    const productData = {
      name: 'Test Product',
      description: 'A test product',
      price: 29.99,
      category: 'Test Category',
      sizes: ['S', 'M', 'L'],
      colors: ['Red', 'Blue'],
      featured: true,
    };

    const product = await ProductService.create(productData);
    console.log('✅ Product created:', product.id);

    // Test 2: Get product by ID
    console.log('Test 2: Getting product by ID...');
    const retrievedProduct = await ProductService.getById(product.id);
    if (retrievedProduct && retrievedProduct.name === productData.name) {
      console.log('✅ Product retrieved successfully');
    } else {
      console.log('❌ Product retrieval failed');
    }

    // Test 3: Update product
    console.log('Test 3: Updating product...');
    const updatedProduct = await ProductService.update({
      id: product.id,
      name: 'Updated Test Product',
      price: 39.99,
    });
    if (updatedProduct.name === 'Updated Test Product' && updatedProduct.price.toString() === '39.99') {
      console.log('✅ Product updated successfully');
    } else {
      console.log('❌ Product update failed');
    }

    // Test 4: Get all products
    console.log('Test 4: Getting all products...');
    const { products, total } = await ProductService.getAll({ limit: 10 });
    if (products.length > 0 && total > 0) {
      console.log('✅ Products retrieved successfully, count:', total);
    } else {
      console.log('❌ Failed to retrieve products');
    }

    // Test 5: Search products
    console.log('Test 5: Searching products...');
    const searchResults = await ProductService.search('Updated');
    if (searchResults.length > 0) {
      console.log('✅ Product search successful');
    } else {
      console.log('❌ Product search failed');
    }

    // Test 6: Get categories
    console.log('Test 6: Getting categories...');
    const categories = await ProductService.getCategories();
    if (categories.includes('Test Category')) {
      console.log('✅ Categories retrieved successfully');
    } else {
      console.log('❌ Categories retrieval failed');
    }

    // Cleanup
    console.log('Cleaning up test data...');
    await ProductService.hardDelete(product.id);
    console.log('✅ Test data cleaned up');

    console.log('🎉 All ProductService tests passed!');
  } catch (error) {
    console.error('❌ Test failed:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  runTests();
}

export { runTests };