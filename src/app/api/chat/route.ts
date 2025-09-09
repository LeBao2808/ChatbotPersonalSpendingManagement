import { NextRequest, NextResponse } from 'next/server';
import { mcpTools, executeTool } from '@/lib/mcp-server';

export async function POST(req: NextRequest) {
  const { message } = await req.json();

  let response = '';
  
  if (message.includes('thêm') || message.includes('chi tiêu')) {
    const amountMatch = message.match(/(\d+(?:\.\d+)?)/);
    const amount = amountMatch ? parseFloat(amountMatch[1]) : 0;
    
    let category = 'khác';
    if (message.includes('ăn') || message.includes('đồ ăn')) category = 'ăn uống';
    else if (message.includes('xe') || message.includes('đi')) category = 'di chuyển';
    else if (message.includes('mua')) category = 'mua sắm';
    else if (message.includes('giải trí')) category = 'giải trí';
    
    const description = message.replace(/\d+(?:\.\d+)?/, '').trim();
    
    if (amount > 0) {
      response = executeTool('add_expense', { amount, category, description });
    } else {
      response = 'Vui lòng nhập số tiền hợp lệ. Ví dụ: "Thêm chi tiêu ăn trưa 50000"';
    }
  } else if (message.includes('danh sách') || message.includes('xem chi tiêu')) {
    response = executeTool('get_expenses', {});
  } else if (message.includes('tổng kết') || message.includes('báo cáo')) {
    response = executeTool('get_summary', {});
  } else {
    response = `Xin chào! Tôi có thể giúp bạn:
- Thêm chi tiêu: "Thêm chi tiêu ăn trưa 50000"
- Xem danh sách: "Xem chi tiêu"
- Báo cáo: "Tổng kết chi tiêu"`;
  }

  return NextResponse.json({ response });
}