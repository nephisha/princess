import { z } from "zod"
import sanitizeHtmlLib from "sanitize-html"

// Create a DOMPurify-compatible interface using sanitize-html
const DOMPurify = {
  sanitize: (input: string, options?: any) => {
    if (!input || typeof input !== 'string') return ''

    // Convert DOMPurify options to sanitize-html options
    let sanitizeOptions: any = {}

    if (options?.ALLOWED_TAGS) {
      sanitizeOptions.allowedTags = options.ALLOWED_TAGS
    }

    if (options?.ALLOWED_ATTR) {
      sanitizeOptions.allowedAttributes = {}
      // Apply allowed attributes to all tags
      if (sanitizeOptions.allowedTags) {
        sanitizeOptions.allowedTags.forEach((tag: string) => {
          sanitizeOptions.allowedAttributes[tag] = options.ALLOWED_ATTR
        })
      }
    }

    // Default safe configuration
    if (!options) {
      sanitizeOptions = {
        allowedTags: ['b', 'i', 'em', 'strong', 'p', 'br'],
        allowedAttributes: {}
      }
    }

    return sanitizeHtmlLib(input, sanitizeOptions)
  }
}

// Common validation patterns
const emailSchema = z.string().email("Invalid email address").max(255)
const passwordSchema = z.string()
  .min(8, "Password must be at least 8 characters")
  .max(128, "Password must be less than 128 characters")
  .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
  .regex(/[a-z]/, "Password must contain at least one lowercase letter")
  .regex(/\d/, "Password must contain at least one number")
  .regex(/[!@#$%^&*(),.?":{}|<>]/, "Password must contain at least one special character")
const nameSchema = z.string().min(2, "Name must be at least 2 characters").max(100)
const phoneSchema = z.string().regex(/^\+?[\d\s\-\(\)]+$/, "Invalid phone number").optional()

// Sanitization helpers
export function sanitizeString(input: string): string {
  return DOMPurify.sanitize(input, { ALLOWED_TAGS: [] })
}

export function sanitizeHtml(input: string): string {
  return DOMPurify.sanitize(input, {
    ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'p', 'br'],
    ALLOWED_ATTR: []
  })
}

// Authentication schemas
export const loginSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
})

export const registerSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  firstName: nameSchema.transform(sanitizeString),
  lastName: nameSchema.transform(sanitizeString),
  phone: phoneSchema,
  acceptTerms: z.boolean().refine(val => val === true, "You must accept the terms of service"),
  acceptPrivacy: z.boolean().refine(val => val === true, "You must accept the privacy policy"),
  role: z.enum(["customer", "admin"]).default("customer"),
})

export const customerProfileSchema = z.object({
  firstName: nameSchema.transform(sanitizeString),
  lastName: nameSchema.transform(sanitizeString),
  phone: phoneSchema,
  dateOfBirth: z.union([z.string(), z.date()]).optional().transform((val): Date | undefined => {
    if (!val) return undefined;
    if (val instanceof Date) return val;
    return new Date(val);
  }),
})

export const updateProfileSchema = customerProfileSchema.partial()

export const changePasswordSchema = z.object({
  currentPassword: passwordSchema,
  newPassword: passwordSchema,
  confirmPassword: passwordSchema,
}).refine(data => data.newPassword === data.confirmPassword, {
  message: "New passwords don't match",
  path: ["confirmPassword"],
})

// Indian address validation schemas
export const indianAddressSchema = z.object({
  type: z.enum(["shipping", "billing"]).default("shipping"),
  firstName: nameSchema.transform(sanitizeString),
  lastName: nameSchema.transform(sanitizeString),
  company: z.string().max(100).transform(sanitizeString).optional(),
  address1: z.string().min(1, "Address line 1 is required").max(255).transform(sanitizeString),
  address2: z.string().max(255).transform(sanitizeString).optional(),
  city: z.string().min(1, "City is required").max(100).transform(sanitizeString),
  state: z.string().min(1, "State is required").max(100).transform(sanitizeString),
  postalCode: z.string()
    .min(6, "PIN code must be 6 digits")
    .max(6, "PIN code must be 6 digits")
    .regex(/^\d{6}$/, "PIN code must be 6 digits")
    .transform(sanitizeString),
  country: z.string().default("IN"),
  phone: phoneSchema,
  isDefault: z.boolean().default(false),
})

export const updateAddressSchema = indianAddressSchema.partial().extend({
  id: z.string().min(1, "Address ID is required"),
})

export const createAddressSchema = indianAddressSchema

// PIN code lookup schema for validation
export const pinCodeLookupSchema = z.object({
  pinCode: z.string()
    .min(6, "PIN code must be 6 digits")
    .max(6, "PIN code must be 6 digits")
    .regex(/^\d{6}$/, "PIN code must be 6 digits"),
})

export const forgotPasswordSchema = z.object({
  email: emailSchema,
})

export const resetPasswordSchema = z.object({
  token: z.string().min(1, "Reset token is required"),
  password: passwordSchema,
})

export const verifyEmailSchema = z.object({
  token: z.string().min(1, "Verification token is required"),
})

// Product schemas
export const productSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, "Product name is required").max(200).transform(sanitizeString),
  description: z.string().max(2000).transform(sanitizeHtml).optional(),
  price: z.number().min(0, "Price must be positive").max(999999),
  category: z.string().min(1, "Category is required").max(100).transform(sanitizeString),
  images: z.array(z.string().min(1, "Image path is required")).max(10),
  sizes: z.array(z.string().max(10)).max(20),
  colors: z.array(z.string().max(50)).max(20),
  featured: z.boolean().default(false),
  active: z.boolean().default(true),
  draft: z.boolean().default(false),
  stock: z.record(z.string(), z.number().min(0)).optional(),
})

export const updateProductSchema = productSchema.partial().extend({
  id: z.string().min(1, "Product ID is required"),
})

// Order schemas
export const orderItemSchema = z.object({
  productId: z.string().min(1, "Product ID is required"),
  quantity: z.number().int().min(1, "Quantity must be at least 1").max(100),
  size: z.string().max(10).optional(),
  color: z.string().max(50).optional(),
})

export const shippingAddressSchema = z.object({
  firstName: z.string().min(1, "First name is required").max(50).transform(sanitizeString),
  lastName: z.string().min(1, "Last name is required").max(50).transform(sanitizeString),
  address1: z.string().min(1, "Address is required").max(200).transform(sanitizeString),
  address2: z.string().max(200).transform(sanitizeString).optional(),
  city: z.string().min(1, "City is required").max(100).transform(sanitizeString),
  state: z.string().min(1, "State is required").max(100).transform(sanitizeString),
  zipCode: z.string().min(1, "ZIP code is required").max(20).transform(sanitizeString),
  country: z.string().min(1, "Country is required").max(100).transform(sanitizeString),
  phone: phoneSchema,
})

export const createOrderSchema = z.object({
  items: z.array(orderItemSchema).min(1, "At least one item is required").max(50),
  shippingAddress: shippingAddressSchema,
  customerEmail: emailSchema,
  customerName: nameSchema.transform(sanitizeString),
})

// Contact form schema
export const contactFormSchema = z.object({
  name: nameSchema.transform(sanitizeString),
  email: emailSchema,
  subject: z.string().min(1, "Subject is required").max(200).transform(sanitizeString),
  message: z.string().min(10, "Message must be at least 10 characters").max(2000).transform(sanitizeHtml),
})

// Newsletter subscription schema
export const newsletterSchema = z.object({
  email: emailSchema,
  name: nameSchema.transform(sanitizeString).optional(),
})

// Admin schemas
export const updateStockSchema = z.object({
  productId: z.string().min(1, "Product ID is required"),
  size: z.string().min(1, "Size is required").max(10),
  quantity: z.number().int().min(0, "Quantity cannot be negative").max(9999),
})

export const updateOrderStatusSchema = z.object({
  orderId: z.string().min(1, "Order ID is required"),
  status: z.enum(["pending", "paid", "processing", "shipped", "delivered", "cancelled"]),
  notes: z.string().max(500).transform(sanitizeString).optional(),
})

// Enhanced order schemas for API endpoints
export const createOrderApiSchema = z.object({
  customerEmail: emailSchema,
  customerName: nameSchema.transform(sanitizeString),
  customerPhone: phoneSchema,
  shippingAddress: z.object({
    firstName: z.string().min(1, "First name is required").max(100).transform(sanitizeString),
    lastName: z.string().min(1, "Last name is required").max(100).transform(sanitizeString),
    company: z.string().max(100).transform(sanitizeString).optional(),
    address1: z.string().min(1, "Address is required").max(255).transform(sanitizeString),
    address2: z.string().max(255).transform(sanitizeString).optional(),
    city: z.string().min(1, "City is required").max(100).transform(sanitizeString),
    state: z.string().min(1, "State is required").max(100).transform(sanitizeString),
    postalCode: z.string().min(1, "Postal code is required").max(20).transform(sanitizeString),
    country: z.string().min(1, "Country is required").max(2).transform(sanitizeString),
    phone: phoneSchema,
  }),
  billingAddress: z.object({
    firstName: z.string().min(1, "First name is required").max(100).transform(sanitizeString),
    lastName: z.string().min(1, "Last name is required").max(100).transform(sanitizeString),
    company: z.string().max(100).transform(sanitizeString).optional(),
    address1: z.string().min(1, "Address is required").max(255).transform(sanitizeString),
    address2: z.string().max(255).transform(sanitizeString).optional(),
    city: z.string().min(1, "City is required").max(100).transform(sanitizeString),
    state: z.string().min(1, "State is required").max(100).transform(sanitizeString),
    postalCode: z.string().min(1, "Postal code is required").max(20).transform(sanitizeString),
    country: z.string().min(1, "Country is required").max(2).transform(sanitizeString),
    phone: phoneSchema,
  }).optional(),
  items: z.array(z.object({
    productId: z.string().min(1, "Product ID is required"),
    quantity: z.number().int().min(1, "Quantity must be at least 1").max(100),
    size: z.string().max(10).optional(),
    color: z.string().max(50).optional(),
    unitPrice: z.number().min(0, "Unit price must be positive"),
  })).min(1, "At least one item is required").max(50),
  notes: z.string().max(1000).transform(sanitizeString).optional(),
})

export const updateOrderApiSchema = z.object({
  customerName: nameSchema.transform(sanitizeString).optional(),
  customerPhone: phoneSchema,
  shippingAddress: z.object({
    firstName: z.string().min(1, "First name is required").max(100).transform(sanitizeString),
    lastName: z.string().min(1, "Last name is required").max(100).transform(sanitizeString),
    company: z.string().max(100).transform(sanitizeString).optional(),
    address1: z.string().min(1, "Address is required").max(255).transform(sanitizeString),
    address2: z.string().max(255).transform(sanitizeString).optional(),
    city: z.string().min(1, "City is required").max(100).transform(sanitizeString),
    state: z.string().min(1, "State is required").max(100).transform(sanitizeString),
    postalCode: z.string().min(1, "Postal code is required").max(20).transform(sanitizeString),
    country: z.string().min(1, "Country is required").max(2).transform(sanitizeString),
    phone: phoneSchema,
  }).optional(),
  billingAddress: z.object({
    firstName: z.string().min(1, "First name is required").max(100).transform(sanitizeString),
    lastName: z.string().min(1, "Last name is required").max(100).transform(sanitizeString),
    company: z.string().max(100).transform(sanitizeString).optional(),
    address1: z.string().min(1, "Address is required").max(255).transform(sanitizeString),
    address2: z.string().max(255).transform(sanitizeString).optional(),
    city: z.string().min(1, "City is required").max(100).transform(sanitizeString),
    state: z.string().min(1, "State is required").max(100).transform(sanitizeString),
    postalCode: z.string().min(1, "Postal code is required").max(20).transform(sanitizeString),
    country: z.string().min(1, "Country is required").max(2).transform(sanitizeString),
    phone: phoneSchema,
  }).optional(),
  notes: z.string().max(1000).transform(sanitizeString).optional(),
  trackingNumber: z.string().max(100).transform(sanitizeString).optional(),
})

export const updateOrderStatusApiSchema = z.object({
  status: z.enum(["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"]),
  notes: z.string().max(500).transform(sanitizeString).optional(),
  changedBy: z.string().max(255).transform(sanitizeString).optional(),
})

export const orderFiltersSchema = z.object({
  status: z.enum(["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"]).optional(),
  paymentStatus: z.enum(["PENDING", "PROCESSING", "PAID", "FAILED", "REFUNDED", "PARTIALLY_REFUNDED"]).optional(),
  customerEmail: z.string().max(255).transform(sanitizeString).optional(),
  orderNumber: z.string().max(50).transform(sanitizeString).optional(),
  dateFrom: z.string().optional().transform(val => val ? new Date(val) : undefined),
  dateTo: z.string().optional().transform(val => val ? new Date(val) : undefined),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
})

// Search and filter schemas
export const productSearchSchema = z.object({
  q: z.string().max(200).transform(sanitizeString).optional(),
  category: z.string().max(100).transform(sanitizeString).optional(),
  minPrice: z.number().min(0).optional(),
  maxPrice: z.number().min(0).optional(),
  size: z.string().max(10).optional(),
  color: z.string().max(50).optional(),
  featured: z.boolean().optional(),
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(100).default(20),
  sortBy: z.enum(["name", "price", "created", "updated"]).default("created"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
})

// Validation helper functions
export function validateAndSanitize<T>(
  schema: z.ZodSchema<T>,
  data: unknown
): { success: true; data: T } | { success: false; errors: z.ZodError } {
  try {
    const validatedData = schema.parse(data)
    return { success: true, data: validatedData }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { success: false, errors: error }
    }
    throw error
  }
}

export function formatValidationErrors(errors: z.ZodError): Record<string, string> {
  const formatted: Record<string, string> = {}

  errors.errors.forEach((error) => {
    const path = error.path.join(".")
    formatted[path] = error.message
  })

  return formatted
}

// XSS prevention helpers
export function preventXSS(obj: any): any {
  if (typeof obj === "string") {
    return sanitizeString(obj)
  }

  if (Array.isArray(obj)) {
    return obj.map(preventXSS)
  }

  if (obj && typeof obj === "object") {
    const sanitized: any = {}
    for (const [key, value] of Object.entries(obj)) {
      sanitized[key] = preventXSS(value)
    }
    return sanitized
  }

  return obj
}

// SQL injection prevention (for raw queries - Prisma handles this automatically)
export function escapeSqlString(str: string): string {
  return str.replace(/'/g, "''").replace(/\\/g, "\\\\")
}

// Wishlist schemas
export const createWishlistSchema = z.object({
  name: z.string().min(1, "Wishlist name is required").max(100).transform(sanitizeString),
  isDefault: z.boolean().default(false),
  isPublic: z.boolean().default(false),
})

export const updateWishlistSchema = z.object({
  name: z.string().min(1, "Wishlist name is required").max(100).transform(sanitizeString).optional(),
  isDefault: z.boolean().optional(),
  isPublic: z.boolean().optional(),
})

export const addToWishlistSchema = z.object({
  productId: z.string().min(1, "Product ID is required"),
  size: z.string().max(10).optional(),
  color: z.string().max(50).optional(),
})

export const removeFromWishlistSchema = z.object({
  productId: z.string().min(1, "Product ID is required"),
  size: z.string().max(10).optional(),
  color: z.string().max(50).optional(),
})

export const moveWishlistItemSchema = z.object({
  fromWishlistId: z.string().min(1, "Source wishlist ID is required"),
  toWishlistId: z.string().min(1, "Destination wishlist ID is required"),
  productId: z.string().min(1, "Product ID is required"),
  size: z.string().max(10).optional(),
  color: z.string().max(50).optional(),
})

export const wishlistQuerySchema = z.object({
  includeItems: z.boolean().default(true),
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(100).default(20),
})

// File upload validation
export const fileUploadSchema = z.object({
  filename: z.string().min(1, "Filename is required").max(255),
  mimetype: z.string().regex(/^image\/(jpeg|jpg|png|webp)$/, "Only JPEG, PNG, and WebP images are allowed"),
  size: z.number().max(5 * 1024 * 1024, "File size must be less than 5MB"),
})

export function validateFileUpload(file: {
  filename: string
  mimetype: string
  size: number
}): { success: true; data: typeof file } | { success: false; errors: z.ZodError } {
  return validateAndSanitize(fileUploadSchema, file)
}