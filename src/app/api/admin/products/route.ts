import { ProductService } from '@/lib/services/product-service';
import { InventoryService } from '@/lib/services/inventory-service';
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
    const featured = searchParams.get('featured') === 'true' ? true : searchParams.get('featured') === 'false' ? false : undefined;
    const active = searchParams.get('active') === 'true' ? true : searchParams.get('active') === 'false' ? false : undefined;
    const draft = searchParams.get('draft') === 'true' ? true : searchParams.get('draft') === 'false' ? false : undefined;
    const status = searchParams.get('status'); // 'active', 'inactive', 'draft', 'featured'

    let queryOptions: any = {
      page,
      limit,
      category,
      includeInventory: true,
    };

    // Handle status filter
    if (status) {
      switch (status) {
        case 'active':
          queryOptions.active = true;
          queryOptions.draft = false;
          break;
        case 'inactive':
          queryOptions.active = false;
          break;
        case 'draft':
          queryOptions.draft = true;
          break;
        case 'featured':
          queryOptions.featured = true;
          queryOptions.active = true;
          break;
        default:
          // Use individual parameters
          queryOptions.featured = featured;
          queryOptions.active = active;
          queryOptions.draft = draft;
      }
    } else {
      // Use individual parameters
      queryOptions.featured = featured;
      queryOptions.active = active;
      queryOptions.draft = draft;
    }

    const { products, total } = await ProductService.getByStatus(queryOptions);

    // For admin, return raw products with inventory array (don't convert)
    const convertedProducts = products.map(product => ({
      ...product,
      price: Number(product.price), // Convert Decimal to number
      originalPrice: product.originalPrice ? Number(product.originalPrice) : undefined,
    }));

    return createSuccessResponse({
      success: true,
      products: convertedProducts,
      count: convertedProducts.length,
      total,
      page,
      limit,
      filters: {
        status,
        active,
        draft,
        featured,
        category,
      },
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

    // Initialize inventory for any new sizes that don't have inventory records yet
    let inventoryRecords: any[] = [];
    if (updateData.sizes && updateData.sizes.length > 0) {
      try {
        inventoryRecords = await InventoryService.initializeProductInventory(
          id,
          updateData.sizes
        );
        console.log(`Updated inventory for product ${updatedProduct.name} with ${inventoryRecords.length} size records`);
      } catch (inventoryError) {
        console.error('Error updating inventory:', inventoryError);
        // Don't fail product update if inventory initialization fails
      }
    }

    // Convert to frontend format
    const convertedProduct = convertDatabaseProductToProduct({
      ...updatedProduct,
      inventory: inventoryRecords,
    });

    return createSuccessResponse({
      success: true,
      product: convertedProduct,
      message: 'Product updated successfully with inventory synchronized'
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
    console.log('Received product data:', body);

    // Validate and sanitize product data
    const validation = validateAndSanitize(productSchema.omit({ id: true }), body);
    if (!validation.success) {
      console.log('Validation errors:', validation.errors.errors);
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

    // Initialize inventory records for all sizes (set to 0 initially)
    let inventoryRecords: any[] = [];
    if (productData.sizes && productData.sizes.length > 0) {
      try {
        inventoryRecords = await InventoryService.initializeProductInventory(
          newProduct.id,
          productData.sizes
        );
        console.log(`Initialized inventory for product ${newProduct.name} with ${inventoryRecords.length} size records`);
      } catch (inventoryError) {
        console.error('Error initializing inventory:', inventoryError);
        // Don't fail product creation if inventory initialization fails
      }
    }

    // Convert to frontend format
    const convertedProduct = convertDatabaseProductToProduct({
      ...newProduct,
      inventory: inventoryRecords,
    });

    return createSuccessResponse({
      success: true,
      product: convertedProduct,
      message: 'Product created successfully with inventory initialized'
    });
  } catch (error) {
    console.error('Error creating product:', error);
    return createErrorResponse('Failed to create product', 500);
  }
});

export { getHandler as GET, putHandler as PUT, postHandler as POST }