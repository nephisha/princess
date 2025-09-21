import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { CustomerService } from '@/lib/services/customer-service';
import { validateAndSanitize, formatValidationErrors, createAddressSchema } from '@/lib/validation';
import { withRateLimit } from '@/lib/rate-limit';

async function getAddressesHandler(request: NextRequest) {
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

    // Get query parameters
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') as 'shipping' | 'billing' | undefined;

    // Get addresses
    const addresses = await CustomerService.getAddresses(customer.id, type);

    return NextResponse.json({ addresses });
  } catch (error) {
    console.error('Error fetching addresses:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

async function createAddressHandler(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();

    // Validate input data
    const validation = validateAndSanitize(createAddressSchema, body);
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

    // Create address
    const newAddress = await CustomerService.addAddress({
      customerId: customer.id,
      ...validatedData,
    });

    return NextResponse.json({
      message: 'Address created successfully',
      address: newAddress
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating address:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// Apply rate limiting
export const GET = withRateLimit(getAddressesHandler, "api");
export const POST = withRateLimit(createAddressHandler, "api");