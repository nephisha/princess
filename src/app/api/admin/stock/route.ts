import { NextRequest, NextResponse } from 'next/server';

export async function PUT(request: NextRequest) {
  try {
    const { productId, size, quantity } = await request.json();
    
    if (!productId || !size || quantity === undefined) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }
    
    // In demo mode, just return success without actually updating
    return NextResponse.json({ 
      success: true, 
      message: 'Stock update simulated (demo mode)' 
    });
  } catch (error) {
    console.error('Error updating stock:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update stock' },
      { status: 500 }
    );
  }
}