import { PrismaClient } from '@prisma/client';
import { RecentlyViewedService } from '../recently-viewed-service';
import { SavedItemsService } from '../saved-items-service';
import { ProductReviewService } from '../product-review-service';
import { RecommendationService } from '../recommendation-service';
import { ProductService } from '../product-service';
import { CustomerService } from '../customer-service';

const prisma = new PrismaClient();

async function runCustomerExperienceTests() {
  console.log('🚀 Starting customer experience tests...\n');

  let testProductId: string;
  let testCustomerId: string;
  const testSessionId = 'test-session-123';

  try {
    // Setup: Create test product and customer
    console.log('Setup: Creating test product and customer...');
    
    const testProduct = await ProductService.create({
      name: 'Test Dress for Customer Experience',
      description: 'A beautiful test dress',
      price: 99.99,
      category: 'Dresses',
      images: ['test-image.jpg'],
      sizes: ['XS', 'S', 'M', 'L'],
      colors: ['Red', 'Blue'],
      featured: true,
    });
    testProductId = testProduct.id;
    console.log(`✅ Test product created: ${testProductId}`);

    const testCustomer = await CustomerService.create({
      email: 'test-customer@example.com',
      firstName: 'Test',
      lastName: 'Customer',
      password: 'testpassword123',
    });
    testCustomerId = testCustomer.id;
    console.log(`✅ Test customer created: ${testCustomerId}`);

    // Test 1: Recently Viewed Service
    console.log('\n🧪 Testing RecentlyViewedService...');
    
    // Track a product view
    await RecentlyViewedService.trackView(testProductId, testCustomerId);
    console.log('✅ Product view tracked for customer');

    // Track a product view for session
    await RecentlyViewedService.trackView(testProductId, undefined, testSessionId);
    console.log('✅ Product view tracked for session');

    // Get recently viewed for customer
    const customerRecentlyViewed = await RecentlyViewedService.getRecentlyViewed(testCustomerId);
    if (customerRecentlyViewed.length > 0) {
      console.log('✅ Recently viewed retrieved for customer');
    } else {
      throw new Error('No recently viewed items found for customer');
    }

    // Get recently viewed for session
    const sessionRecentlyViewed = await RecentlyViewedService.getRecentlyViewed(undefined, testSessionId);
    if (sessionRecentlyViewed.length > 0) {
      console.log('✅ Recently viewed retrieved for session');
    } else {
      throw new Error('No recently viewed items found for session');
    }

    // Test 2: Saved Items Service
    console.log('\n🧪 Testing SavedItemsService...');
    
    // Save an item for customer
    const savedItem = await SavedItemsService.saveItem({
      productId: testProductId,
      customerId: testCustomerId,
      size: 'M',
      color: 'Red',
      quantity: 2,
    });
    console.log('✅ Item saved for customer');

    // Save an item for session
    await SavedItemsService.saveItem({
      productId: testProductId,
      sessionId: testSessionId,
      size: 'L',
      color: 'Blue',
      quantity: 1,
    });
    console.log('✅ Item saved for session');

    // Get saved items for customer
    const customerSavedItems = await SavedItemsService.getSavedItems(testCustomerId);
    if (customerSavedItems.length > 0) {
      console.log('✅ Saved items retrieved for customer');
    } else {
      throw new Error('No saved items found for customer');
    }

    // Update saved item quantity
    await SavedItemsService.updateQuantity(savedItem.id, 3);
    console.log('✅ Saved item quantity updated');

    // Test 3: Product Review Service
    console.log('\n🧪 Testing ProductReviewService...');
    
    // Create a review
    const review = await ProductReviewService.createReview({
      productId: testProductId,
      customerId: testCustomerId,
      rating: 5,
      title: 'Great dress!',
      comment: 'Love the quality and fit.',
    });
    console.log('✅ Product review created');

    // Get product reviews
    const { reviews } = await ProductReviewService.getProductReviews(testProductId);
    if (reviews.length > 0) {
      console.log('✅ Product reviews retrieved');
    } else {
      console.log('⚠️ No approved reviews found (expected for new review)');
    }

    // Get rating stats
    const stats = await ProductReviewService.getProductRatingStats(testProductId);
    console.log(`✅ Rating stats retrieved: ${stats.totalReviews} reviews, ${stats.averageRating} average`);

    // Approve the review (admin action)
    await ProductReviewService.approveReview(review.id);
    console.log('✅ Review approved');

    // Test 4: Recommendation Service
    console.log('\n🧪 Testing RecommendationService...');
    
    // Get personalized recommendations
    const personalizedRecs = await RecommendationService.getPersonalizedRecommendations(testCustomerId, { limit: 4 });
    console.log(`✅ Personalized recommendations retrieved: ${personalizedRecs.length} products`);

    // Get session-based recommendations
    const sessionRecs = await RecommendationService.getSessionBasedRecommendations(testSessionId, { limit: 4 });
    console.log(`✅ Session-based recommendations retrieved: ${sessionRecs.length} products`);

    // Get trending products
    const trendingRecs = await RecommendationService.getTrendingProducts({ limit: 4 });
    console.log(`✅ Trending products retrieved: ${trendingRecs.length} products`);

    // Test migration functionality
    console.log('\n🧪 Testing data migration...');
    
    // Migrate recently viewed from session to customer
    await RecentlyViewedService.migrateSessionToCustomer(testSessionId, testCustomerId);
    console.log('✅ Recently viewed migrated from session to customer');

    // Migrate saved items from session to customer
    await SavedItemsService.migrateSessionToCustomer(testSessionId, testCustomerId);
    console.log('✅ Saved items migrated from session to customer');

    console.log('\n🎉 All customer experience tests passed!');

  } catch (error) {
    console.error('❌ Test failed:', error);
    throw error;
  } finally {
    // Cleanup
    console.log('\nCleaning up test data...');
    
    try {
      // Clean up in reverse order of dependencies
      if (testCustomerId) {
        await prisma.recentlyViewed.deleteMany({ where: { customerId: testCustomerId } });
        await prisma.savedItem.deleteMany({ where: { customerId: testCustomerId } });
        await prisma.productReview.deleteMany({ where: { customerId: testCustomerId } });
        await prisma.customer.delete({ where: { id: testCustomerId } });
      }
      
      // Clean up session data
      await prisma.recentlyViewed.deleteMany({ where: { sessionId: testSessionId } });
      await prisma.savedItem.deleteMany({ where: { sessionId: testSessionId } });
      
      if (testProductId) {
        await prisma.inventory.deleteMany({ where: { productId: testProductId } });
        await prisma.product.delete({ where: { id: testProductId } });
      }
      
      console.log('✅ Test data cleaned up');
    } catch (cleanupError) {
      console.error('⚠️ Cleanup error:', cleanupError);
    }
  }
}

// Run the tests
if (require.main === module) {
  runCustomerExperienceTests()
    .then(() => {
      console.log('\n✨ Customer experience tests completed successfully!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n💥 Customer experience tests failed:', error);
      process.exit(1);
    });
}

export { runCustomerExperienceTests };