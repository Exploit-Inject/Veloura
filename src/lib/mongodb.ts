import { MongoClient, type Db, type MongoClientOptions } from "mongodb";

const options: MongoClientOptions = {
  maxPoolSize: 10,
  serverSelectionTimeoutMS: 5000,
};

interface GlobalMongoCache {
  client?: MongoClient;
  clientPromise?: Promise<MongoClient>;
}

const globalForMongo = globalThis as typeof globalThis & {
  __velouraMongo?: GlobalMongoCache;
};

const cache: GlobalMongoCache = globalForMongo.__velouraMongo ?? {};

if (process.env.NODE_ENV === "development") {
  globalForMongo.__velouraMongo = cache;
}

function getRequiredUri(): string {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error(
      "Missing MONGODB_URI environment variable. Please configure it in your .env file."
    );
  }
  return uri;
}

/**
 * Returns the shared MongoClient instance (cached in development to survive HMR).
 * Validates MONGODB_URI lazily so Next.js build-time module evaluation does not crash.
 */
export function getMongoClientInstance(): MongoClient {
  if (!cache.client) {
    cache.client = new MongoClient(getRequiredUri(), options);
  }
  return cache.client;
}

/**
 * Connects (if not already connected) and returns the cached MongoClient.
 * Resets the cached promise on connection failure so subsequent requests can retry.
 */
export async function getMongoClient(): Promise<MongoClient> {
  const client = getMongoClientInstance();

  if (!cache.clientPromise) {
    cache.clientPromise = client.connect().catch((error: unknown) => {
      cache.clientPromise = undefined;
      const message =
        error instanceof Error ? error.message : "Unknown MongoDB connection error";
      throw new Error(`Failed to connect to MongoDB: ${message}`);
    });
  }

  return cache.clientPromise;
}

/**
 * Returns the configured MongoDB database instance synchronously for adapters
 * that initialize at module load time (e.g., Better Auth).
 */
export function getDatabaseInstance(): Db {
  const client = getMongoClientInstance();
  const dbName = process.env.MONGODB_DB_NAME;
  return dbName ? client.db(dbName) : client.db();
}

/**
 * Connects to MongoDB and returns the configured database instance.
 */
export async function getDatabase(): Promise<Db> {
  const client = await getMongoClient();
  const dbName = process.env.MONGODB_DB_NAME;
  return dbName ? client.db(dbName) : client.db();
}
