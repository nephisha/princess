import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { CustomerService } from '@/lib/services/customer-service';
import { z } from 'zod';

const createAddressSchema = z.object({
  type: z.enum(['shipping', 'billing']).default('shipping'),
  firstName: z.string().min(1, 'First name is required').max(100),
  lastName: z.string().min(1, 'Last name is required').max(100),
  company: z.string().optional(),
  address1: z.string().min(1, 'Address is required').max(255),
  address2: z.string().optional(),
  city: z.string().min(1, 'City is required').max(100),
  state: z.string().min(1, 'State is required').max(100),
  postalCode: z.string().min(1, 'Postal code is required').max(20),
  country: z.string().max(2).default('US'),
  phone: z.string().optional(),
  isDefault: z.boolean().default(false),
});

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') as 'shipping' | 'billing' | null;

    // Get customer or create one if it doesn't exist
    let customer = await CustomerService.getByEmail(session.user.email);
    
    if (!customer) {
      // Create customer record from user session data
      try {
        customer = await CustomerService.create({
          email: session.user.email,
          firstName: session.user.name?.split(' ')[0] || 'Customer',
          lastName: session.user.name?.split(' ').slice(1).join(' ') || '',
        });
      } catch (error) {
        console.error('Error creating customer record:', error);
        return NextResponse.json({ error: 'Failed to create customer record' }, { status: 500 });
      }
    }

    // Get addresses
    const addresses = await CustomerService.getAddresses(customer.id, type || undefined);
    
    return NextResponse.json({ addresses });
  } catch (error) {
    console.error('Error fetching customer addresses:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = createAddressSchema.parse(body);

    // Get customer or create one if it doesn't exist
    let customer = await CustomerService.getByEmail(session.user.email);
    
    if (!customer) {
      // Create customer record from user session data
      try {
        customer = await CustomerService.create({
          email: session.user.email,
          firstName: session.user.name?.split(' ')[0] || 'Customer',
          lastName: session.user.name?.split(' ').slice(1).join(' ') || '',
        });
      } catch (error) {
        console.error('Error creating customer record:', error);
        return NextResponse.json({ error: 'Failed to create customer record' }, { status: 500 });
      }
    }

    // Create address
    const address = await CustomerService.addAddress({
      customerId: customer.id,
      ...validatedData,
    });
    
    return NextResponse.json({ address }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid input', details: error.errors }, { status: 400 });
    }
    
    console.error('Error creating customer address:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}