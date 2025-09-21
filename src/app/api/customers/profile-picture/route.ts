import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { CustomerService } from '@/lib/services/customer-service';
import { withRateLimit } from '@/lib/rate-limit';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { randomUUID } from 'crypto';

async function uploadProfilePictureHandler(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Get current customer
        const customer = await CustomerService.getByEmail(session.user.email);

        if (!customer) {
            return NextResponse.json({ error: 'Customer not found' }, { status: 404 });
        }

        const formData = await request.formData();
        const file = formData.get('profilePicture') as File;

        if (!file) {
            return NextResponse.json({ error: 'No file provided' }, { status: 400 });
        }

        // Validate file type
        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
        if (!allowedTypes.includes(file.type)) {
            return NextResponse.json({
                error: 'Invalid file type. Only JPEG, PNG, and WebP images are allowed.'
            }, { status: 400 });
        }

        // Validate file size (5MB max)
        const maxSize = 5 * 1024 * 1024; // 5MB
        if (file.size > maxSize) {
            return NextResponse.json({
                error: 'File size too large. Maximum size is 5MB.'
            }, { status: 400 });
        }

        // Generate unique filename
        const fileExtension = file.name.split('.').pop();
        const fileName = `${randomUUID()}.${fileExtension}`;

        // Create upload directory if it doesn't exist
        const uploadDir = join(process.cwd(), 'public', 'uploads', 'profile-pictures');
        await mkdir(uploadDir, { recursive: true });

        // Save file
        const filePath = join(uploadDir, fileName);
        const bytes = await file.arrayBuffer();
        await writeFile(filePath, Buffer.from(bytes));

        // Update customer profile with new picture URL
        const profilePictureUrl = `/uploads/profile-pictures/${fileName}`;
        const updatedCustomer = await CustomerService.updateProfilePicture(customer.id, profilePictureUrl);

        // Remove sensitive data
        const { passwordHash, ...customerData } = updatedCustomer;

        return NextResponse.json({
            message: 'Profile picture updated successfully',
            customer: customerData,
            profilePictureUrl
        });
    } catch (error) {
        console.error('Error uploading profile picture:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

async function deleteProfilePictureHandler(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Get current customer
        const customer = await CustomerService.getByEmail(session.user.email);

        if (!customer) {
            return NextResponse.json({ error: 'Customer not found' }, { status: 404 });
        }

        // Remove profile picture
        const updatedCustomer = await CustomerService.removeProfilePicture(customer.id);

        // Remove sensitive data
        const { passwordHash, ...customerData } = updatedCustomer;

        return NextResponse.json({
            message: 'Profile picture removed successfully',
            customer: customerData
        });
    } catch (error) {
        console.error('Error removing profile picture:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

// Apply rate limiting
export const POST = withRateLimit(uploadProfilePictureHandler, "api");
export const DELETE = withRateLimit(deleteProfilePictureHandler, "api");