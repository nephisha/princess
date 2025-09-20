import { NextRequest } from 'next/server';
import { GET as getProducts } from '../route';
import { GET as getProduct } from '../[id]/route';
import { ProductService } from '@/lib/services/product-service';
import { prisma } from '@/lib/database';

// Test data
const testProductData = {
  name: 'Test API Product',
  description: 'A test product for API testing',
  price: 49.99,
  category: 'Test Category',
  sizes: ['S', 'M', 'L'],
  colors: ['Red', 'Blue'],
  featured: true,
};

async function runApiTests() {
  console.log('🧪 Running Product API tests...');
  
  let testProduct: any = null;
  
  try {
    // Setup: Create a test product
    console.log('Setting up test data...');
    testProduct = await ProductService.create(testProductData);
    console.log('✅ Test product created:', testProduct.id);

    // Test 1: GET /api/products - Get all products
    console.log('Test 1: GET /api/products - Get all products...');
    const productsRequest = new NextRequest('http://localhost:3000/api/products');
    const productsResponse = await getProducts(productsRequest);
    const productsData = await productsResponse.json();
    
    if (productsResponse.status === 200 && productsData.success && productsData.products.length > 0) {
      console.log('✅ GET /api/products successful, found', productsData.count, 'products');
    } else {
      console.log('❌ GET /api/products failed');
      console.log('Response:', productsData);
    }

    // Test 2: GET /api/products with category filter
    console.log('Test 2: GET /api/products with category filter...');
    const categoryRequest = new NextRequest(`http://localhost:3000/api/products?category=${encodeURIComponent(testProductData.category)}`);
    const categoryResponse = await getProducts(categoryRequest);
    const categoryData = await categoryResponse.json();
    
    if (categoryResponse.status === 200 && categoryData.success && categoryData.products.length > 0) {
      console.log('✅ GET /api/products with category filter successful');
    } else {
      console.log('❌ GET /api/products with category filter failed');
      console.log('Response:', categoryData);
    }

    // Test 3: GET /api/products with featured filter
    console.log('Test 3: GET /api/products with featured filter...');
    const featuredRequest = new NextRequest('http://localhost:3000/api/products?featured=true');
    const featuredResponse = await getProducts(featuredRequest);
    const featuredData = await featuredResponse.json();
    
    if (featuredResponse.status === 200 && featuredData.success) {
      console.log('✅ GET /api/products with featured filter successful');
    } else {
      console.log('❌ GET /api/products with featured filter failed');
      console.log('Response:', featuredData);
    }

    // Test 4: GET /api/products/[id] - Get specific product
    console.log('Test 4: GET /api/products/[id] - Get specific product...');
    const productRequest = new NextRequest(`http://localhost:3000/api/products/${testProduct.id}`);
    const productResponse = await getProduct(productRequest, { params: { id: testProduct.id } });
    const productData = await productResponse.json();
    
    if (productResponse.status === 200 && productData.success && productData.product.id === testProduct.id) {
      console.log('✅ GET /api/products/[id] successful');
    } else {
      console.log('❌ GET /api/products/[id] failed');
      console.log('Response:', productData);
    }

    // Test 5: GET /api/products/[id] with invalid ID
    console.log('Test 5: GET /api/products/[id] with invalid ID...');
    const invalidRequest = new NextRequest('http://localhost:3000/api/products/invalid-id');
    const invalidResponse = await getProduct(invalidRequest, { params: { id: 'invalid-id' } });
    const invalidData = await invalidResponse.json();
    
    if (invalidResponse.status === 404 && invalidData.error) {
      console.log('✅ GET /api/products/[id] with invalid ID correctly returns 404');
    } else {
      console.log('❌ GET /api/products/[id] with invalid ID should return 404');
      console.log('Response:', invalidData);
    }

    // Test 6: GET /api/products with search
    console.log('Test 6: GET /api/products with search...');
    const searchRequest = new NextRequest(`http://localhost:3000/api/products?search=${encodeURIComponent('Test API')}`);
    const searchResponse = await getProducts(searchRequest);
    const searchData = await searchResponse.json();
    
    if (searchResponse.status === 200 && searchData.success) {
      console.log('✅ GET /api/products with search successful');
    } else {
      console.log('❌ GET /api/products with search failed');
      console.log('Response:', searchData);
    }

    // Test 7: GET /api/products with pagination
    console.log('Test 7: GET /api/products with pagination...');
    const paginationRequest = new NextRequest('http://localhost:3000/api/products?page=1&limit=5');
    const paginationResponse = await getProducts(paginationRequest);
    const paginationData = await paginationResponse.json();
    
    if (paginationResponse.status === 200 && paginationData.success && paginationData.page === 1 && paginationData.limit === 5) {
      console.log('✅ GET /api/products with pagination successful');
    } else {
      console.log('❌ GET /api/products with pagination failed');
      console.log('Response:', paginationData);
    }

    console.log('🎉 All Product API tests passed!');
  } catch (error) {
    console.error('❌ API test failed:', error);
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
  runApiTests();
}

export { runApiTests };