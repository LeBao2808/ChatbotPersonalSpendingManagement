import { NextResponse } from 'next/server';
import { getDatabase } from '@/lib/database';

export async function GET() {
  try {
    const db = await getDatabase();
    
    // Lấy tất cả users có balance > 0
    const users = await db.getAllUsersWithBalance();
    
    const reminders = users.map(user => ({
      userId: user.userId,
      name: user.name,
      balance: user.balance,
      message: `💰 Nhắc nhở: Bạn còn ${user.balance.toLocaleString('vi-VN')}đ trong tài khoản. Hãy quản lý chi tiêu hợp lý nhé!`,
      timestamp: new Date()
    }));
    
    return NextResponse.json({
      success: true,
      reminders,
      count: reminders.length
    });
    
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}