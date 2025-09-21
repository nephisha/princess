import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { CustomerService } from '@/lib/services/customer-service';
import { validateAndSanitize, formatValidationErrors, changePasswordSchema } from '@/lib/validation';
import { withRateLimit } from '@/lib/rate-limit';

async function changePasswordHandler(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();

        // Validate input data
        const validation = validateAndSanitize(changePasswordSchema, body);
        if (!validation.success) {
            return NextResponse.json(
                {
                    error: 'Invalid input data',
                    details: formatValidationErrors(validation.errors)
                },
                { status: 400 }
            );
        }

        const { currentPassword, newPassword } = validation.data;

        // Get current customer
        const customer = await CustomerService.getByEmail(session.user.email);

        if (!customer) {
            return NextResponse.json({ error: 'Customer not found' }, { status: 404 });
        }

        // Change password
        await CustomerService.changePassword({
            customerId: customer.id,
            currentPassword,
            newPassword,
        });

        return NextResponse.json({
            message: 'Password changed successfully'
        });
    } catch (error) {
        console.error('Error changing password:', error);

        if (error instanceof Error) {
            if (error.message.includes('Current password is incorrect')) {
                return NextResponse.json({ error: 'Current password is incorrect' }, { status: 400 });
            }
            if (error.message.includes('Customer not found')) {
                return NextResponse.json({ error: 'Customer not found' }, { status: 404 });
            }
        }

        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

// Apply rate limiting (more restrictive for password changes)
export const POST = withRateLimit(changePasswordHandler, "auth");