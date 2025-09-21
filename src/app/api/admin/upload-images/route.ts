import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir, unlink } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';
import { createAdminHandler, createSuccessResponse, createErrorResponse, AuthenticatedRequest } from '@/lib/api-middleware';

// Helper function to validate image file
function validateImageFile(file: File): { valid: boolean; error?: string } {
    // Check file type
    if (!file.type.startsWith('image/')) {
        return { valid: false, error: 'File must be an image' };
    }

    // Check file size (max 5MB)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
        return { valid: false, error: 'File size must be less than 5MB' };
    }

    // Check allowed formats
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
        return { valid: false, error: 'Only JPEG, PNG, and WebP images are allowed' };
    }

    return { valid: true };
}

// Helper function to generate unique filename
function generateUniqueFilename(originalName: string): string {
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(2, 15);
    const extension = originalName.split('.').pop()?.toLowerCase() || 'jpg';
    return `product-${timestamp}-${randomString}.${extension}`;
}

// POST - Upload product images (admin only)
async function postHandler(request: AuthenticatedRequest) {
    try {
        const formData = await request.formData();
        const files = formData.getAll('images') as File[];
        const productId = formData.get('productId') as string;

        if (!files || files.length === 0) {
            return createErrorResponse('No files uploaded', 400);
        }

        if (files.length > 10) {
            return createErrorResponse('Maximum 10 images allowed per upload', 400);
        }

        const uploadDir = join(process.cwd(), 'public', 'products');

        // Create directory if it doesn't exist
        if (!existsSync(uploadDir)) {
            await mkdir(uploadDir, { recursive: true });
        }

        const imageUrls: string[] = [];
        const errors: string[] = [];

        for (const file of files) {
            // Validate file
            const validation = validateImageFile(file);
            if (!validation.valid) {
                errors.push(`${file.name}: ${validation.error}`);
                continue;
            }

            try {
                // Generate unique filename
                const filename = generateUniqueFilename(file.name);

                const bytes = await file.arrayBuffer();
                const buffer = Buffer.from(bytes);

                // Write file to public/products directory
                const filepath = join(uploadDir, filename);
                await writeFile(filepath, buffer);

                // Add URL to array (relative to public directory)
                imageUrls.push(`/products/${filename}`);
            } catch (error) {
                errors.push(`${file.name}: Failed to upload`);
            }
        }

        if (imageUrls.length === 0) {
            return NextResponse.json({
                error: 'No images were uploaded successfully',
                errors,
            }, { status: 400 });
        }

        return createSuccessResponse({
            success: true,
            imageUrls,
            uploadedCount: imageUrls.length,
            totalFiles: files.length,
            errors: errors.length > 0 ? errors : undefined,
            message: `Successfully uploaded ${imageUrls.length} of ${files.length} images`,
            productId,
        });
    } catch (error) {
        console.error('Error uploading images:', error);
        return createErrorResponse('Failed to upload images', 500);
    }
}

// DELETE - Delete product image (admin only)
async function deleteHandler(request: AuthenticatedRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const imagePath = searchParams.get('path');

        if (!imagePath) {
            return createErrorResponse('Image path is required', 400);
        }

        // Validate path to prevent directory traversal
        if (imagePath.includes('..') || !imagePath.startsWith('/products/')) {
            return createErrorResponse('Invalid image path', 400);
        }

        const fullPath = join(process.cwd(), 'public', imagePath);

        // Check if file exists
        if (!existsSync(fullPath)) {
            return createErrorResponse('Image not found', 404);
        }

        // Delete the file
        await unlink(fullPath);

        return createSuccessResponse({
            success: true,
            message: 'Image deleted successfully',
            deletedPath: imagePath,
        });
    } catch (error) {
        console.error('Error deleting image:', error);
        return createErrorResponse('Failed to delete image', 500);
    }
}

export const POST = createAdminHandler(postHandler, { sanitizeInput: false });
export const DELETE = createAdminHandler(deleteHandler, { sanitizeInput: false });