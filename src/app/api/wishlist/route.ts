import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { CustomerService } from '@/lib/services/customer-service'
import { prisma } from '@/lib/database'

// GET /api/wishlist - Get customer's wishlists
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const includeItems = searchParams.get('includeItems') === 'true'

    // Get or create customer record
    let customer = await CustomerService.getByEmail(session.user.email)

    if (!customer) {
      const newCustomer = await CustomerService.create({
        email: session.user.email,
        firstName: session.user.name?.split(' ')[0] || 'Customer',
        lastName: session.user.name?.split(' ').slice(1).join(' ') || '',
      })
      // Cast to the expected type since we don't need addresses here
      customer = { ...newCustomer, addresses: [] };
    }

    // Get wishlists
    const wishlists = await prisma.wishlist.findMany({
      where: {
        customerId: customer.id
      },
      include: {
        items: includeItems ? {
          include: {
            product: true
          }
        } : false
      }
    })

    // If no wishlists exist, create a default one
    if (wishlists.length === 0) {
      const defaultWishlist = await prisma.wishlist.create({
        data: {
          customerId: customer.id,
          name: 'My Wishlist',
          isDefault: true,
          isPublic: false,
        },
        include: {
          items: includeItems ? {
            include: {
              product: true
            }
          } : false
        }
      })
      wishlists.push(defaultWishlist)
    }

    return NextResponse.json({
      success: true,
      wishlists,
      total: wishlists.length
    })
  } catch (error) {
    console.error('Error fetching wishlists:', error)
    return NextResponse.json({ error: 'Failed to fetch wishlists' }, { status: 500 })
  }
}

// POST /api/wishlist - Create a new wishlist
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()

    // Get or create customer record
    let customer = await CustomerService.getByEmail(session.user.email)

    if (!customer) {
      const newCustomer = await CustomerService.create({
        email: session.user.email,
        firstName: session.user.name?.split(' ')[0] || 'Customer',
        lastName: session.user.name?.split(' ').slice(1).join(' ') || '',
      })
      // Cast to the expected type since we don't need addresses here
      customer = { ...newCustomer, addresses: [] };
    }

    const wishlist = await prisma.wishlist.create({
      data: {
        customerId: customer.id,
        name: body.name || 'My Wishlist',
        isDefault: body.isDefault || true,
        isPublic: body.isPublic || false,
      }
    })

    return NextResponse.json({
      success: true,
      wishlist
    })
  } catch (error) {
    console.error('Error creating wishlist:', error)
    return NextResponse.json({ error: 'Failed to create wishlist' }, { status: 500 })
  }
}