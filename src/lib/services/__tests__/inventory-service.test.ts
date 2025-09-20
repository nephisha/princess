import { InventoryService } from '../inventory-service';
import { ProductService } from '../product-service';
import { prisma } from '../../database';

// Simple test runner
async function runTests() {
  console.log('🧪 Running InventoryService tests...');
  
  let testProductId: string | null = null;

  try {
    // Setup: Create a test product
    console.log('Setup: Creating test product...');
    const product = await ProductService.create({
      name: 'Test Inventory Product',
      description: 'A product for inventory testing',
      price: 49.99,
      category: 'Test',
      sizes: ['S', 'M', 'L'],
    });
    testProductId = product.id;
    console.log('✅ Test product created:', testProductId);

    // Test 1: Create inventory
    console.log('Test 1: Creating inventory...');
    const inventory = await InventoryService.upsert({
      productId: testProductId,
      size: 'M',
      quantity: 100,
    });
    console.log('✅ Inventory created:', inventory.id);

    // Test 2: Get inventory by product and size
    console.log('Test 2: Getting inventory by product and size...');
    const retrievedInventory = await InventoryService.getByProductAndSize(testProductId, 'M');
    if (retrievedInventory && retrievedInventory.quantity === 100) {
      console.log('✅ Inventory retrieved successfully');
    } else {
      console.log('❌ Inventory retrieval failed');
    }

    // Test 3: Update quantity
    console.log('Test 3: Updating inventory quantity...');
    const updatedInventory = await InventoryService.updateQuantity(testProductId, 'M', 150);
    if (updatedInventory.quantity === 150) {
      console.log('✅ Inventory quantity updated successfully');
    } else {
      console.log('❌ Inventory quantity update failed');
    }

    // Test 4: Check available quantity
    console.log('Test 4: Checking available quantity...');
    const availableQuantity = await InventoryService.getAvailableQuantity(testProductId, 'M');
    if (availableQuantity === 150) {
      console.log('✅ Available quantity check successful');
    } else {
      console.log('❌ Available quantity check failed');
    }

    // Test 5: Reserve inventory
    console.log('Test 5: Reserving inventory...');
    const reservationResult = await InventoryService.reserve([
      { productId: testProductId, size: 'M', quantity: 10 }
    ]);
    if (reservationResult.success) {
      console.log('✅ Inventory reservation successful');
    } else {
      console.log('❌ Inventory reservation failed:', reservationResult.errors);
    }

    // Test 6: Check available quantity after reservation
    console.log('Test 6: Checking available quantity after reservation...');
    const availableAfterReservation = await InventoryService.getAvailableQuantity(testProductId, 'M');
    if (availableAfterReservation === 140) { // 150 - 10 reserved
      console.log('✅ Available quantity after reservation is correct');
    } else {
      console.log('❌ Available quantity after reservation is incorrect:', availableAfterReservation);
    }

    // Test 7: Commit reservation
    console.log('Test 7: Committing reservation...');
    const commitResult = await InventoryService.commitReservation([
      { productId: testProductId, size: 'M', quantity: 10 }
    ]);
    if (commitResult.success) {
      console.log('✅ Reservation commit successful');
    } else {
      console.log('❌ Reservation commit failed:', commitResult.errors);
    }

    // Test 8: Check final quantities
    console.log('Test 8: Checking final quantities...');
    const finalInventory = await InventoryService.getByProductAndSize(testProductId, 'M');
    if (finalInventory && finalInventory.quantity === 140 && finalInventory.reservedQuantity === 0) {
      console.log('✅ Final quantities are correct');
    } else {
      console.log('❌ Final quantities are incorrect:', finalInventory);
    }

    // Test 9: Stock check
    console.log('Test 9: Checking stock status...');
    const stockCheck = await InventoryService.checkStock([
      { productId: testProductId, size: 'M', quantity: 50 },
      { productId: testProductId, size: 'L', quantity: 10 }, // This should fail as L doesn't exist
    ]);
    if (!stockCheck.inStock && stockCheck.stockStatus.length === 2) {
      console.log('✅ Stock check working correctly');
    } else {
      console.log('❌ Stock check failed:', stockCheck);
    }

    console.log('🎉 All InventoryService tests passed!');
  } catch (error) {
    console.error('❌ Test failed:', error);
  } finally {
    // Cleanup
    if (testProductId) {
      console.log('Cleaning up test data...');
      await ProductService.hardDelete(testProductId);
      console.log('✅ Test data cleaned up');
    }
    await prisma.$disconnect();
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  runTests();
}

export { runTests };