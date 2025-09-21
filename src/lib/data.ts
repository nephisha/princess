// Import Product type from database types
import { Product } from '@/types/database';

// Magical Princess Boutique Products
export const sampleProducts: Product[] = [
  {
    id: 'princess-aurora-1',
    name: 'Princess Aurora Sparkle Dress',
    price: 89.99,
    originalPrice: 109.99,
    images: ['https://images.unsplash.com/photo-1594736797933-d0401ba2fe65?w=600&h=800&fit=crop&crop=center'],
    category: 'Princess Collection',
    description: 'A magical pink dress with golden sparkles that shimmer like fairy dust. Perfect for tea parties and royal adventures!',
    sizes: ['2T', '3T', '4T', '5T', '6', '7', '8'],
    colors: ['Princess Pink', 'Rose Gold', 'Lavender'],
    ageRange: '2-8 years',
    material: 'Sparkly tulle with satin lining',
    careInstructions: 'Hand wash cold, hang dry away from direct sunlight',
    stock: { '2T': 8, '3T': 6, '4T': 10, '5T': 7, '6': 9, '7': 5, '8': 4 },
    featured: true,
    active: true,
    draft: false,
    emoji: '👑',
    rating: 4.9,
    reviews: 127,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: 'unicorn-dreams-2',
    name: 'Unicorn Dreams Rainbow Dress',
    price: 79.99,
    originalPrice: 94.99,
    images: ['https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?w=600&h=800&fit=crop&crop=center'],
    category: 'Fantasy Collection',
    description: 'Rainbow-colored dress with unicorn embroidery and flowing tulle layers. Makes every day feel magical!',
    sizes: ['2T', '3T', '4T', '5T', '6', '7', '8'],
    colors: ['Rainbow', 'Pastel Rainbow', 'Silver Unicorn'],
    ageRange: '3-8 years',
    material: 'Multi-colored tulle with unicorn appliques',
    careInstructions: 'Machine wash gentle, tumble dry low',
    stock: { '2T': 6, '3T': 8, '4T': 5, '5T': 9, '6': 7, '7': 6, '8': 3 },
    featured: true,
    active: true,
    draft: false,
    emoji: '🦄',
    rating: 4.8,
    reviews: 89,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: 'butterfly-garden-3',
    name: 'Butterfly Garden Party Dress',
    price: 69.99,
    images: ['https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=600&h=800&fit=crop&crop=center'],
    category: 'Garden Collection',
    description: 'Delicate floral dress with butterfly appliques and soft chiffon sleeves. Perfect for garden parties and spring adventures!',
    sizes: ['2T', '3T', '4T', '5T', '6', '7', '8'],
    colors: ['Garden Green', 'Butterfly Blue', 'Flower Pink'],
    ageRange: '2-7 years',
    material: 'Soft chiffon with butterfly embroidery',
    careInstructions: 'Hand wash cold, lay flat to dry',
    stock: { '2T': 7, '3T': 9, '4T': 6, '5T': 8, '6': 5, '7': 4, '8': 2 },
    featured: true,
    active: true,
    draft: false,
    emoji: '🦋',
    rating: 4.7,
    reviews: 156,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: 'mermaid-shimmer-4',
    name: 'Mermaid Tail Shimmer Dress',
    price: 94.99,
    images: ['https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=600&h=800&fit=crop&crop=center'],
    category: 'Ocean Collection',
    description: 'Shimmering aqua dress with sequined mermaid tail design. Dive into underwater adventures with this magical dress!',
    sizes: ['2T', '3T', '4T', '5T', '6', '7', '8'],
    colors: ['Ocean Blue', 'Seafoam Green', 'Pearl White'],
    ageRange: '3-8 years',
    material: 'Sequined fabric with mermaid scale pattern',
    careInstructions: 'Hand wash cold, hang dry (sequins may be delicate)',
    stock: { '2T': 4, '3T': 7, '4T': 8, '5T': 6, '6': 9, '7': 5, '8': 3 },
    featured: false,
    active: true,
    draft: false,
    emoji: '🧜‍♀️',
    rating: 4.9,
    reviews: 203,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: 'fairy-ball-gown-5',
    name: 'Fairy Tale Ball Gown',
    price: 119.99,
    images: ['https://images.unsplash.com/photo-1566479179817-c0b5b4b8b1cc?w=600&h=800&fit=crop&crop=center'],
    category: 'Royal Collection',
    description: 'Elegant ball gown with layers of tulle and crystal beading. Perfect for special occasions and fairy tale dreams!',
    sizes: ['2T', '3T', '4T', '5T', '6', '7', '8'],
    colors: ['Royal Purple', 'Midnight Blue', 'Champagne Gold'],
    ageRange: '4-8 years',
    material: 'Premium tulle with crystal beading',
    careInstructions: 'Professional dry clean recommended',
    stock: { '2T': 3, '3T': 5, '4T': 4, '5T': 6, '6': 7, '7': 3, '8': 2 },
    featured: true,
    active: true,
    draft: false,
    emoji: '✨',
    rating: 5.0,
    reviews: 78,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: 'sunflower-summer-6',
    name: 'Sunflower Summer Dress',
    price: 54.99,
    images: ['https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?w=600&h=800&fit=crop&crop=center'],
    category: 'Summer Collection',
    description: 'Bright yellow dress with sunflower prints and comfortable cotton fabric. Perfect for sunny days and outdoor play!',
    sizes: ['2T', '3T', '4T', '5T', '6', '7', '8'],
    colors: ['Sunshine Yellow', 'Sunflower Orange', 'Garden Green'],
    ageRange: '2-6 years',
    material: '100% cotton with sunflower print',
    careInstructions: 'Machine wash warm, tumble dry medium',
    stock: { '2T': 10, '3T': 8, '4T': 12, '5T': 9, '6': 6, '7': 4, '8': 2 },
    featured: false,
    active: true,
    draft: false,
    emoji: '🌻',
    rating: 4.6,
    reviews: 92,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: 'enchanted-forest-7',
    name: 'Enchanted Forest Fairy Dress',
    price: 74.99,
    images: ['https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=600&h=800&fit=crop&crop=center'],
    category: 'Fantasy Collection',
    description: 'Woodland fairy dress with leaf patterns and flowing green tulle. Perfect for nature-loving little ones!',
    sizes: ['2T', '3T', '4T', '5T', '6', '7', '8'],
    colors: ['Forest Green', 'Autumn Gold', 'Fairy Pink'],
    ageRange: '2-8 years',
    material: 'Organic cotton with tulle overlay',
    careInstructions: 'Machine wash cold, air dry',
    stock: { '2T': 5, '3T': 7, '4T': 6, '5T': 8, '6': 4, '7': 3, '8': 2 },
    featured: true,
    active: true,
    draft: false,
    emoji: '🧚‍♀️',
    rating: 4.8,
    reviews: 94,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: 'royal-velvet-8',
    name: 'Royal Velvet Princess Gown',
    price: 129.99,
    originalPrice: 149.99,
    images: ['https://images.unsplash.com/photo-1594736797933-d0401ba2fe65?w=600&h=800&fit=crop&crop=center'],
    category: 'Royal Collection',
    description: 'Luxurious velvet gown with gold trim and crystal buttons. Fit for a true princess!',
    sizes: ['3T', '4T', '5T', '6', '7', '8'],
    colors: ['Royal Purple', 'Emerald Green', 'Midnight Blue'],
    ageRange: '3-8 years',
    material: 'Premium velvet with satin lining',
    careInstructions: 'Dry clean only',
    stock: { '3T': 3, '4T': 4, '5T': 5, '6': 6, '7': 2, '8': 1 },
    featured: false,
    active: true,
    draft: false,
    emoji: '👸',
    rating: 4.9,
    reviews: 67,
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

export const categories = [
  'All Collections',
  'Princess Collection',
  'Fantasy Collection',
  'Garden Collection',
  'Ocean Collection',
  'Royal Collection',
  'Summer Collection',
];

// Helper function to get products for frontend (client-side)
export const getPublicProducts = async (): Promise<Product[]> => {
  try {
    const response = await fetch('/api/products');
    const data = await response.json();
    if (data.success && data.products) {
      // Convert database products to frontend format
      return data.products.map((dbProduct: any) => ({
        id: dbProduct.id,
        name: dbProduct.name,
        description: dbProduct.description || '',
        price: Number(dbProduct.price),
        category: dbProduct.category,
        images: dbProduct.images || [],
        sizes: dbProduct.sizes || [],
        colors: dbProduct.colors || [],
        featured: dbProduct.featured,
        active: dbProduct.active,
        createdAt: dbProduct.createdAt,
        updatedAt: dbProduct.updatedAt,
        // Convert inventory to stock object
        stock: dbProduct.inventory ?
          dbProduct.inventory.reduce((acc: any, inv: any) => {
            acc[inv.size] = inv.quantity;
            return acc;
          }, {}) : {},
        // Default values for compatibility
        ageRange: '2-8 years',
        material: 'Premium fabric',
        careInstructions: 'Follow care label instructions',
        emoji: '👗',
        rating: 4.5,
        reviews: 0,
      }));
    }
    return sampleProducts;
  } catch (error) {
    console.error('Error fetching products:', error);
    return sampleProducts;
  }
};

// For server-side usage, use ProductService
export const getProducts = async (): Promise<Product[]> => {
  try {
    // Import ProductService dynamically to avoid issues in client-side code
    const { ProductService } = await import('@/lib/services/product-service');
    const { products } = await ProductService.getAll({ includeInventory: true });

    // Convert database products to frontend format using the conversion function
    const { convertDatabaseProductToProduct } = await import('@/types/database');
    return products.map(convertDatabaseProductToProduct);
  } catch (error) {
    console.error('Error fetching products from database:', error);
    return sampleProducts;
  }
};