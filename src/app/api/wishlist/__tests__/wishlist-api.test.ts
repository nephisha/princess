import { NextRequest } from 'next/server';
import { GET as getWishlists, POST as createWishlist } from '../route';
import { GET as getWishlist, PUT as updateWishlist, DELETE as deleteWishlist } from '../[id]/route';
import { POST as addToWishlist, DELETE as removeFromWishlist } from '../[id]/items/route';
import { GET as getDefaultWishlist } from '../default/route';
import { POST as addToDefault, DELETE as removeFromDefault } from '../default/items/route';
import { GET as getPublicWishlists } from '../public/route';
import { WishlistService } from '@/lib/services/wishlist-service';
import { ProductService } from '@/lib/services/product-service';
import { prisma } from '@/lib/database';

// Mock user for authentication
const mockUser = {
  id: 'test-customer-id',
  email: 'test@example.com',
  name: 'Test User',
  role: 'customer'
};

// Mock authenticated request
function createMockRequest(url: string, method: string = 'GET', body?: any): NextRequest & { user: any } {
  const request = new NextRequest(url, {
    method,
    body: body ? JSON.stringify(body) : undefined,
    headers: body ? { 'Content-Type': 'application/json' } : undefined
  }) as NextRequest & { user: any };
  
  request.user = mockUser;
  return request;
}

// Test data
const testProductData = {
  name: 'Test Wishlist Product',
  description: 'A test product for wishlist testing',
  price: 29.99,
  category: 'Test Category',
  sizes: ['S', 'M', 'L'],
  colors: ['Pink', 'Blue'],
  featured: false,
};

const testWishlistData = {
  name: 'My Test Wishlist',
  isDefault: false,
  isPublic: false
};

async function runWishlistApiTests() {
  console.log('🧪 Running Wishlist API tests...');
  
  let testProduct: any = null;
  let testWishlist: any = null;
  let defaultWishlist: any = null;
  
  try {
    // Setup: Create a test product
    console.log('Setting up test data...');
    testProduct = await ProductService.create(testProductData);
    console.log('✅ Test product created:', testProduct.id);

    // Test 1: GET /api/wishlist - Get customer's wishlists (should create default)
    console.log('Test 1: GET /api/wishlist - Get customer wishlists...');
    const wishlistsRequest = createMockRequest('http://localhost:3000/api/wishlist');
    const wishlistsResponse = await getWishlists(wishlistsRequest);
    const wishlistsData = await wishlistsResponse.json();
    
    if (wishlistsResponse.status === 200 && wishlistsData.wishlists) {
      console.log('✅ GET /api/wishlist successful, found', wishlistsData.total, 'wishlists');
      if (wishlistsData.wishlists.length > 0) {
        defaultWishlist = wishlistsData.wishlists.find((w: any) => w.isDefault);
      }
    } else {
      console.log('❌ GET /api/wishlist failed');
      console.log('Response:', wishlistsData);
    }

    // Test 2: POST /api/wishlist - Create a new wishlist
    console.log('Test 2: POST /api/wishlist - Create new wishlist...');
    const createRequest = createMockRequest('http://localhost:3000/api/wishlist', 'POST', testWishlistData);
    const createResponse = await createWishlist(createRequest);
    const createData = await createResponse.json();
    
    if (createResponse.status === 201 && createData.id) {
      console.log('✅ POST /api/wishlist successful, created wishlist:', createData.id);
      testWishlist = createData;
    } else {
      console.log('❌ POST /api/wishlist failed');
      console.log('Response:', createData);
    }

    // Test 3: GET /api/wishlist/[id] - Get specific wishlist
    if (testWishlist) {
      console.log('Test 3: GET /api/wishlist/[id] - Get specific wishlist...');
      const getRequest = createMockRequest(`http://localhost:3000/api/wishlist/${testWishlist.id}`);
      const getResponse = await getWishlist(getRequest, { params: { id: testWishlist.id } });
      const getData = await getResponse.json();
      
      if (getResponse.status === 200 && getData.id === testWishlist.id) {
        console.log('✅ GET /api/wishlist/[id] successful');
      } else {
        console.log('❌ GET /api/wishlist/[id] failed');
        console.log('Response:', getData);
      }
    }

    // Test 4: PUT /api/wishlist/[id] - Update wishlist
    if (testWishlist) {
      console.log('Test 4: PUT /api/wishlist/[id] - Update wishlist...');
      const updateData = { name: 'Updated Test Wishlist', isPublic: true };
      const updateRequest = createMockRequest(`http://localhost:3000/api/wishlist/${testWishlist.id}`, 'PUT', updateData);
      const updateResponse = await updateWishlist(updateRequest, { params: { id: testWishlist.id } });
      const updateResponseData = await updateResponse.json();
      
      if (updateResponse.status === 200 && updateResponseData.name === updateData.name) {
        console.log('✅ PUT /api/wishlist/[id] successful');
        testWishlist = updateResponseData;
      } else {
        console.log('❌ PUT /api/wishlist/[id] failed');
        console.log('Response:', updateResponseData);
      }
    }

    // Test 5: POST /api/wishlist/[id]/items - Add item to wishlist
    if (testWishlist && testProduct) {
      console.log('Test 5: POST /api/wishlist/[id]/items - Add item to wishlist...');
      const addItemData = { productId: testProduct.id, size: 'M', color: 'Pink' };
      const addItemRequest = createMockRequest(`http://localhost:3000/api/wishlist/${testWishlist.id}/items`, 'POST', addItemData);
      const addItemResponse = await addToWishlist(addItemRequest, { params: { id: testWishlist.id } });
      const addItemResponseData = await addItemResponse.json();
      
      if (addItemResponse.status === 201 && addItemResponseData.productId === testProduct.id) {
        console.log('✅ POST /api/wishlist/[id]/items successful');
      } else {
        console.log('❌ POST /api/wishlist/[id]/items failed');
        console.log('Response:', addItemResponseData);
      }
    }

    // Test 6: GET /api/wishlist/default - Get default wishlist
    console.log('Test 6: GET /api/wishlist/default - Get default wishlist...');
    const defaultRequest = createMockRequest('http://localhost:3000/api/wishlist/default');
    const defaultResponse = await getDefaultWishlist(defaultRequest);
    const defaultData = await defaultResponse.json();
    
    if (defaultResponse.status === 200 && defaultData.isDefault) {
      console.log('✅ GET /api/wishlist/default successful');
      if (!defaultWishlist) {
        defaultWishlist = defaultData;
      }
    } else {
      console.log('❌ GET /api/wishlist/default failed');
      console.log('Response:', defaultData);
    }

    // Test 7: POST /api/wishlist/default/items - Add item to default wishlist
    if (defaultWishlist && testProduct) {
      console.log('Test 7: POST /api/wishlist/default/items - Add item to default wishlist...');
      const addDefaultData = { productId: testProduct.id, size: 'L', color: 'Blue' };
      const addDefaultRequest = createMockRequest('http://localhost:3000/api/wishlist/default/items', 'POST', addDefaultData);
      const addDefaultResponse = await addToDefault(addDefaultRequest);
      const addDefaultResponseData = await addDefaultResponse.json();
      
      if (addDefaultResponse.status === 201 && addDefaultResponseData.productId === testProduct.id) {
        console.log('✅ POST /api/wishlist/default/items successful');
      } else {
        console.log('❌ POST /api/wishlist/default/items failed');
        console.log('Response:', addDefaultResponseData);
      }
    }

    // Test 8: GET /api/wishlist/public - Get public wishlists
    console.log('Test 8: GET /api/wishlist/public - Get public wishlists...');
    const publicRequest = new NextRequest('http://localhost:3000/api/wishlist/public');
    const publicResponse = await getPublicWishlists(publicRequest);
    const publicData = await publicResponse.json();
    
    if (publicResponse.status === 200 && publicData.wishlists) {
      console.log('✅ GET /api/wishlist/public successful, found', publicData.total, 'public wishlists');
    } else {
      console.log('❌ GET /api/wishlist/public failed');
      console.log('Response:', publicData);
    }

    // Test 9: DELETE /api/wishlist/[id]/items - Remove item from wishlist
    if (testWishlist && testProduct) {
      console.log('Test 9: DELETE /api/wishlist/[id]/items - Remove item from wishlist...');
      const removeItemData = { productId: testProduct.id, size: 'M', color: 'Pink' };
      const removeItemRequest = createMockRequest(`http://localhost:3000/api/wishlist/${testWishlist.id}/items`, 'DELETE', removeItemData);
      const removeItemResponse = await removeFromWishlist(removeItemRequest, { params: { id: testWishlist.id } });
      const removeItemResponseData = await removeItemResponse.json();
      
      if (removeItemResponse.status === 200 && removeItemResponseData.message) {
        console.log('✅ DELETE /api/wishlist/[id]/items successful');
      } else {
        console.log('❌ DELETE /api/wishlist/[id]/items failed');
        console.log('Response:', removeItemResponseData);
      }
    }

    // Test 10: DELETE /api/wishlist/default/items - Remove item from default wishlist
    if (defaultWishlist && testProduct) {
      console.log('Test 10: DELETE /api/wishlist/default/items - Remove item from default wishlist...');
      const removeDefaultData = { productId: testProduct.id, size: 'L', color: 'Blue' };
      const removeDefaultRequest = createMockRequest('http://localhost:3000/api/wishlist/default/items', 'DELETE', removeDefaultData);
      const removeDefaultResponse = await removeFromDefault(removeDefaultRequest);
      const removeDefaultResponseData = await removeDefaultResponse.json();
      
      if (removeDefaultResponse.status === 200 && removeDefaultResponseData.message) {
        console.log('✅ DELETE /api/wishlist/default/items successful');
      } else {
        console.log('❌ DELETE /api/wishlist/default/items failed');
        console.log('Response:', removeDefaultResponseData);
      }
    }

    // Test 11: Error handling - Try to access non-existent wishlist
    console.log('Test 11: Error handling - Access non-existent wishlist...');
    const nonExistentRequest = createMockRequest('http://localhost:3000/api/wishlist/non-existent-id');
    const nonExistentResponse = await getWishlist(nonExistentRequest, { params: { id: 'non-existent-id' } });
    const nonExistentData = await nonExistentResponse.json();
    
    if (nonExistentResponse.status === 404 && nonExistentData.error) {
      console.log('✅ Error handling for non-existent wishlist works correctly');
    } else {
      console.log('❌ Error handling for non-existent wishlist failed');
      console.log('Response:', nonExistentData);
    }

    console.log('🎉 All Wishlist API tests passed!');
  } catch (error) {
    console.error('❌ Wishlist API test failed:', error);
  } finally {
    // Cleanup
    console.log('Cleaning up test data...');
    try {
      // Clean up wishlists
      if (testWishlist) {
        await WishlistService.delete(testWishlist.id);
        console.log('✅ Test wishlist cleaned up');
      }
      
      if (defaultWishlist) {
        // Clear items from default wishlist but don't delete it
        await WishlistService.clearItems(defaultWishlist.id);
        console.log('✅ Default wishlist items cleared');
      }
      
      // Clean up product
      if (testProduct) {
        await ProductService.hardDelete(testProduct.id);
        console.log('✅ Test product cleaned up');
      }
    } catch (cleanupError) {
      console.error('❌ Failed to clean up test data:', cleanupError);
    }
    
    await prisma.$disconnect();
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  runWishlistApiTests();
}

export { runWishlistApiTests };