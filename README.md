# Kids Dress Store - E-commerce Platform

A modern, full-featured e-commerce platform built with Next.js 14, TypeScript, and PostgreSQL. Designed specifically for children's clothing with a beautiful, responsive interface.

## 🚀 Features

### Customer Features
- **Product Browsing**: Browse products by category with advanced filtering
- **Search**: Powerful search functionality with real-time results
- **Product Details**: Detailed product pages with image galleries and variant selection
- **Shopping Cart**: Full cart management with size/color selection
- **Wishlist**: Advanced wishlist management with multiple lists, sharing, and price drop notifications
- **User Accounts**: Registration, login, profile management, and order history
- **Checkout**: Secure checkout process with address management
- **Payment**: Integrated Razorpay payment gateway
- **Order Tracking**: Real-time order status updates
- **Mobile Responsive**: Optimized for all device sizes

### Admin Features
- **Product Management**: Add, edit, and manage products with inventory tracking
- **Order Management**: View and manage customer orders
- **Inventory Control**: Real-time inventory management with low stock alerts
- **Image Upload**: Bulk image upload and management
- **Dashboard**: Comprehensive admin dashboard with analytics
- **User Management**: Customer account management

### Technical Features
- **Performance**: Optimized for speed with Next.js 14 App Router
- **SEO**: Built-in SEO optimization with meta tags and structured data
- **Security**: Comprehensive security measures with rate limiting and input validation
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: NextAuth.js with secure session management
- **Type Safety**: Full TypeScript implementation
- **Testing**: Comprehensive test suite
- **Monitoring**: Built-in health checks and error handling

## 🛠️ Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, Prisma ORM
- **Database**: PostgreSQL
- **Authentication**: NextAuth.js
- **Payment**: Razorpay
- **State Management**: Zustand
- **UI Components**: Headless UI, Radix UI
- **Icons**: Lucide React
- **Validation**: Zod
- **Email**: Nodemailer
- **File Upload**: Native Next.js handling

## 📦 Installation

### Prerequisites
- Node.js 22+ and npm 10+
- PostgreSQL database
- Razorpay account (for payments)

### Development Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd kids-dress-store
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```
   
   Fill in your environment variables:
   ```bash
   DATABASE_URL="postgresql://user:password@localhost:5432/kids_store"
   NEXTAUTH_URL="http://localhost:3000"
   NEXTAUTH_SECRET="your-secret-key"
   RAZORPAY_KEY_ID="your-razorpay-key"
   RAZORPAY_KEY_SECRET="your-razorpay-secret"
   ```

4. **Set up the database**
   ```bash
   npm run db:push
   npm run db:seed
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Access the application**
   - Frontend: http://localhost:3000
   - Admin Panel: http://localhost:3000/admin

## 🚀 Production Deployment

### Build for Production

1. **Create production environment file**
   ```bash
   cp .env.production.example .env.production
   ```

2. **Build the application**
   ```bash
   npm run build:prod
   ```

3. **Start production server**
   ```bash
   npm run start:prod
   ```

### Deployment Checklist

See [PRODUCTION_CHECKLIST.md](./PRODUCTION_CHECKLIST.md) for a comprehensive deployment guide.

## 📁 Project Structure

```
├── src/
│   ├── app/                    # Next.js 14 App Router
│   │   ├── (auth)/            # Authentication pages
│   │   ├── account/           # User account pages
│   │   ├── admin/             # Admin panel
│   │   ├── api/               # API routes
│   │   ├── products/          # Product pages
│   │   └── ...
│   ├── components/            # Reusable components
│   ├── hooks/                 # Custom React hooks
│   ├── lib/                   # Utility libraries
│   │   ├── services/          # Business logic services
│   │   └── ...
│   └── types/                 # TypeScript type definitions
├── prisma/                    # Database schema and migrations
├── public/                    # Static assets
└── ...
```

## 🔧 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run db:push` - Push database schema
- `npm run db:migrate` - Run database migrations
- `npm run db:seed` - Seed database with sample data
- `npm run db:studio` - Open Prisma Studio

## 🔐 Environment Variables

### Required Variables

```bash
# Database
DATABASE_URL="postgresql://user:password@host:port/database"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key"

# Razorpay
RAZORPAY_KEY_ID="your-razorpay-key"
RAZORPAY_KEY_SECRET="your-razorpay-secret"
```

### Optional Variables

```bash
# Email
EMAIL_SERVER_HOST="smtp.gmail.com"
EMAIL_SERVER_PORT=587
EMAIL_SERVER_USER="your-email@gmail.com"
EMAIL_SERVER_PASSWORD="your-app-password"
EMAIL_FROM="noreply@yourdomain.com"

# File Upload
UPLOAD_MAX_SIZE=10485760
ALLOWED_FILE_TYPES="image/jpeg,image/png,image/webp"

# Rate Limiting
RATE_LIMIT_ENABLED=true
RATE_LIMIT_REQUESTS_PER_MINUTE=60
```

## 🧪 Testing

Run the test suite:
```bash
npm run test:services
```

## 📊 Database Schema

The application uses PostgreSQL with the following main entities:
- **Products**: Product catalog with variants and inventory
- **Customers**: User accounts and profiles
- **Orders**: Order management and tracking
- **Wishlists**: Customer wishlists with sharing capabilities
- **Inventory**: Stock management and tracking

## 🔒 Security Features

- Input validation and sanitization
- SQL injection prevention with Prisma
- XSS protection
- CSRF protection
- Rate limiting
- Secure session management
- Password hashing with bcrypt
- Environment variable protection

## 🎨 UI/UX Features

- Responsive design for all devices
- Modern, clean interface
- Smooth animations and transitions
- Accessibility compliance
- Dark/light mode support (configurable)
- Progressive Web App capabilities

## 📈 Performance Optimizations

- Next.js Image optimization
- Code splitting and lazy loading
- Database query optimization
- Caching strategies
- Bundle size optimization
- SEO optimization

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Check the documentation
- Review the troubleshooting guide
- Create an issue on GitHub

## 🚀 Roadmap

- [ ] Multi-language support
- [ ] Advanced analytics dashboard
- [ ] Social media integration
- [ ] Advanced recommendation engine
- [ ] Mobile app development
- [ ] Multi-vendor marketplace features

---

Built with ❤️ for modern e-commerce needs.