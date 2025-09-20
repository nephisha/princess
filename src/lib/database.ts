import { PrismaClient } from '@prisma/client';

declare global {
  var prisma: PrismaClient | undefined;
}

// Prevent multiple instances of Prisma Client in development
const prisma = globalThis.prisma || new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  datasources: {
    db: {
      url: process.env.DATABASE_URL,
    },
  },
});

if (process.env.NODE_ENV === 'development') {
  globalThis.prisma = prisma;
}

export { prisma };

// Database transaction helper
export async function withTransaction<T>(
  callback: (tx: any) => Promise<T>
): Promise<T> {
  return await prisma.$transaction(async (tx) => {
    try {
      return await callback(tx);
    } catch (error) {
      console.error('Database transaction failed:', error);
      throw error;
    }
  });
}

// Database health check
export async function checkDatabaseHealth(): Promise<{ status: string; message?: string }> {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return { status: 'ok' };
  } catch (error) {
    console.error('Database health check failed:', error);
    return { 
      status: 'error', 
      message: error instanceof Error ? error.message : 'Unknown database error' 
    };
  }
}

// Graceful shutdown
export async function disconnectDatabase(): Promise<void> {
  await prisma.$disconnect();
}