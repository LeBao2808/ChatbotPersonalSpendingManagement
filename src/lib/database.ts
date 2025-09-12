import { MongoClient, Db, Collection } from 'mongodb';

const uri = process.env.DATABASE_URL!;
let client: MongoClient;
let db: Db;

export async function connectDB() {
  if (!client) {
    console.log('Connecting to MongoDB...');
    client = new MongoClient(uri);
    await client.connect();
    console.log('Connected to MongoDB successfully');
    db = client.db('ExpenseTracker');
  }
  return db;
}

export interface User {
  _id?: string;
  userId: string;
  name: string;
  balance: number;
  createdAt: Date;
}

export interface Expense {
  _id?: string;
  userId: string;
  amount: number;
  category: string;
  description: string;
  date: Date;
}

export class DatabaseManager {
  private users: Collection<User>;
  private expenses: Collection<Expense>;

  constructor(db: Db) {
    this.users = db.collection('users');
    this.expenses = db.collection('expenses');
  }

  async createUser(userId: string, name: string): Promise<User> {
    const user: User = {
      userId,
      name,
      balance: 0,
      createdAt: new Date()
    };
    await this.users.insertOne(user);
    return user;
  }

  async getUser(userId: string): Promise<User | null> {
    return await this.users.findOne({ userId });
  }

  async updateBalance(userId: string, amount: number): Promise<void> {
    await this.users.updateOne(
      { userId },
      { $inc: { balance: amount } }
    );
  }

  async addExpense(userId: string, amount: number, category: string, description: string): Promise<Expense> {
    const expense: Expense = {
      userId,
      amount,
      category,
      description,
      date: new Date()
    };
    await this.expenses.insertOne(expense);
    await this.updateBalance(userId, -amount);
    return expense;
  }

  async getExpenses(userId: string): Promise<Expense[]> {
    return await this.expenses.find({ userId }).sort({ date: -1 }).toArray();
  }

  async getMonthlyExpenses(userId: string): Promise<Expense[]> {
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);
    
    return await this.expenses.find({
      userId,
      date: { $gte: startOfMonth }
    }).toArray();
  }

  async registerUser(name: string, phone?: string): Promise<User> {
    console.log('Registering user:', name);
    const userId = `user_${Date.now()}`;
    const user: User = {
      userId,
      name,
      balance: 0,
      createdAt: new Date()
    };
    console.log('Inserting user into database:', user);
    const result = await this.users.insertOne(user);
    console.log('Insert result:', result);
    return user;
  }

  async findUserByName(name: string): Promise<User | null> {
    return await this.users.findOne({ name });
  }

  async getAllUsersWithBalance(): Promise<User[]> {
    return await this.users.find({ balance: { $gt: 0 } }).toArray();
  }
}

export async function getDatabase(): Promise<DatabaseManager> {
  const db = await connectDB();
  return new DatabaseManager(db);
}