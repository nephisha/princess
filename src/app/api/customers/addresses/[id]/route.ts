import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { CustomerService } from '@/lib/services/customer-service';
import { z } from 'zod';

const updateAddressSchema = z.object({
  type: z.enum(['shipping', 'billing']).optional(),
  firstName: z.string().min(1).max(100).optional(),
  lastName: z.string().min(1).max(100).optional(),
  company: z.string().optional(),
  address1: z.string().min(1).max(255).optional(),
  address2: z.string().optional(),
  city: z.string().min(1).max(100).optional(),
  state: z.string().min(1).max(100).optional(),
  postalCode: z.string().min(1).max(20).optional(),
  country: z.string().max(2).optional(),
  phone: z.string().optional(),
  isDefault: z.boolean().optional(),
});

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = updateAddressSchema.parse(body);

    // Get customer to verify ownership
    const customer = await CustomerService.getByEmail(session.user.email, true);
    
    if (!customer) {
      return NextResponse.json({ error: 'Customer not found' }, { status: 404 });
    }

    const params = await context.params;
    
    // Verify address belongs to customer
    const addressExists = customer.addresses.some(addr => addr.id === params.id);
    if (!addressExists) {
      return NextResponse.json({ error: 'Address not found' }, { status: 404 });
    }

    // Update address
    const updatedAddress = await CustomerService.updateAddress(params.id, validatedData);
    
    return NextResponse.json({ address: updatedAddress });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid input', details: error.errors }, { status: 400 });
    }
    
    console.error('Error updating customer address:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get customer to verify ownership
    const customer = await CustomerService.getByEmail(session.user.email, true);
    
    if (!customer) {
      return NextResponse.json({ error: 'Customer not found' }, { status: 404 });
    }

    const params = await context.params;
    
    // Verify address belongs to customer
    const addressExists = customer.addresses.some(addr => addr.id === params.id);
    if (!addressExists) {
      return NextResponse.json({ error: 'Address not found' }, { status: 404 });
    }

    // Delete address
    await CustomerService.deleteAddress(params.id);
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting customer address:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}