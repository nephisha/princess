import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { CustomerService } from '@/lib/services/customer-service';
import { validateAndSanitize, formatValidationErrors, updateAddressSchema } from '@/lib/validation';
import { withRateLimit } from '@/lib/rate-limit';

async function updateAddressHandler(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();

    // Validate input data
    const validation = validateAndSanitize(updateAddressSchema, { ...body, id: params.id });
    if (!validation.success) {
      return NextResponse.json(
        {
          error: 'Invalid input data',
          details: formatValidationErrors(validation.errors)
        },
        { status: 400 }
      );
    }

    const { id, ...updateData } = validation.data;

    // Get current customer
    const customer = await CustomerService.getByEmail(session.user.email);

    if (!customer) {
      return NextResponse.json({ error: 'Customer not found' }, { status: 404 });
    }

    // Verify address belongs to customer
    const addresses = await CustomerService.getAddresses(customer.id);
    const addressExists = addresses.some(addr => addr.id === id);

    if (!addressExists) {
      return NextResponse.json({ error: 'Address not found' }, { status: 404 });
    }

    // Update address
    const updatedAddress = await CustomerService.updateAddress(id, updateData);

    return NextResponse.json({
      message: 'Address updated successfully',
      address: updatedAddress
    });
  } catch (error) {
    console.error('Error updating address:', error);

    if (error instanceof Error && error.message.includes('not found')) {
      return NextResponse.json({ error: 'Address not found' }, { status: 404 });
    }

    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

async function deleteAddressHandler(request: NextRequest, { params }: { params: { id: string } }) {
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

    // Verify address belongs to customer
    const addresses = await CustomerService.getAddresses(customer.id);
    const addressExists = addresses.some(addr => addr.id === params.id);

    if (!addressExists) {
      return NextResponse.json({ error: 'Address not found' }, { status: 404 });
    }

    // Delete address
    await CustomerService.deleteAddress(params.id);

    return NextResponse.json({
      message: 'Address deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting address:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// Apply rate limiting
export const PUT = withRateLimit(async (request: NextRequest) => {
  const url = new URL(request.url);
  const id = url.pathname.split('/').pop();
  if (!id) {
    return NextResponse.json({ error: 'Address ID is required' }, { status: 400 });
  }
  return updateAddressHandler(request, { params: { id } });
}, "api");

export const DELETE = withRateLimit(async (request: NextRequest) => {
  const url = new URL(request.url);
  const id = url.pathname.split('/').pop();
  if (!id) {
    return NextResponse.json({ error: 'Address ID is required' }, { status: 400 });
  }
  return deleteAddressHandler(request, { params: { id } });
}, "api");