import { NextRequest, NextResponse } from 'next/server';
import { SavedItemsService } from '@/lib/services/saved-items-service';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const { searchParams } = new URL(request.url);
    
    const customerId = session?.user?.id;
    const sessionId = searchParams.get('sessionId');

    if (!customerId && !sessionId) {
      return NextResponse.json(
        { error: 'Customer ID or session ID required' },
        { status: 400 }
      );
    }

    const savedItems = await SavedItemsService.getSavedItems(customerId, sessionId || undefined);

    return NextResponse.json({
      success: true,
      data: savedItems,
    });
  } catch (error) {
    console.error('Error fetching saved items:', error);
    return NextResponse.json(
      { error: 'Failed to fetch saved items' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const body = await request.json();
    
    const { productId, size, color, quantity, sessionId } = body;
    const customerId = session?.user?.id;

    if (!productId) {
      return NextResponse.json(
        { error: 'Product ID is required' },
        { status: 400 }
      );
    }

    if (!customerId && !sessionId) {
      return NextResponse.json(
        { error: 'Customer ID or session ID required' },
        { status: 400 }
      );
    }

    const savedItem = await SavedItemsService.saveItem({
      productId,
      size,
      color,
      quantity,
      customerId,
      sessionId,
    });

    return NextResponse.json({
      success: true,
      data: savedItem,
      message: 'Item saved for later',
    });
  } catch (error) {
    console.error('Error saving item:', error);
    return NextResponse.json(
      { error: 'Failed to save item' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const { searchParams } = new URL(request.url);
    
    const customerId = session?.user?.id;
    const sessionId = searchParams.get('sessionId');
    const itemId = searchParams.get('itemId');
    const productId = searchParams.get('productId');
    const size = searchParams.get('size');
    const color = searchParams.get('color');

    if (!customerId && !sessionId) {
      return NextResponse.json(
        { error: 'Customer ID or session ID required' },
        { status: 400 }
      );
    }

    if (itemId) {
      // Remove by item ID
      await SavedItemsService.removeItem(itemId);
    } else if (productId) {
      // Remove by product details
      await SavedItemsService.removeItemByProduct(
        productId,
        customerId,
        sessionId || undefined,
        size || undefined,
        color || undefined
      );
    } else {
      // Clear all saved items
      await SavedItemsService.clearSavedItems(customerId, sessionId || undefined);
    }

    return NextResponse.json({
      success: true,
      message: 'Saved item removed successfully',
    });
  } catch (error) {
    console.error('Error removing saved item:', error);
    return NextResponse.json(
      { error: 'Failed to remove saved item' },
      { status: 500 }
    );
  }
}