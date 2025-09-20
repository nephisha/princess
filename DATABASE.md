# Database Setup and Configuration

This document explains the database setup and configuration for the Modern E-commerce application.

## Overview

The application uses:
- **PostgreSQL** as the primary database
- **Redis** for caching and session storage
- **Prisma** as the ORM and database toolkit

## Quick Start

### Option 1: Using Docker (Recommended)

1. Run the setup script:
   ```bash
   ./scripts/setup-dev.sh
   ```

2. This will:
   - Start PostgreSQL and Redis containers
   - Set up the database schema
   - Seed initial data
   - Configure environment variables

### Option 2: Manual Setup

1. Install PostgreSQL and Redis locally
2. Create databases:
   ```sql
   CREATE DATABASE modern_ecommerce_dev;
   CREATE DATABASE modern_ecommerce_test;
   CREATE EXTENSION "uuid-ossp";
   ```
3. Update `.env.local` with your database URLs
4. Run migrations:
   ```bash
   npm run db:generate
   npm run db:push
   npm run db:seed
   ```

## Database Schema

### Core Tables

- **users**: Admin authentication
- **products**: Product catalog
- **inventory**: Stock management with size variants
- **orders**: Customer orders
- **order_items**: Order line items

### Key Features

- UUID primary keys for security
- Proper foreign key constraints
- Optimized indexes for performance
- JSON fields for flexible data (images, addresses)
- Audit timestamps (created_at, updated_at)

## Environment Configuration

### Development
```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/modern_ecommerce_dev
REDIS_URL=redis://localhost:6379
```

### Production
```env
DATABASE_URL=postgresql://user:password@host:5432/database
REDIS_URL=redis://user:password@host:6379
```

## Available Scripts

- `npm run db:generate` - Generate Prisma client
- `npm run db:push` - Push schema changes to database
- `npm run db:migrate` - Create and run migrations
- `npm run db:seed` - Seed database with initial data
- `npm run db:studio` - Open Prisma Studio GUI

## Data Migration

The seed script automatically migrates existing `data/inventory.json` to the database:

```bash
npm run db:seed
```

This preserves existing product data while adding proper database structure.

## Health Monitoring

Check database and Redis health:
```
GET /api/health
```

Response:
```json
{
  "status": "healthy",
  "checks": {
    "database": { "status": "ok" },
    "redis": { "status": "ok" }
  }
}
```

## Performance Considerations

### Indexes
- Primary keys (UUID)
- Unique constraints (email, order_number)
- Foreign key indexes
- Composite indexes for inventory lookups

### Connection Pooling
- Configured via `DATABASE_POOL_SIZE` environment variable
- Default: 10 connections (dev), 20 (production)

### Caching Strategy
- Product catalog cached in Redis
- Inventory levels cached with TTL
- Session data stored in Redis

## Backup and Recovery

### Development
```bash
# Backup
docker exec modern-ecommerce-db pg_dump -U postgres modern_ecommerce_dev > backup.sql

# Restore
docker exec -i modern-ecommerce-db psql -U postgres modern_ecommerce_dev < backup.sql
```

### Production
- Automated daily backups recommended
- Point-in-time recovery setup
- Cross-region backup replication

## Troubleshooting

### Common Issues

1. **Connection refused**
   - Check if PostgreSQL/Redis are running
   - Verify connection strings in `.env.local`

2. **Migration errors**
   - Reset database: `npm run db:migrate:reset`
   - Check schema conflicts

3. **Seed failures**
   - Ensure database is empty or use upsert logic
   - Check data format in `inventory.json`

### Logs
```bash
# Database logs
docker-compose logs postgres

# Redis logs
docker-compose logs redis

# Application logs
npm run dev
```

## Security

- Passwords hashed with bcrypt (12 rounds)
- SQL injection prevention via Prisma
- Environment variables for sensitive data
- Connection encryption in production
- Regular security updates

## Monitoring

- Database connection health checks
- Query performance monitoring
- Cache hit rate tracking
- Error rate monitoring
- Resource usage alerts