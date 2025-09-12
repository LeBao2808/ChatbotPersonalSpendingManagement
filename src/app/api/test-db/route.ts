import { NextResponse } from 'next/server';
import { getDatabase } from '@/lib/database';

export async function GET() {
  try {
    console.log('Testing database connection...');
    const db = await getDatabase();
    
    // Test tạo user
    const testUser = await db.registerUser('Test User ' + Date.now());
    console.log('Test user created:', testUser);
    
    // Test tìm user
    const foundUser = await db.findUserByName(testUser.name);
    console.log('Found user:', foundUser);
    
    return NextResponse.json({
      success: true,
      message: 'Database test successful',
      testUser,
      foundUser
    });
    
  } catch (error) {
    console.error('Database test error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}