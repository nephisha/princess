import { PrismaClient, ProductReview, Customer, Product, ReviewHelpfulVote } from '@prisma/client';
import { prisma, withTransaction } from '../database';

export interface ProductReviewWithCustomer extends ProductReview {
  customer: Pick<Customer, 'id' | 'firstName' | 'lastName'>;
}

export interface ProductReviewWithDetails extends ProductReview {
  customer: Pick<Customer, 'id' | 'firstName' | 'lastName'>;
  product: Pick<Product, 'id' | 'name'>;
  helpfulVotes: ReviewHelpfulVote[];
}

export interface CreateReviewData {
  productId: string;
  customerId: string;
  orderId?: string;
  rating: number;
  title?: string;
  comment?: string;
}

export interface UpdateReviewData {
  rating?: number;
  title?: string;
  comment?: string;
}

export interface ProductRatingStats {
  averageRating: number;
  totalReviews: number;
  ratingDistribution: {
    1: number;
    2: number;
    3: number;
    4: number;
    5: number;
  };
}

export class ProductReviewService {
  /**
   * Create a new product review
   */
  static async createReview(data: CreateReviewData): Promise<ProductReview> {
    if (data.rating < 1 || data.rating > 5) {
      throw new Error('Rating must be between 1 and 5');
    }

    // Check if customer has already reviewed this product
    const existingReview = await prisma.productReview.findUnique({
      where: {
        productId_customerId: {
          productId: data.productId,
          customerId: data.customerId,
        },
      },
    });

    if (existingReview) {
      throw new Error('Customer has already reviewed this product');
    }

    // Check if this is a verified purchase
    let isVerified = false;
    if (data.orderId) {
      const order = await prisma.order.findFirst({
        where: {
          id: data.orderId,
          customerOrder: {
            customerId: data.customerId,
          },
          items: {
            some: {
              productId: data.productId,
            },
          },
          status: {
            in: ['DELIVERED', 'SHIPPED'], // Only allow reviews for delivered/shipped orders
          },
        },
      });
      isVerified = !!order;
    }

    return await prisma.productReview.create({
      data: {
        productId: data.productId,
        customerId: data.customerId,
        orderId: data.orderId,
        rating: data.rating,
        title: data.title,
        comment: data.comment,
        isVerified,
        isApproved: false, // Requires admin approval
      },
    });
  }

  /**
   * Update an existing review
   */
  static async updateReview(
    reviewId: string,
    customerId: string,
    data: UpdateReviewData
  ): Promise<ProductReview> {
    if (data.rating && (data.rating < 1 || data.rating > 5)) {
      throw new Error('Rating must be between 1 and 5');
    }

    // Verify the review belongs to the customer
    const review = await prisma.productReview.findUnique({
      where: { id: reviewId },
    });

    if (!review || review.customerId !== customerId) {
      throw new Error('Review not found or access denied');
    }

    return await prisma.productReview.update({
      where: { id: reviewId },
      data: {
        ...data,
        isApproved: false, // Reset approval status when updated
      },
    });
  }

  /**
   * Delete a review
   */
  static async deleteReview(reviewId: string, customerId: string): Promise<void> {
    // Verify the review belongs to the customer
    const review = await prisma.productReview.findUnique({
      where: { id: reviewId },
    });

    if (!review || review.customerId !== customerId) {
      throw new Error('Review not found or access denied');
    }

    await prisma.productReview.delete({
      where: { id: reviewId },
    });
  }

  /**
   * Get reviews for a product
   */
  static async getProductReviews(
    productId: string,
    options: {
      page?: number;
      limit?: number;
      rating?: number;
      sortBy?: 'newest' | 'oldest' | 'rating_high' | 'rating_low' | 'helpful';
      approvedOnly?: boolean;
    } = {}
  ): Promise<{ reviews: ProductReviewWithCustomer[]; total: number }> {
    const {
      page = 1,
      limit = 10,
      rating,
      sortBy = 'newest',
      approvedOnly = true,
    } = options;

    const where: any = { productId };
    
    if (approvedOnly) {
      where.isApproved = true;
    }
    
    if (rating) {
      where.rating = rating;
    }

    let orderBy: any = { createdAt: 'desc' };
    switch (sortBy) {
      case 'oldest':
        orderBy = { createdAt: 'asc' };
        break;
      case 'rating_high':
        orderBy = { rating: 'desc' };
        break;
      case 'rating_low':
        orderBy = { rating: 'asc' };
        break;
      case 'helpful':
        orderBy = { helpfulCount: 'desc' };
        break;
    }

    const [reviews, total] = await Promise.all([
      prisma.productReview.findMany({
        where,
        include: {
          customer: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
            },
          },
        },
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.productReview.count({ where }),
    ]);

    return { reviews, total };
  }

  /**
   * Get customer's review for a product
   */
  static async getCustomerReview(
    productId: string,
    customerId: string
  ): Promise<ProductReview | null> {
    return await prisma.productReview.findUnique({
      where: {
        productId_customerId: {
          productId,
          customerId,
        },
      },
    });
  }

  /**
   * Get all reviews by a customer
   */
  static async getCustomerReviews(
    customerId: string,
    options: {
      page?: number;
      limit?: number;
    } = {}
  ): Promise<{ reviews: ProductReviewWithDetails[]; total: number }> {
    const { page = 1, limit = 10 } = options;

    const [reviews, total] = await Promise.all([
      prisma.productReview.findMany({
        where: { customerId },
        include: {
          customer: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
            },
          },
          product: {
            select: {
              id: true,
              name: true,
            },
          },
          helpfulVotes: true,
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.productReview.count({ where: { customerId } }),
    ]);

    return { reviews, total };
  }

  /**
   * Vote on review helpfulness
   */
  static async voteHelpful(
    reviewId: string,
    customerId: string,
    isHelpful: boolean
  ): Promise<void> {
    await withTransaction(async (tx) => {
      // Check if customer has already voted on this review
      const existingVote = await tx.reviewHelpfulVote.findUnique({
        where: {
          reviewId_customerId: {
            reviewId,
            customerId,
          },
        },
      });

      if (existingVote) {
        // Update existing vote
        await tx.reviewHelpfulVote.update({
          where: { id: existingVote.id },
          data: { isHelpful },
        });
      } else {
        // Create new vote
        await tx.reviewHelpfulVote.create({
          data: {
            reviewId,
            customerId,
            isHelpful,
          },
        });
      }

      // Update helpful count on the review
      const helpfulCount = await tx.reviewHelpfulVote.count({
        where: {
          reviewId,
          isHelpful: true,
        },
      });

      await tx.productReview.update({
        where: { id: reviewId },
        data: { helpfulCount },
      });
    });
  }

  /**
   * Get product rating statistics
   */
  static async getProductRatingStats(productId: string): Promise<ProductRatingStats> {
    const reviews = await prisma.productReview.findMany({
      where: {
        productId,
        isApproved: true,
      },
      select: { rating: true },
    });

    if (reviews.length === 0) {
      return {
        averageRating: 0,
        totalReviews: 0,
        ratingDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
      };
    }

    const totalReviews = reviews.length;
    const averageRating = reviews.reduce((sum, review) => sum + review.rating, 0) / totalReviews;

    const ratingDistribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    reviews.forEach(review => {
      ratingDistribution[review.rating as keyof typeof ratingDistribution]++;
    });

    return {
      averageRating: Math.round(averageRating * 10) / 10, // Round to 1 decimal place
      totalReviews,
      ratingDistribution,
    };
  }

  /**
   * Admin: Approve a review
   */
  static async approveReview(reviewId: string): Promise<ProductReview> {
    return await prisma.productReview.update({
      where: { id: reviewId },
      data: { isApproved: true },
    });
  }

  /**
   * Admin: Reject a review
   */
  static async rejectReview(reviewId: string): Promise<ProductReview> {
    return await prisma.productReview.update({
      where: { id: reviewId },
      data: { isApproved: false },
    });
  }

  /**
   * Admin: Get all reviews for moderation
   */
  static async getReviewsForModeration(options: {
    page?: number;
    limit?: number;
    status?: 'pending' | 'approved' | 'rejected';
  } = {}): Promise<{ reviews: ProductReviewWithDetails[]; total: number }> {
    const { page = 1, limit = 20, status } = options;

    const where: any = {};
    if (status === 'pending') {
      where.isApproved = false;
    } else if (status === 'approved') {
      where.isApproved = true;
    }

    const [reviews, total] = await Promise.all([
      prisma.productReview.findMany({
        where,
        include: {
          customer: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
            },
          },
          product: {
            select: {
              id: true,
              name: true,
            },
          },
          helpfulVotes: true,
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.productReview.count({ where }),
    ]);

    return { reviews, total };
  }

  /**
   * Check if customer can review a product (has purchased it)
   */
  static async canCustomerReview(productId: string, customerId: string): Promise<{
    canReview: boolean;
    reason?: string;
    orderId?: string;
  }> {
    // Check if customer has already reviewed this product
    const existingReview = await prisma.productReview.findUnique({
      where: {
        productId_customerId: {
          productId,
          customerId,
        },
      },
    });

    if (existingReview) {
      return {
        canReview: false,
        reason: 'Already reviewed this product',
      };
    }

    // Check if customer has purchased this product
    const order = await prisma.order.findFirst({
      where: {
        customerOrder: {
          customerId,
        },
        items: {
          some: {
            productId,
          },
        },
        status: {
          in: ['DELIVERED', 'SHIPPED'],
        },
      },
      select: { id: true },
    });

    if (!order) {
      return {
        canReview: false,
        reason: 'Must purchase product before reviewing',
      };
    }

    return {
      canReview: true,
      orderId: order.id,
    };
  }
}