import { ProductService } from '@/lib/services/product-service';
import { createAdminHandler, createSuccessResponse, createValidationErrorResponse, createErrorResponse } from '@/lib/api-middleware';
import { productSchema, updateProductSchema, validateAndSanitize, formatValidationErrors } from '@/lib/validation';
import { convertDatabaseProductToProduct } from '@/types/database';

// GET - Fetch all products (admin only)
const getHandler = createAdminHandler(async (request) => {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '50');
    const category = searchParams.get('category') || undefined;
    const featured = searchParams.get('featured') === 'true' ? true : undefined;
    
    const { products, total } = await ProductService.getAll({
      page,
      limit,
      category,
      featured,
      includeInventory: true,
    });

    // Convert database products to frontend format
    const convertedProducts = products.map(convertDatabaseProductToProduct);

    return createSuccessResponse({ 
      success: true, 
      products: convertedProducts,
      count: convertedProducts.length,
      total,
      page,
      limit,
    });
  } catch (error) {
    console.error('Error fetching products for admin:', error);
    return createErrorResponse('Failed to fetch products', 500);
  }
});

// PUT - Update existing product (admin only)
const putHandler = createAdminHandler(async (request) => {
  try {
    const body = await request.json();
    
    // Validate and sanitize product data
    const validation = validateAndSanitize(updateProductSchema, body);
    if (!validation.success) {
      return createValidationErrorResponse(formatValidationErrors(validation.errors));
    }
    
    const { id, ...updateData } = validation.data;
    
    if (!id) {
      return createErrorResponse('Product ID is required for updates', 400);
    }

    // Check if product exists
    const existingProduct = await ProductService.getById(id);
    if (!existingProduct) {
      return createErrorResponse('Product not found', 404);
    }

    // Update the product
    const updatedProduct = await ProductService.update({
      id,
      name: updateData.name,
      description: updateData.description,
      price: updateData.price,
      category: updateData.category,
      images: updateData.images,
      sizes: updateData.sizes,
      colors: updateData.colors,
      featured: updateData.featured,
      active: updateData.active,
    });

    // Convert to frontend format
    const convertedProduct = convertDatabaseProductToProduct({
      ...updatedProduct,
      inventory: [],
    });
    
    return createSuccessResponse({ 
      success: true, 
      product: convertedProduct,
      message: 'Product updated successfully' 
    });
  } catch (error) {
    console.error('Error updating product:', error);
    return createErrorResponse('Failed to update product', 500);
  }
});

// POST - Create new product (admin only)
const postHandler = createAdminHandler(async (request) => {
  try {
    const body = await request.json();
    
    // Validate and sanitize product data
    const validation = validateAndSanitize(productSchema.omit({ id: true }), body);
    if (!validation.success) {
      return createValidationErrorResponse(formatValidationErrors(validation.errors));
    }
    
    const productData = validation.data;
    
    // Create the product
    const newProduct = await ProductService.create({
      name: productData.name,
      description: productData.description,
      price: productData.price,
      category: productData.category,
      images: productData.images || [],
      sizes: productData.sizes || [],
      colors: productData.colors || [],
      featured: productData.featured || false,
      active: productData.active !== false,
    });

    // Convert to frontend format
    const convertedProduct = convertDatabaseProductToProduct({
      ...newProduct,
      inventory: [],
    });
    
    return createSuccessResponse({ 
      success: true, 
      product: convertedProduct,
      message: 'Product created successfully' 
    });
  } catch (error) {
    console.error('Error creating product:', error);
    return createErrorResponse('Failed to create product', 500);
  }
});

export { getHandler as GET, putHandler as PUT, postHandler as POST }