interface RateLimitEntry {
  timestamps: number[];
}

const rateLimitMap = new Map<string, RateLimitEntry>();

// Purge memory occasionally to prevent memory leaks in long-running processes
if (typeof global !== 'undefined') {
  const globalWithInterval = global as typeof globalThis & {
    rateLimitCleanupInterval?: NodeJS.Timeout;
  };
  
  if (!globalWithInterval.rateLimitCleanupInterval) {
    globalWithInterval.rateLimitCleanupInterval = setInterval(() => {
      const now = Date.now();
      for (const [ip, entry] of rateLimitMap.entries()) {
        // Remove entries with no activity in the last 15 minutes
        const activeTimestamps = entry.timestamps.filter((t) => now - t < 15 * 60 * 1000);
        if (activeTimestamps.length === 0) {
          rateLimitMap.delete(ip);
        } else {
          entry.timestamps = activeTimestamps;
        }
      }
    }, 5 * 60 * 1000); // clean every 5 minutes
  }
}

/**
 * Basic in-memory IP Rate Limiter using Sliding Window Log
 * @param ip Client IP Address to rate limit
 * @param limit Max allowed requests within the window
 * @param windowMs Time window in milliseconds (e.g. 60000 for 1 minute)
 * @returns Object indicating if request is allowed, along with limit info
 */
export async function rateLimit(
  ip: string,
  limit: number,
  windowMs: number
): Promise<{ success: boolean; count: number; limit: number }> {
  const now = Date.now();
  const safeIp = ip || 'unknown-client';
  
  let entry = rateLimitMap.get(safeIp);
  if (!entry) {
    entry = { timestamps: [] };
    rateLimitMap.set(safeIp, entry);
  }
  
  // Filter out timestamps older than current sliding window
  entry.timestamps = entry.timestamps.filter((timestamp) => now - timestamp < windowMs);
  
  if (entry.timestamps.length >= limit) {
    return {
      success: false,
      count: entry.timestamps.length,
      limit,
    };
  }
  
  // Register the new request timestamp
  entry.timestamps.push(now);
  return {
    success: true,
    count: entry.timestamps.length,
    limit,
  };
}
