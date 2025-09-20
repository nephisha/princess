// Environment configuration utility
export const config = {
  // Environment
  env: process.env.NODE_ENV || 'development',
  isDevelopment: process.env.NODE_ENV === 'development',
  isProduction: process.env.NODE_ENV === 'production',
  isStaging: process.env.NODE_ENV === 'staging' as any,

  // NextAuth
  nextAuth: {
    url: process.env.NEXTAUTH_URL || 'http://localhost:3000',
    secret: process.env.NEXTAUTH_SECRET || 'fallback-secret-for-development',
  },

  // Database
  database: {
    url: process.env.DATABASE_URL || '',
    poolSize: parseInt(process.env.DATABASE_POOL_SIZE || '10'),
    timeout: parseInt(process.env.DATABASE_TIMEOUT || '30000'),
  },

  // Redis
  redis: {
    url: process.env.REDIS_URL || 'redis://localhost:6379',
    password: process.env.REDIS_PASSWORD || undefined,
    db: parseInt(process.env.REDIS_DB || '0'),
  },

  // OAuth
  oauth: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID || '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    },
  },

  // Email
  email: {
    sendgridApiKey: process.env.SENDGRID_API_KEY || '',
    fromEmail: process.env.FROM_EMAIL || 'noreply@example.com',
  },

  // Payment
  stripe: {
    publishableKey: process.env.STRIPE_PUBLISHABLE_KEY || '',
    secretKey: process.env.STRIPE_SECRET_KEY || '',
    webhookSecret: process.env.STRIPE_WEBHOOK_SECRET || '',
  },

  // File Storage
  aws: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
    region: process.env.AWS_REGION || 'us-east-1',
    s3BucketName: process.env.S3_BUCKET_NAME || '',
  },

  // Monitoring
  sentry: {
    dsn: process.env.SENTRY_DSN || '',
    org: process.env.SENTRY_ORG || '',
    project: process.env.SENTRY_PROJECT || '',
  },
} as const;

// Validate required environment variables
export function validateConfig(): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  // Required for all environments
  if (!config.nextAuth.secret || config.nextAuth.secret === 'fallback-secret-for-development') {
    if (config.isProduction) {
      errors.push('NEXTAUTH_SECRET is required in production');
    }
  }

  if (!config.database.url) {
    errors.push('DATABASE_URL is required');
  }

  // Production-specific validations
  if (config.isProduction) {
    if (!config.nextAuth.url.startsWith('https://')) {
      errors.push('NEXTAUTH_URL must use HTTPS in production');
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

// Get environment-specific database name
export function getDatabaseName(): string {
  const baseUrl = config.database.url;
  if (!baseUrl) return '';
  
  try {
    const url = new URL(baseUrl);
    return url.pathname.slice(1); // Remove leading slash
  } catch {
    return '';
  }
}