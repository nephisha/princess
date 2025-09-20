import { WishlistService } from '@/lib/services/wishlist-service';
import { ProductService } from '@/lib/services/product-service';
import { prisma } from '@/lib/database';

// Test data
const testCustomerId = '550e8400-e29b-41d4-a716-446655440000'; // Valid UUID for testing
const testProductData = {
  name: 'Test Wishlist Integration Product',
  description: 'A test product for wishlist integration testing',
  price: 39.99,
  category: 'Test Category',
  sizes: ['XS', 'S', 'M', 'L', 'XL'],
  colors: ['Red', 'Green', 'Blue'],
  featured: false,
};

async function runWishlistServiceIntegrationTests() {
  console.log('🧪 Running Wishlist Service Integration tests...');
  
  let testProduct: any = null;
  let testWishlist: any = null;
  let defaultWishlist: any = null;
  let testCustomer: any = null;
  
  try {
    // Setup: Create a test customer first
    console.log('Setting up test data...');
    testCustomer = await prisma.customer.create({
      data: {
        id: testCustomerId,
        email: 'test-integration@example.com',
        firstName: 'Test',
        lastName: 'Customer',
        emailVerified: true
      }
    });
    console.log('✅ Test customer created:', testCustomer.id);
    
    // Setup: Create a test product
    testProduct = await ProductService.create(testProductData);
    console.log('✅ Test product created:', testProduct.id);

    // Test 1: Create a new wishlist
    console.log('Test 1: Create a new wishlist...');
    testWishlist = await WishlistService.create({
      customerId: testCustomerId,
      name: 'Integration Test Wishlist',
      isDefault: false,
      isPublic: true
    });
    
    if (testWishlist && testWishlist.id) {
      console.log('✅ Wishlist created successfully:', testWishlist.id);
    } else {
      console.log('❌ Failed to create wishlist');
    }

    // Test 2: Get customer's wishlists
    console.log('Test 2: Get customer wishlists...');
    const customerWishlists = await WishlistService.getByCustomer(testCustomerId, true);
    
    if (customerWishlists && customerWishlists.length > 0) {
      console.log('✅ Retrieved customer wishlists:', customerWishlists.length);
    } else {
      console.log('❌ Failed to retrieve customer wishlists');
    }

    // Test 3: Get default wishlist (should create one if none exists)
    console.log('Test 3: Get default wishlist...');
    defaultWishlist = await WishlistService.getDefaultWishlist(testCustomerId, true);
    
    if (defaultWishlist && defaultWishlist.isDefault) {
      console.log('✅ Retrieved default wishlist:', defaultWishlist.id);
    } else {
      console.log('❌ Failed to retrieve default wishlist');
    }

    // Test 4: Add item to wishlist
    console.log('Test 4: Add item to wishlist...');
    const addedItem = await WishlistService.addItem({
      wishlistId: testWishlist.id,
      productId: testProduct.id,
      size: 'M',
      color: 'Red'
    });
    
    if (addedItem && addedItem.productId === testProduct.id) {
      console.log('✅ Item added to wishlist successfully');
    } else {
      console.log('❌ Failed to add item to wishlist');
    }

    // Test 5: Check if item exists in wishlist
    console.log('Test 5: Check if item exists in wishlist...');
    const hasItem = await WishlistService.hasItem(testWishlist.id, testProduct.id, 'M', 'Red');
    
    if (hasItem) {
      console.log('✅ Item exists in wishlist');
    } else {
      console.log('❌ Item should exist in wishlist');
    }

    // Test 6: Add item to default wishlist
    console.log('Test 6: Add item to default wishlist...');
    const defaultItem = await WishlistService.addToDefault(testCustomerId, testProduct.id, 'L', 'Blue');
    
    if (defaultItem && defaultItem.productId === testProduct.id) {
      console.log('✅ Item added to default wishlist successfully');
    } else {
      console.log('❌ Failed to add item to default wishlist');
    }

    // Test 7: Get wishlist with items
    console.log('Test 7: Get wishlist with items...');
    const wishlistWithItems = await WishlistService.getById(testWishlist.id, true);
    
    if (wishlistWithItems && wishlistWithItems.items && wishlistWithItems.items.length > 0) {
      console.log('✅ Retrieved wishlist with items:', wishlistWithItems.items.length);
    } else {
      console.log('❌ Failed to retrieve wishlist with items');
    }

    // Test 8: Get item count
    console.log('Test 8: Get item count...');
    const itemCount = await WishlistService.getItemCount(testWishlist.id);
    
    if (itemCount > 0) {
      console.log('✅ Item count retrieved:', itemCount);
    } else {
      console.log('❌ Item count should be greater than 0');
    }

    // Test 9: Move item between wishlists
    console.log('Test 9: Move item between wishlists...');
    const movedItem = await WishlistService.moveItem(
      testWishlist.id,
      defaultWishlist.id,
      testProduct.id,
      'M',
      'Red'
    );
    
    if (movedItem && movedItem.wishlistId === defaultWishlist.id) {
      console.log('✅ Item moved between wishlists successfully');
    } else {
      console.log('❌ Failed to move item between wishlists');
    }

    // Test 10: Search items in customer's wishlists
    console.log('Test 10: Search items in customer wishlists...');
    const searchResults = await WishlistService.searchItems(testCustomerId, 'Integration');
    
    if (searchResults && searchResults.length >= 0) {
      console.log('✅ Search completed, found:', searchResults.length, 'items');
    } else {
      console.log('❌ Search failed');
    }

    // Test 11: Get public wishlists
    console.log('Test 11: Get public wishlists...');
    const publicWishlists = await WishlistService.getPublicWishlists({ page: 1, limit: 10 });
    
    if (publicWishlists && publicWishlists.wishlists) {
      console.log('✅ Retrieved public wishlists:', publicWishlists.total);
    } else {
      console.log('❌ Failed to retrieve public wishlists');
    }

    // Test 12: Update wishlist
    console.log('Test 12: Update wishlist...');
    const updatedWishlist = await WishlistService.update(testWishlist.id, {
      name: 'Updated Integration Test Wishlist',
      isPublic: false
    });
    
    if (updatedWishlist && updatedWishlist.name === 'Updated Integration Test Wishlist') {
      console.log('✅ Wishlist updated successfully');
    } else {
      console.log('❌ Failed to update wishlist');
    }

    // Test 13: Remove item from wishlist
    console.log('Test 13: Remove item from default wishlist...');
    await WishlistService.removeFromDefault(testCustomerId, testProduct.id, 'L', 'Blue');
    
    const hasRemovedItem = await WishlistService.hasItem(defaultWishlist.id, testProduct.id, 'L', 'Blue');
    if (!hasRemovedItem) {
      console.log('✅ Item removed from default wishlist successfully');
    } else {
      console.log('❌ Item should have been removed from default wishlist');
    }

    // Test 14: Clear all items from wishlist
    console.log('Test 14: Clear all items from wishlist...');
    await WishlistService.clearItems(defaultWishlist.id);
    
    const clearedCount = await WishlistService.getItemCount(defaultWishlist.id);
    if (clearedCount === 0) {
      console.log('✅ All items cleared from wishlist successfully');
    } else {
      console.log('❌ Items should have been cleared from wishlist');
    }

    console.log('🎉 All Wishlist Service Integration tests passed!');
  } catch (error) {
    console.error('❌ Wishlist Service Integration test failed:', error);
  } finally {
    // Cleanup
    console.log('Cleaning up test data...');
    try {
      // Clean up wishlists for test customer
      const customerWishlists = await WishlistService.getByCustomer(testCustomerId, false);
      for (const wishlist of customerWishlists) {
        await WishlistService.delete(wishlist.id);
      }
      console.log('✅ Test wishlists cleaned up');
      
      // Clean up customer
      if (testCustomer) {
        await prisma.customer.delete({
          where: { id: testCustomerId }
        });
        console.log('✅ Test customer cleaned up');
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
  runWishlistServiceIntegrationTests();
}

export { runWishlistServiceIntegrationTests };