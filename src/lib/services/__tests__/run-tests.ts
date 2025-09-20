import { runTests as runProductTests } from './product-service.test';
import { runTests as runInventoryTests } from './inventory-service.test';

async function runAllTests() {
  console.log('🚀 Starting database service tests...\n');
  
  try {
    await runProductTests();
    console.log('\n');
    await runInventoryTests();
    console.log('\n🎉 All tests completed successfully!');
  } catch (error) {
    console.error('❌ Test suite failed:', error);
    process.exit(1);
  }
}

runAllTests();