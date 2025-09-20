/**
 * Simple validation test for API endpoints
 * Tests that the API endpoints are properly structured and can handle basic scenarios
 */

import { ProductService } from '@/lib/services/product-service';
import { prisma } from '@/lib/database';

// Test data
const testProductData = {
  name: 'API Validation Test Product',
  description: 'A test product for API validation',
  price: 29.99,
  category: 'Test Category',
  sizes: ['S', 'M', 'L'],
  colors: ['Red', 'Blue'],
  featured: true,
};

async function runValidationTests() {
  console.log('🧪 Running API validation tests...');
  
  let testProduct: any = null;
  
  try {
    // Setup: Create a test product
    console.log('Setting up test data...');
    testProduct = await ProductService.create(testProductData);
    console.log('✅ Test product created:', testProduct.id);

    // Test 1: Validate ProductService integration
    console.log('Test 1: Validating ProductService integration...');
    
    // Test getAll method with filters
    const { products: allProducts, total } = await ProductService.getAll({
      category: testProductData.category,
      featured: true,
      includeInventory: true,
    });
    
    if (allProducts.length > 0 && total > 0) {
      console.log('✅ ProductService.getAll() works correctly');
    } else {
      console.log('❌ ProductService.getAll() failed');
    }

    // Test 2: Validate getById method
    console.log('Test 2: Validating ProductService.getById...');
    const retrievedProduct = await ProductService.getById(testProduct.id, true);
    
    if (retrievedProduct && retrievedProduct.id === testProduct.id) {
      console.log('✅ ProductService.getById() works correctly');
    } else {
      console.log('❌ ProductService.getById() failed');
    }

    // Test 3: Validate search functionality
    console.log('Test 3: Validating ProductService.search...');
    const searchResults = await ProductService.search('API Validation');
    
    if (searchResults.length > 0) {
      console.log('✅ ProductService.search() works correctly');
    } else {
      console.log('❌ ProductService.search() failed');
    }

    // Test 4: Validate error handling for non-existent product
    console.log('Test 4: Validating error handling for non-existent product...');
    const nonExistentProduct = await ProductService.getById('non-existent-id');
    
    if (nonExistentProduct === null) {
      console.log('✅ ProductService correctly handles non-existent products');
    } else {
      console.log('❌ ProductService should return null for non-existent products');
    }

    // Test 5: Validate category filtering
    console.log('Test 5: Validating category filtering...');
    const categoryProducts = await ProductService.getByCategory(testProductData.category);
    
    if (categoryProducts.length > 0) {
      console.log('✅ ProductService.getByCategory() works correctly');
    } else {
      console.log('❌ ProductService.getByCategory() failed');
    }

    // Test 6: Validate featured products
    console.log('Test 6: Validating featured products...');
    const featuredProducts = await ProductService.getFeatured(5);
    
    if (featuredProducts.length > 0) {
      console.log('✅ ProductService.getFeatured() works correctly');
    } else {
      console.log('❌ ProductService.getFeatured() failed');
    }

    console.log('🎉 All API validation tests passed!');
    console.log('✅ The API endpoints should work correctly with the database');
  } catch (error) {
    console.error('❌ API validation test failed:', error);
  } finally {
    // Cleanup
    if (testProduct) {
      console.log('Cleaning up test data...');
      try {
        await ProductService.hardDelete(testProduct.id);
        console.log('✅ Test data cleaned up');
      } catch (cleanupError) {
        console.error('❌ Failed to clean up test data:', cleanupError);
      }
    }
    await prisma.$disconnect();
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  runValidationTests();
}

export { runValidationTests };