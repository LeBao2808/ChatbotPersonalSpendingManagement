import { MongoClient } from 'mongodb';

const uri = process.env.DATABASE_URL!;
const client = new MongoClient(uri);

export async function connectToDatabase() {
  try {
    await client.connect();
    await client.db("admin").command({ ping: 1 });
    console.log("✅ Connected to MongoDB!");
    return client;
  } catch (error) {
    console.error("❌ MongoDB connection failed:", error);
    throw error;
  }
}

export async function checkConnection() {
  try {
    const client = await connectToDatabase();
    const db = client.db('Cluster0');
    const collections = await db.listCollections().toArray();
    return {
      status: 'connected',
      database: 'Cluster0',
      collections: collections.map(c => c.name)
    };
  } catch (error) {
    return {
      status: 'failed',
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}