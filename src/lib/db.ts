import { PrismaClient } from '@prisma/client';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import path from 'path';

let prisma: PrismaClient;

// Ensure database file path is fully resolved to root project folder
const dbFile = path.join(process.cwd(), 'dev.db');

if (process.env.NODE_ENV === 'production') {
  const adapter = new PrismaBetterSqlite3({ url: `file:${dbFile}` });
  prisma = new PrismaClient({ adapter });
} else {
  // In development, attach the client to global to prevent hot-reload connection leaks
  const globalWithPrisma = global as typeof globalThis & {
    prisma?: PrismaClient;
  };
  if (!globalWithPrisma.prisma) {
    const adapter = new PrismaBetterSqlite3({ url: `file:${dbFile}` });
    globalWithPrisma.prisma = new PrismaClient({ adapter });
  }
  prisma = globalWithPrisma.prisma;
}

export { prisma };
export default prisma;
