const fs = require('fs');
const path = require('path');

const PRODUCTS_DIR = path.join(process.cwd(), 'public', 'products');
const DATA_DIR = path.join(process.cwd(), 'data');
const INVENTORY_FILE = path.join(DATA_DIR, 'inventory.json');

// Ensure directories exist
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

if (!fs.existsSync(PRODUCTS_DIR)) {
  fs.mkdirSync(PRODUCTS_DIR, { recursive: true });
  console.log('📁 Created products directory at /public/products/');
  console.log('📸 Add your dress photos here and run this script again!');
  process.exit(0);
}

// Load existing inventory
let inventory = {
  products: [],
  categories: ['Party Dresses', 'Casual Dresses', 'Formal Dresses', 'Summer Dresses'],
  lastUpdated: new Date().toISOString()
};

if (fs.existsSync(INVENTORY_FILE)) {
  try {
    inventory = JSON.parse(fs.readFileSync(INVENTORY_FILE, 'utf-8'));
  } catch (error) {
    console.error('Error reading inventory file:', error);
  }
}

// Scan for images
const files = fs.readdirSync(PRODUCTS_DIR);
const imageFiles = files.filter(file => 
  /\.(jpg|jpeg|png|webp)$/i.test(file)
);

if (imageFiles.length === 0) {
  console.log('📸 No images found in /public/products/');
  console.log('Add your dress photos and run this script again!');
  process.exit(0);
}

// Group images by product ID
const productImages = {};
imageFiles.forEach(file => {
  const productId = file.split('-').slice(0, -1).join('-') || file.split('.')[0];
  if (!productImages[productId]) {
    productImages[productId] = [];
  }
  productImages[productId].push(`/products/${file}`);
});

// Check for new products
const existingProductIds = new Set(inventory.products.map(p => p.id));
const newProductIds = Object.keys(productImages).filter(id => !existingProductIds.has(id));

if (newProductIds.length === 0) {
  console.log('✅ No new products found. All images are already in inventory.');
  console.log(`📊 Current products: ${inventory.products.length}`);
  process.exit(0);
}

// Create new products
newProductIds.forEach(productId => {
  const formatProductName = (id) => {
    return id
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const newProduct = {
    id: productId,
    name: formatProductName(productId),
    price: 0, // To be set manually
    description: `Beautiful ${formatProductName(productId).toLowerCase()} perfect for special occasions.`,
    category: 'Party Dresses',
    sizes: ['2T', '3T', '4T', '5T', '6', '7', '8'],
    colors: ['Pink', 'Blue', 'White'],
    images: productImages[productId],
    stock: {
      '2T': 0, '3T': 0, '4T': 0, '5T': 0,
      '6': 0, '7': 0, '8': 0
    },
    ageRange: '2-8 years',
    material: 'Cotton blend',
    careInstructions: 'Machine wash cold, hang dry',
    featured: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  inventory.products.push(newProduct);
  console.log(`✨ Created product: ${newProduct.name}`);
});

// Save updated inventory
inventory.lastUpdated = new Date().toISOString();
fs.writeFileSync(INVENTORY_FILE, JSON.stringify(inventory, null, 2));

console.log(`\n🎉 Successfully added ${newProductIds.length} new products!`);
console.log(`📊 Total products: ${inventory.products.length}`);
console.log('\n📋 Next steps:');
console.log('1. Run: npm run dev');
console.log('2. Go to http://localhost:3000/admin');
console.log('3. Set prices and stock levels for new products');
console.log('4. Your products will appear on the website once prices are set!');