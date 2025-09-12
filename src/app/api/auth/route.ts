import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/database';

export async function POST(req: NextRequest) {
  try {
    console.log('Auth API called');
    const { name } = await req.json();
    console.log('Received name:', name);
    
    if (!name || name.trim().length < 2) {
      return NextResponse.json({
        success: false,
        message: 'Tên phải có ít nhất 2 ký tự'
      });
    }

    console.log('Getting database connection...');
    const db = await getDatabase();
    console.log('Checking for existing user...');
    const existingUser = await db.findUserByName(name.trim());
    
    if (existingUser) {
      console.log('Found existing user:', existingUser);
      return NextResponse.json({
        success: true,
        message: `Chào mừng trở lại, ${name}!`,
        user: existingUser,
        isNewUser: false
      });
    }
    
    console.log('Creating new user...');
    const newUser = await db.registerUser(name.trim());
    console.log('New user created:', newUser);
    return NextResponse.json({
      success: true,
      message: `Đã tạo tài khoản cho ${name}!`,
      user: newUser,
      isNewUser: true
    });
    
  } catch (error) {
    console.error('Auth API error:', error);
    return NextResponse.json({
      success: false,
      message: `Lỗi server: ${error instanceof Error ? error.message : 'Unknown error'}`
    });
  }
}