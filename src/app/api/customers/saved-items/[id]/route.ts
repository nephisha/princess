import { NextRequest, NextResponse } from 'next/server';
import { SavedItemsService } from '@/lib/services/saved-items-service';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const resolvedParams = await params;
  try {
    const session = await getServerSession(authOptions);
    const body = await request.json();
    const { quantity } = body;

    if (!quantity || quantity <= 0) {
      return NextResponse.json(
        { error: 'Valid quantity is required' },
        { status: 400 }
      );
    }

    const updatedItem = await SavedItemsService.updateQuantity(resolvedParams.id, quantity);

    return NextResponse.json({
      success: true,
      data: updatedItem,
      message: 'Saved item quantity updated',
    });
  } catch (error) {
    console.error('Error updating saved item quantity:', error);
    return NextResponse.json(
      { error: 'Failed to update saved item quantity' },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const resolvedParams = await params;
  try {
    const session = await getServerSession(authOptions);
    
    // Move saved item to cart
    const savedItem = await SavedItemsService.moveToCart(resolvedParams.id);

    return NextResponse.json({
      success: true,
      data: savedItem,
      message: 'Item moved to cart',
    });
  } catch (error) {
    console.error('Error moving saved item to cart:', error);
    return NextResponse.json(
      { error: 'Failed to move item to cart' },
      { status: 500 }
    );
  }
}