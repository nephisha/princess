import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { CustomerService } from '@/lib/services/customer-service';
import { validateAndSanitize, formatValidationErrors, updateProfileSchema } from '@/lib/validation';
import { withRateLimit } from '@/lib/rate-limit';

async function getProfileHandler() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get customer profile
    const customer = await CustomerService.getByEmail(session.user.email, true);

    if (!customer) {
      return NextResponse.json({ error: 'Customer not found' }, { status: 404 });
    }

    // Remove sensitive data
    const { passwordHash, ...customerData } = customer;

    return NextResponse.json({ customer: customerData });
  } catch (error) {
    console.error('Error fetching customer profile:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

async function updateProfileHandler(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();

    // Validate input data
    const validation = validateAndSanitize(updateProfileSchema, body);
    if (!validation.success) {
      return NextResponse.json(
        {
          error: 'Invalid input data',
          details: formatValidationErrors(validation.errors)
        },
        { status: 400 }
      );
    }

    const validatedData = validation.data;

    // Get current customer
    const customer = await CustomerService.getByEmail(session.user.email);

    if (!customer) {
      return NextResponse.json({ error: 'Customer not found' }, { status: 404 });
    }

    // Update customer profile
    const updateData: any = {
      id: customer.id,
      ...validatedData,
    };
    const updatedCustomer = await CustomerService.update(updateData);

    // Remove sensitive data
    const { passwordHash, ...customerData } = updatedCustomer;

    return NextResponse.json({
      message: 'Profile updated successfully',
      customer: customerData
    });
  } catch (error) {
    console.error('Error updating customer profile:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// Apply rate limiting
export const GET = withRateLimit(getProfileHandler, "api");
export const PUT = withRateLimit(updateProfileHandler, "api");