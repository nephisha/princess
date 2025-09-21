import { NextResponse } from 'next/server';
import { readdir } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';
import { ProductService } from '@/lib/services/product-service';
import { createAdminHandler, createSuccessResponse, createErrorResponse } from '@/lib/api-middleware';

// POST - Scan for new product images and create products (admin only)
const postHandler = createAdminHandler(async () => {
  try {
    const productsDir = join(process.cwd(), 'public', 'products');

    if (!existsSync(productsDir)) {
      return createSuccessResponse({
        success: true,
        message: 'Products directory does not exist',
        newProducts: 0,
        products: []
      });
    }

    // Read all files in the products directory
    const files = await readdir(productsDir);
    const imageFiles = files.filter(file =>
      /\.(jpg|jpeg|png|gif|webp)$/i.test(file)
    );

    if (imageFiles.length === 0) {
      return createSuccessResponse({
        success: true,
        message: 'No image files found in products directory',
        newProducts: 0,
        products: []
      });
    }

    // Get existing products to avoid duplicates
    const { products: existingProducts } = await ProductService.getAll({ limit: 1000 });
    const existingImageUrls = new Set(
      existingProducts.flatMap(p => Array.isArray(p.images) ? p.images : [])
    );

    const newProducts = [];
    const defaultSizes = ['2T', '3T', '4T', '5T', '6', '7', '8'];

    // Group images by product name (assuming format: productname-variant-view.jpg)
    const imageGroups: { [key: string]: string[] } = {};

    for (const file of imageFiles) {
      const imageUrl = `/products/${file}`;

      // Skip if image already exists in a product
      if (existingImageUrls.has(imageUrl)) {
        continue;
      }

      // Extract product name from filename
      const baseName = file.replace(/\.(jpg|jpeg|png|gif|webp)$/i, '');
      const productName = baseName.split('-')[0] || baseName;

      if (!imageGroups[productName]) {
        imageGroups[productName] = [];
      }
      imageGroups[productName].push(imageUrl);
    }

    // Create products for each image group
    for (const [productName, images] of Object.entries(imageGroups)) {
      if (images.length === 0) continue;

      // Generate a nice display name
      const displayName = productName
        .split('-')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ') + ' Dress';

      // Create the product
      const product = await ProductService.create({
        name: displayName,
        description: `Beautiful ${displayName.toLowerCase()} perfect for your little princess. Made with high-quality, child-safe materials.`,
        price: 29.99, // Default price - admin can update later
        category: 'Party Dresses', // Default category
        images,
        sizes: defaultSizes,
        colors: ['Pink', 'Purple', 'Blue'], // Default colors
        featured: false,
        active: true,
      });

      newProducts.push(product);
    }

    return createSuccessResponse({
      success: true,
      message: `Successfully created ${newProducts.length} new products from ${imageFiles.length} images`,
      newProducts: newProducts.length,
      products: newProducts
    });
  } catch (error) {
    console.error('Error scanning images:', error);
    return createErrorResponse('Failed to scan images', 500);
  }
});

export { postHandler as POST };