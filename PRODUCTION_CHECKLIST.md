# Production Deployment Checklist

## Pre-Deployment

### Environment Setup
- [ ] Set up production database (PostgreSQL)
- [ ] Configure production environment variables in `.env.production`
- [ ] Set up domain and SSL certificate
- [ ] Configure CDN for static assets (optional)

### Security
- [ ] Generate strong `NEXTAUTH_SECRET`
- [ ] Set up proper CORS origins
- [ ] Configure rate limiting
- [ ] Review and secure API endpoints
- [ ] Set up proper database user permissions

### Database
- [ ] Run database migrations: `npm run db:migrate:deploy`
- [ ] Seed initial data if needed: `npm run db:seed`
- [ ] Set up database backups
- [ ] Configure connection pooling

### Payment Integration
- [ ] Set up Razorpay production keys
- [ ] Test payment flow in production environment
- [ ] Configure webhooks for payment status updates

### Email Configuration
- [ ] Set up production SMTP server
- [ ] Configure email templates
- [ ] Test email delivery

## Deployment

### Build and Deploy
- [ ] Run production build: `npm run build:prod`
- [ ] Test build locally: `npm run start:prod`
- [ ] Deploy to production server
- [ ] Verify all environment variables are set

### Post-Deployment Testing
- [ ] Test user registration and login
- [ ] Test product browsing and search
- [ ] Test cart functionality
- [ ] Test checkout process
- [ ] Test payment integration
- [ ] Test admin panel functionality
- [ ] Test wishlist functionality
- [ ] Test email notifications
- [ ] Test mobile responsiveness

### Monitoring and Analytics
- [ ] Set up error monitoring (e.g., Sentry)
- [ ] Configure logging
- [ ] Set up performance monitoring
- [ ] Configure analytics (Google Analytics, etc.)
- [ ] Set up uptime monitoring

## Performance Optimization

### Images
- [ ] Optimize product images
- [ ] Set up image CDN
- [ ] Configure Next.js Image optimization

### Caching
- [ ] Configure Redis for session storage (optional)
- [ ] Set up database query caching
- [ ] Configure CDN caching rules

### SEO
- [ ] Configure sitemap generation
- [ ] Set up robots.txt
- [ ] Verify meta tags and Open Graph data
- [ ] Test structured data

## Security Hardening

### Headers
- [ ] Configure security headers
- [ ] Set up Content Security Policy
- [ ] Configure HTTPS redirects

### Database
- [ ] Review database permissions
- [ ] Set up database connection encryption
- [ ] Configure backup encryption

### API Security
- [ ] Review rate limiting settings
- [ ] Audit API endpoints for security
- [ ] Set up API monitoring

## Backup and Recovery

### Database Backups
- [ ] Set up automated database backups
- [ ] Test backup restoration process
- [ ] Configure backup retention policy

### File Backups
- [ ] Back up uploaded images and files
- [ ] Set up automated file backups

### Disaster Recovery
- [ ] Document recovery procedures
- [ ] Test disaster recovery plan

## Go-Live

### Final Checks
- [ ] Verify all functionality works in production
- [ ] Check all external integrations
- [ ] Verify email delivery
- [ ] Test payment processing
- [ ] Check mobile compatibility

### Launch
- [ ] Update DNS records
- [ ] Monitor for errors after launch
- [ ] Verify analytics tracking
- [ ] Check performance metrics

## Post-Launch

### Monitoring
- [ ] Monitor error rates
- [ ] Check performance metrics
- [ ] Monitor payment success rates
- [ ] Review user feedback

### Maintenance
- [ ] Set up regular security updates
- [ ] Schedule database maintenance
- [ ] Plan for scaling if needed

## Environment Variables Required

```bash
# Database
DATABASE_URL="postgresql://user:password@host:port/database"

# NextAuth
NEXTAUTH_URL="https://yourdomain.com"
NEXTAUTH_SECRET="your-super-secret-key"

# Razorpay
RAZORPAY_KEY_ID="your-razorpay-key"
RAZORPAY_KEY_SECRET="your-razorpay-secret"

# Email
EMAIL_SERVER_HOST="smtp.yourdomain.com"
EMAIL_SERVER_PORT=587
EMAIL_SERVER_USER="noreply@yourdomain.com"
EMAIL_SERVER_PASSWORD="your-email-password"
EMAIL_FROM="noreply@yourdomain.com"
```

## Performance Targets

- [ ] Page load time < 3 seconds
- [ ] First Contentful Paint < 1.5 seconds
- [ ] Largest Contentful Paint < 2.5 seconds
- [ ] Cumulative Layout Shift < 0.1
- [ ] First Input Delay < 100ms

## Support and Documentation

- [ ] Create user documentation
- [ ] Document admin procedures
- [ ] Set up customer support system
- [ ] Create troubleshooting guides