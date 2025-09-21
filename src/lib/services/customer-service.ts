import { PrismaClient, Customer, CustomerAddress } from '@prisma/client';
import { prisma, withTransaction } from '../database';
import bcrypt from 'bcryptjs';

export interface CreateCustomerData {
  email: string;
  password?: string;
  firstName: string;
  lastName: string;
  phone?: string;
  dateOfBirth?: Date;
}

export interface UpdateCustomerData extends Partial<CreateCustomerData> {
  id: string;
  emailVerified?: boolean;
  isActive?: boolean;
  profilePicture?: string;
}

export interface ChangePasswordData {
  customerId: string;
  currentPassword: string;
  newPassword: string;
}

export interface CreateAddressData {
  customerId: string;
  type?: 'shipping' | 'billing';
  firstName: string;
  lastName: string;
  company?: string;
  address1: string;
  address2?: string;
  city: string;
  state: string;
  postalCode: string;
  country?: string;
  phone?: string;
  isDefault?: boolean;
}

export interface CustomerWithAddresses extends Customer {
  addresses: CustomerAddress[];
}

export class CustomerService {
  /**
   * Create a new customer
   */
  static async create(data: CreateCustomerData): Promise<Customer> {
    const customerData: any = {
      email: data.email,
      firstName: data.firstName,
      lastName: data.lastName,
      phone: data.phone,
      dateOfBirth: data.dateOfBirth,
    };

    // Hash password if provided
    if (data.password) {
      customerData.passwordHash = await bcrypt.hash(data.password, 12);
    }

    return await prisma.customer.create({
      data: customerData,
    });
  }

  /**
   * Get customer by ID with optional addresses
   */
  static async getById(id: string, includeAddresses = false): Promise<CustomerWithAddresses | null> {
    return await prisma.customer.findUnique({
      where: { id },
      include: {
        addresses: includeAddresses,
      },
    });
  }

  /**
   * Get customer by email
   */
  static async getByEmail(email: string, includeAddresses = false): Promise<CustomerWithAddresses | null> {
    return await prisma.customer.findUnique({
      where: { email },
      include: {
        addresses: includeAddresses,
      },
    });
  }

  /**
   * Update customer
   */
  static async update(data: UpdateCustomerData): Promise<Customer> {
    const { id, password, ...updateData } = data;

    const customerData: any = updateData;

    // Hash new password if provided
    if (password) {
      customerData.passwordHash = await bcrypt.hash(password, 12);
    }

    return await prisma.customer.update({
      where: { id },
      data: customerData,
    });
  }

  /**
   * Verify customer password
   */
  static async verifyPassword(email: string, password: string): Promise<Customer | null> {
    const customer = await prisma.customer.findUnique({
      where: { email },
    });

    if (!customer || !customer.passwordHash) {
      return null;
    }

    const isValid = await bcrypt.compare(password, customer.passwordHash);
    return isValid ? customer : null;
  }

  /**
   * Verify customer email
   */
  static async verifyEmail(id: string): Promise<Customer> {
    return await prisma.customer.update({
      where: { id },
      data: { emailVerified: true },
    });
  }

  /**
   * Deactivate customer account
   */
  static async deactivate(id: string): Promise<Customer> {
    return await prisma.customer.update({
      where: { id },
      data: { isActive: false },
    });
  }

  /**
   * Reactivate customer account
   */
  static async reactivate(id: string): Promise<Customer> {
    return await prisma.customer.update({
      where: { id },
      data: { isActive: true },
    });
  }

  /**
   * Add address to customer
   */
  static async addAddress(data: CreateAddressData): Promise<CustomerAddress> {
    return await withTransaction(async (tx) => {
      // If this is set as default, unset other default addresses of the same type
      if (data.isDefault) {
        await tx.customerAddress.updateMany({
          where: {
            customerId: data.customerId,
            type: data.type || 'shipping',
          },
          data: {
            isDefault: false,
          },
        });
      }

      return await tx.customerAddress.create({
        data: {
          customerId: data.customerId,
          type: data.type || 'shipping',
          firstName: data.firstName,
          lastName: data.lastName,
          company: data.company,
          address1: data.address1,
          address2: data.address2,
          city: data.city,
          state: data.state,
          postalCode: data.postalCode,
          country: data.country || 'US',
          phone: data.phone,
          isDefault: data.isDefault || false,
        },
      });
    });
  }

  /**
   * Update customer address
   */
  static async updateAddress(addressId: string, data: Partial<CreateAddressData>): Promise<CustomerAddress> {
    return await withTransaction(async (tx) => {
      const address = await tx.customerAddress.findUnique({
        where: { id: addressId },
      });

      if (!address) {
        throw new Error('Address not found');
      }

      // If this is being set as default, unset other default addresses of the same type
      if (data.isDefault) {
        await tx.customerAddress.updateMany({
          where: {
            customerId: address.customerId,
            type: data.type || address.type,
            id: { not: addressId },
          },
          data: {
            isDefault: false,
          },
        });
      }

      return await tx.customerAddress.update({
        where: { id: addressId },
        data,
      });
    });
  }

  /**
   * Delete customer address
   */
  static async deleteAddress(addressId: string): Promise<void> {
    await prisma.customerAddress.delete({
      where: { id: addressId },
    });
  }

  /**
   * Get customer addresses
   */
  static async getAddresses(customerId: string, type?: 'shipping' | 'billing'): Promise<CustomerAddress[]> {
    const where: any = { customerId };
    if (type) {
      where.type = type;
    }

    return await prisma.customerAddress.findMany({
      where,
      orderBy: [
        { isDefault: 'desc' },
        { createdAt: 'desc' },
      ],
    });
  }

  /**
   * Get default address for customer
   */
  static async getDefaultAddress(customerId: string, type: 'shipping' | 'billing' = 'shipping'): Promise<CustomerAddress | null> {
    return await prisma.customerAddress.findFirst({
      where: {
        customerId,
        type,
        isDefault: true,
      },
    });
  }

  /**
   * Search customers
   */
  static async search(query: string, options: {
    page?: number;
    limit?: number;
    includeInactive?: boolean;
  } = {}): Promise<{ customers: Customer[]; total: number }> {
    const { page = 1, limit = 20, includeInactive = false } = options;

    const where: any = {
      OR: [
        { email: { contains: query, mode: 'insensitive' } },
        { firstName: { contains: query, mode: 'insensitive' } },
        { lastName: { contains: query, mode: 'insensitive' } },
      ],
    };

    if (!includeInactive) {
      where.isActive = true;
    }

    const [customers, total] = await Promise.all([
      prisma.customer.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.customer.count({ where }),
    ]);

    return { customers, total };
  }

  /**
   * Get all customers with pagination
   */
  static async getAll(options: {
    page?: number;
    limit?: number;
    includeInactive?: boolean;
    includeAddresses?: boolean;
  } = {}): Promise<{ customers: CustomerWithAddresses[]; total: number }> {
    const { page = 1, limit = 20, includeInactive = false, includeAddresses = false } = options;

    const where: any = {};
    if (!includeInactive) {
      where.isActive = true;
    }

    const [customers, total] = await Promise.all([
      prisma.customer.findMany({
        where,
        include: {
          addresses: includeAddresses,
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.customer.count({ where }),
    ]);

    return { customers, total };
  }

  /**
   * Check if email exists
   */
  static async emailExists(email: string, excludeId?: string): Promise<boolean> {
    const where: any = { email };
    if (excludeId) {
      where.id = { not: excludeId };
    }

    const customer = await prisma.customer.findFirst({ where });
    return !!customer;
  }

  /**
   * Change customer password
   */
  static async changePassword(data: ChangePasswordData): Promise<Customer> {
    const customer = await prisma.customer.findUnique({
      where: { id: data.customerId },
    });

    if (!customer || !customer.passwordHash) {
      throw new Error('Customer not found or no password set');
    }

    // Verify current password
    const isCurrentPasswordValid = await bcrypt.compare(data.currentPassword, customer.passwordHash);
    if (!isCurrentPasswordValid) {
      throw new Error('Current password is incorrect');
    }

    // Hash new password
    const newPasswordHash = await bcrypt.hash(data.newPassword, 12);

    return await prisma.customer.update({
      where: { id: data.customerId },
      data: { passwordHash: newPasswordHash },
    });
  }

  /**
   * Update profile picture
   */
  static async updateProfilePicture(customerId: string, profilePictureUrl: string): Promise<Customer> {
    return await prisma.customer.update({
      where: { id: customerId },
      data: { profilePicture: profilePictureUrl },
    });
  }

  /**
   * Remove profile picture
   */
  static async removeProfilePicture(customerId: string): Promise<Customer> {
    return await prisma.customer.update({
      where: { id: customerId },
      data: { profilePicture: null },
    });
  }
}