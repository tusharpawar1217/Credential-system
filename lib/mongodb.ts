import { MongoClient } from 'mongodb';

const uri = process.env.MONGODB_URI || '';
const options = {
  serverSelectionTimeoutMS: 10000, // 10 second timeout
  socketTimeoutMS: 45000, // 45 second timeout
};

let client: MongoClient;
let clientPromise: Promise<MongoClient>;

// Only initialize MongoDB connection at runtime, not at build time
if (typeof window === 'undefined' && uri) {
  if (process.env.NODE_ENV === 'development') {
    let globalWithMongo = global as typeof globalThis & {
      _mongoClientPromise?: Promise<MongoClient>;
    };

    if (!globalWithMongo._mongoClientPromise) {
      client = new MongoClient(uri, options);
      globalWithMongo._mongoClientPromise = client.connect().catch((error) => {
        console.error('MongoDB connection failed:', error.message);
        throw new Error('Database connection failed. The system is currently under maintenance.');
      });
    }
    clientPromise = globalWithMongo._mongoClientPromise;
  } else {
    client = new MongoClient(uri, options);
    clientPromise = client.connect().catch((error) => {
      console.error('MongoDB connection failed:', error.message);
      throw new Error('Database connection failed. The system is currently under maintenance.');
    });
  }
} else if (!uri && typeof window === 'undefined') {
  // Provide a dummy promise during build time
  clientPromise = Promise.reject(new Error('Database configuration missing. The system is currently under maintenance.'));
}

export default clientPromise!;

// Helper function to safely get database connection
export async function getDatabase(dbName: string = 'certificates') {
  try {
    const mongoClient = await clientPromise;
    return mongoClient.db(dbName);
  } catch (error: any) {
    console.error('Failed to connect to database:', error.message);
    throw new Error('Database connection failed. The system is currently under maintenance.');
  }
}
