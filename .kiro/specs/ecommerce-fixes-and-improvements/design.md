# Design Document

## Overview

This design addresses critical functionality gaps and UX improvements for the Kids Dress Store e-commerce application, with a focus on Indian market integration using Razorpay payment gateway. The solution provides a unified, database-driven product experience, complete shopping cart functionality, individual product pages, functional search, mobile optimization, and secure Indian payment processing.

## Architecture

### High-Level Architecture

```mermaid
graph TB
    subgraph "Frontend Layer"
        A[Next.js App Router]
        B[Product Pages]
        C[Cart System]
        D[Search & Filters]
        E[Payment UI]
    end
    
    subgraph "API Layer"
        F[Product APIs]
        G[Cart APIs]
        H[Search APIs]
        I[Payment APIs]
        J[User APIs]
    end
    
    subgraph "External Services"
        K[Razorpay Gateway]
        L[Image CDN]
        M[Email Service]
    end
    
    subgraph "Database Layer"
        N[PostgreSQL]
        O[Product Data]
        P[User Data]
        Q[Order Data]
        R[Payment Data]
    end
    
    A --> F
    A --> G
    A --> H
    A --> I
    A --> J
    
    F --> N
    G --> N
    H --> N
    I --> K
    I --> N
    J --> N
    
    E --> K
    A --> L
    I --> M
```

### Data Flow Architecture

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant A as API
    participant D as Database
    participant R as Razorpay
    
    U->>F: Browse Products
    F->>A: GET /api/products
    A->>D: Query Products + Inventory
    D-->>A: Product Data
    A-->>F: Formatted Products
    F-->>U: Display Products
    
    U->>F: Add to Cart
    F->>A: POST /api/cart
    A->>D: Update Cart
    D-->>A: Cart Updated
    A-->>F: Cart Response
    F-->>U: Cart Updated
    
    U->>F: Checkout
    F->>A: POST /api/checkout
    A->>R: Create Payment Order
    R-->>A: Payment Order ID
    A-->>F: Payment Details
    F->>R: Process Payment (UPI/Card)
    R-->>F: Payment Success
    F->>A: Confirm Payment
    A->>D: Create Order
    D-->>A: Order Created
    A-->>F: Order Confirmation
    F-->>U: Success Page
```

## Components and Interfaces

### 1. Product Management System

#### Product Data Integration
```typescript
// Enhanced Product Interface
interface Product {
  id: string
  name: string
  description: string
  price: number
  originalPrice?: number
  currency: 'INR' | 'USD'
  images: ProductImage[]
  category: string
  sizes: string[]
  colors: string[]
  inventory: InventoryItem[]
  featured: boolean
  active: boolean
  seo: SEOData
  specifications: ProductSpecs
}

interface ProductImage {
  id: string
  url: string
  alt: string
  order: number
  isMain: boolean
}

interface InventoryItem {
  size: string
  color?: string
  quantity: number
  reserved: number
  available: number
}
```

#### Product Service Enhancement
- Unified data source from database
- Real-time inventory tracking
- Image optimization and CDN integration
- SEO-friendly URLs and metadata

### 2. Shopping Cart System

#### Cart State Management
```typescript
interface CartItem {
  id: string
  productId: string
  name: string
  price: number
  currency: string
  images: string[]
  size: string
  color?: string
  quantity: number
  maxQuantity: number
  subtotal: number
}

interface CartState {
  items: CartItem[]
  subtotal: number
  tax: number
  shipping: number
  total: number
  currency: string
  isLoading: boolean
  errors: CartError[]
}
```

#### Cart Functionality
- Size/color validation before adding items
- Real-time inventory checking
- Persistent cart across sessions
- Mobile-optimized cart drawer
- Quantity limits based on inventory

### 3. Product Detail Pages

#### Page Structure
```typescript
interface ProductPageProps {
  product: Product
  relatedProducts: Product[]
  reviews: Review[]
  inventory: InventoryItem[]
}

interface ProductPageState {
  selectedSize: string
  selectedColor: string
  selectedImage: number
  quantity: number
  isAddingToCart: boolean
  isAddingToWishlist: boolean
}
```

#### Features
- Image gallery with zoom functionality
- Size and color selection with availability
- Product specifications and care instructions
- Related products recommendations
- Customer reviews and ratings
- Social sharing capabilities

### 4. Search and Navigation System

#### Search Implementation
```typescript
interface SearchState {
  query: string
  filters: SearchFilters
  results: Product[]
  facets: SearchFacets
  pagination: PaginationData
  isLoading: boolean
}

interface SearchFilters {
  category?: string
  priceRange?: [number, number]
  sizes?: string[]
  colors?: string[]
  inStock?: boolean
  featured?: boolean
}
```

#### Search Features
- Full-text search across product data
- Faceted search with filters
- Auto-complete suggestions
- Search result highlighting
- Filter persistence in URL
- Mobile-friendly filter interface

### 5. Razorpay Payment Integration

#### Payment Flow Architecture
```typescript
interface PaymentOrder {
  id: string
  amount: number
  currency: 'INR'
  receipt: string
  notes: Record<string, string>
}

interface PaymentOptions {
  key: string
  amount: number
  currency: 'INR'
  name: string
  description: string
  order_id: string
  handler: (response: PaymentResponse) => void
  prefill: CustomerData
  theme: PaymentTheme
  method: PaymentMethods
}

interface PaymentMethods {
  upi: boolean
  card: boolean
  netbanking: boolean
  wallet: boolean
}
```

#### Payment Components
- Razorpay Checkout integration
- UPI QR code generation
- Payment method selection
- Indian address format support
- GST calculation and display
- Payment confirmation handling

### 6. User Authentication System

#### Authentication Flow
```typescript
interface AuthState {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
}

interface User {
  id: string
  email: string
  name: string
  phone?: string
  addresses: Address[]
  preferences: UserPreferences
  role: 'customer' | 'admin'
}

interface Address {
  id: string
  type: 'home' | 'work' | 'other'
  name: string
  line1: string
  line2?: string
  city: string
  state: string
  pincode: string
  country: 'IN'
  isDefault: boolean
}
```

#### Authentication Features
- Email/password registration and login
- Google OAuth integration
- Email verification system
- Password reset functionality
- Profile management
- Address book management

## Data Models

### Database Schema Updates

#### Products Table Enhancement
```sql
-- Add currency and localization fields
ALTER TABLE products 
ADD COLUMN currency VARCHAR(3) DEFAULT 'INR',
ADD COLUMN original_price DECIMAL(10,2),
ADD COLUMN seo_title VARCHAR(255),
ADD COLUMN seo_description TEXT,
ADD COLUMN specifications JSONB;

-- Create product images table
CREATE TABLE product_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  alt_text VARCHAR(255),
  display_order INTEGER DEFAULT 0,
  is_main BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW()
);
```

#### Cart System Tables
```sql
-- Create cart table for persistent carts
CREATE TABLE carts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
  session_id VARCHAR(255),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create cart items table
CREATE TABLE cart_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cart_id UUID REFERENCES carts(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  size VARCHAR(10),
  color VARCHAR(50),
  quantity INTEGER NOT NULL DEFAULT 1,
  price DECIMAL(10,2) NOT NULL,
  added_at TIMESTAMP DEFAULT NOW()
);
```

#### Payment System Tables
```sql
-- Create payment orders table
CREATE TABLE payment_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  razorpay_order_id VARCHAR(255) UNIQUE NOT NULL,
  customer_id UUID REFERENCES customers(id),
  amount DECIMAL(10,2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'INR',
  status VARCHAR(50) DEFAULT 'created',
  receipt VARCHAR(255),
  notes JSONB,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Create payments table
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_order_id UUID REFERENCES payment_orders(id),
  razorpay_payment_id VARCHAR(255) UNIQUE,
  method VARCHAR(50),
  status VARCHAR(50),
  amount DECIMAL(10,2),
  fee DECIMAL(10,2),
  tax DECIMAL(10,2),
  created_at TIMESTAMP DEFAULT NOW()
);
```

## Error Handling

### Error Categories and Handling

#### 1. Product Data Errors
- **Missing Products**: Show fallback content with retry option
- **Image Load Failures**: Display placeholder images
- **Inventory Sync Issues**: Show "checking availability" state

#### 2. Cart Errors
- **Inventory Insufficient**: Clear messaging with alternatives
- **Size/Color Required**: Prevent action with clear guidance
- **Network Failures**: Offline-capable cart with sync on reconnect

#### 3. Payment Errors
- **Payment Failures**: Retry options with different methods
- **Network Issues**: Offline detection with retry mechanisms
- **Validation Errors**: Clear field-level error messages

#### 4. Search Errors
- **No Results**: Suggest alternatives and popular products
- **API Failures**: Cached results with retry options
- **Filter Conflicts**: Auto-resolve or clear conflicting filters

### Error Boundary Implementation
```typescript
interface ErrorBoundaryState {
  hasError: boolean
  error: Error | null
  errorInfo: ErrorInfo | null
}

class ProductErrorBoundary extends Component<Props, ErrorBoundaryState> {
  // Catch product-related errors and show fallback UI
  // Log errors for monitoring
  // Provide retry mechanisms
}
```

## Testing Strategy

### Unit Testing
- Product data transformation functions
- Cart calculation logic
- Payment validation functions
- Search and filter utilities

### Integration Testing
- API endpoint functionality
- Database operations
- Payment gateway integration
- Authentication flows

### End-to-End Testing
- Complete shopping flows
- Payment processing
- User registration and login
- Mobile responsive behavior

### Performance Testing
- Page load times
- Image optimization effectiveness
- Search response times
- Payment processing speed

## Security Considerations

### Payment Security
- PCI DSS compliance through Razorpay
- Secure webhook handling
- Payment data encryption
- Fraud detection integration

### Data Protection
- User data encryption
- Secure session management
- GDPR compliance for user data
- Secure API authentication

### Input Validation
- Server-side validation for all inputs
- SQL injection prevention
- XSS protection
- CSRF token implementation

## Performance Optimization

### Frontend Optimization
- Image lazy loading and optimization
- Code splitting by routes
- Component-level caching
- Service worker for offline capability

### Backend Optimization
- Database query optimization
- API response caching
- CDN integration for static assets
- Connection pooling

### Mobile Optimization
- Touch-friendly interface design
- Optimized bundle sizes
- Progressive loading
- Offline-first cart functionality

## Deployment and Monitoring

### Deployment Strategy
- Staged rollout of new features
- Feature flags for gradual enablement
- Database migration scripts
- Environment-specific configurations

### Monitoring and Analytics
- Payment success/failure tracking
- User journey analytics
- Performance monitoring
- Error tracking and alerting

This design provides a comprehensive foundation for implementing all the required functionality while ensuring scalability, security, and optimal user experience for the Indian market.