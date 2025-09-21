// Database types that match the Prisma schema
export interface DatabaseProduct {
  id: string;
  name: string;
  description: string | null;
  price: number; // Decimal from database
  category: string;
  images: string[]; // JSON array
  sizes: string[]; // JSON array
  colors: string[]; // JSON array
  featured: boolean;
  active: boolean;
  draft: boolean;
  createdAt: Date;
  updatedAt: Date;
  inventory?: DatabaseInventory[];
}

export interface DatabaseInventory {
  id: string;
  productId: string;
  size: string;
  quantity: number;
  reservedQuantity: number;
  updatedAt: Date;
}

// Extended product type that includes computed fields for compatibility
export interface Product extends Omit<DatabaseProduct, 'price'> {
  price: number;
  originalPrice?: number;
  stock: { [key: string]: number }; // Computed from inventory
  ageRange?: string;
  material?: string;
  careInstructions?: string;
  emoji?: string;
  rating?: number;
  reviews?: number;
}

// Helper function to convert database product to frontend product
export function convertDatabaseProductToProduct(dbProduct: any): Product {
  // Convert inventory to stock object
  const stock: { [key: string]: number } = {};
  if (dbProduct.inventory) {
    dbProduct.inventory.forEach((inv: any) => {
      stock[inv.size] = inv.quantity;
    });
  }

  return {
    id: dbProduct.id,
    name: dbProduct.name,
    description: dbProduct.description || '',
    price: typeof dbProduct.price === 'object' ? Number(dbProduct.price) : dbProduct.price,
    category: dbProduct.category,
    images: Array.isArray(dbProduct.images) ? dbProduct.images : [],
    sizes: Array.isArray(dbProduct.sizes) ? dbProduct.sizes : [],
    colors: Array.isArray(dbProduct.colors) ? dbProduct.colors : [],
    featured: dbProduct.featured,
    active: dbProduct.active,
    draft: dbProduct.draft || false,
    createdAt: dbProduct.createdAt,
    updatedAt: dbProduct.updatedAt,
    stock,
    // Default values for optional fields
    ageRange: '2-8 years',
    material: 'Premium fabric',
    careInstructions: 'Follow care label instructions',
    emoji: '👗',
    rating: 4.5,
    reviews: 0,
  };
}

// Helper function to get total stock from inventory
export function getTotalStock(inventory: DatabaseInventory[]): number {
  return inventory.reduce((total, inv) => total + inv.quantity, 0);
}

// Helper function to check if product is in stock
export function isProductInStock(inventory: DatabaseInventory[]): boolean {
  return getTotalStock(inventory) > 0;
}