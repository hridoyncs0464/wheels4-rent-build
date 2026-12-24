import { MongoClient, type Db } from "mongodb";

const globalForMongo = globalThis as unknown as {
  __mongoClientPromise?: Promise<MongoClient>;
};

export const MONGODB_DB_NAME =
  process.env.MONGODB_DB?.trim() || "wheels4-rent-build-db";

export function isMongoConfigured(): boolean {
  const uri = process.env.MONGODB_URI?.trim();
  return Boolean(
    uri &&
      !uri.includes("<username>") &&
      !uri.includes("<db_username>") &&
      !uri.includes("<db_password>") &&
      !uri.includes("<cluster-host>") &&
      (uri.startsWith("mongodb://") || uri.startsWith("mongodb+srv://")),
  );
}

export async function getMongoClient(): Promise<MongoClient> {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri || !isMongoConfigured()) {
    throw new Error(
      "MONGODB_URI is not configured. Set your MongoDB Atlas connection string in .env.local.",
    );
  }

  if (!globalForMongo.__mongoClientPromise) {
    const client = new MongoClient(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 8000,
    });
    globalForMongo.__mongoClientPromise = client.connect();
  }

  return globalForMongo.__mongoClientPromise;
}

export async function getDb(): Promise<Db> {
  const client = await getMongoClient();
  return client.db(MONGODB_DB_NAME);
}
