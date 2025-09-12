interface Expense {
  id: string;
  amount: number;
  category: string;
  description: string;
  date: string;
}

import { getDatabase } from './database';

class ExpenseManager {
  private currentUserId = 'default-user';
  private currentUserName = 'Guest';

  async registerUser(name: string): Promise<string> {
    const db = await getDatabase();
    const existingUser = await db.findUserByName(name);
    
    if (existingUser) {
      this.currentUserId = existingUser.userId;
      this.currentUserName = existingUser.name;
      return `Chào mừng trở lại, ${name}! Số dư hiện tại: ${existingUser.balance.toLocaleString('vi-VN')}đ`;
    }
    
    const newUser = await db.registerUser(name);
    this.currentUserId = newUser.userId;
    this.currentUserName = newUser.name;
    return `Đã tạo tài khoản cho ${name}. Hãy nạp tiền để bắt đầu quản lý chi tiêu!`;
  }

  getCurrentUser(): string {
    return `Người dùng hiện tại: ${this.currentUserName} (ID: ${this.currentUserId})`;
  }

  async addIncome(amount: number): Promise<string> {
    const db = await getDatabase();
    let user = await db.getUser(this.currentUserId);
    
    if (!user) {
      user = await db.createUser(this.currentUserId, 'Default User');
    }
    
    await db.updateBalance(this.currentUserId, amount);
    user = await db.getUser(this.currentUserId);
    return `Đã thêm ${amount.toLocaleString('vi-VN')}đ vào tài khoản. Số dư hiện tại: ${user!.balance.toLocaleString('vi-VN')}đ`;
  }

  async getBalance(): Promise<string> {
    const db = await getDatabase();
    const user = await db.getUser(this.currentUserId);
    return `Số dư hiện tại: ${(user?.balance || 0).toLocaleString('vi-VN')}đ`;
  }

  async addExpense(amount: number, category: string, description: string): Promise<string> {
    const db = await getDatabase();
    let user = await db.getUser(this.currentUserId);
    
    if (!user) {
      user = await db.createUser(this.currentUserId, 'Default User');
    }
    
    if (amount > user.balance) {
      throw new Error('Không đủ tiền trong tài khoản!');
    }
    
    await db.addExpense(this.currentUserId, amount, category, description);
    user = await db.getUser(this.currentUserId);
    return `Đã thêm chi tiêu: ${description} - ${amount.toLocaleString('vi-VN')}đ. Số dư còn lại: ${user!.balance.toLocaleString('vi-VN')}đ`;
  }

  async getExpenses(): Promise<string> {
    const db = await getDatabase();
    const expenses = await db.getExpenses(this.currentUserId);
    
    if (expenses.length === 0) {
      return 'Chưa có chi tiêu nào';
    }
    
    return expenses.map(e => 
      `${e.date.toISOString().split('T')[0]} - ${e.category}: ${e.description} - ${e.amount.toLocaleString('vi-VN')}đ`
    ).join('\n');
  }

  async getSummary(): Promise<string> {
    const db = await getDatabase();
    const user = await db.getUser(this.currentUserId);
    const monthlyExpenses = await db.getMonthlyExpenses(this.currentUserId);
    
    const summary = monthlyExpenses.reduce((acc, expense) => {
      acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
      return acc;
    }, {} as Record<string, number>);
    
    const monthlyTotal = monthlyExpenses.reduce((sum, e) => sum + e.amount, 0);
    const summaryText = Object.entries(summary)
      .map(([cat, total]) => `${cat}: ${total.toLocaleString('vi-VN')}đ`)
      .join('\n');
    
    return `Số dư hiện tại: ${(user?.balance || 0).toLocaleString('vi-VN')}đ\nTổng chi tiêu tháng này: ${monthlyTotal.toLocaleString('vi-VN')}đ\n\nTheo danh mục:\n${summaryText}`;
  }
}

export const expenseManager = new ExpenseManager();

export const mcpTools = [
  {
    name: 'register_user',
    description: 'Đăng ký hoặc đăng nhập người dùng. Sử dụng khi người dùng nói "tôi là", "tên tôi", "đăng ký", "đăng nhập"',
    parameters: {
      type: 'object',
      properties: {
        name: { type: 'string', description: 'Tên người dùng' }
      },
      required: ['name']
    }
  },
  {
    name: 'get_current_user',
    description: 'Xem thông tin người dùng hiện tại',
    parameters: { type: 'object', properties: {} }
  },
  {
    name: 'add_income',
    description: 'Nạp tiền vào tài khoản. Sử dụng khi người dùng nói "nạp tiền", "thêm tiền", "có tiền", "được tiền", "lương", "thu nhập"',
    parameters: {
      type: 'object',
      properties: {
        amount: { type: 'number', description: 'Số tiền cần nạp vào tài khoản (VND)' }
      },
      required: ['amount']
    }
  },
  {
    name: 'add_expense',
    description: 'Thêm khoản chi tiêu mới',
    parameters: {
      type: 'object',
      properties: {
        amount: { type: 'number', description: 'Số tiền' },
        category: { type: 'string', description: 'Danh mục (ăn uống, di chuyển, mua sắm, giải trí)' },
        description: { type: 'string', description: 'Mô tả chi tiêu' }
      },
      required: ['amount', 'category', 'description']
    }
  },
  { 
    name: 'get_balance',
    description: 'Xem số dư hiện tại',
    parameters: { type: 'object', properties: {} }
  },
  {
    name: 'get_expenses',
    description: 'Xem danh sách chi tiêu',
    parameters: { type: 'object', properties: {} }
  },
  {
    name: 'get_summary',
    description: 'Xem tổng kết chi tiêu theo danh mục',
    parameters: { type: 'object', properties: {} }
  }
];

export async function executeTool(name: string, args: Record<string, unknown>): Promise<string> {
  switch (name) {
    case 'register_user':
      return await expenseManager.registerUser(args.name as string);

    case 'get_current_user':
      return expenseManager.getCurrentUser();

    case 'add_income':
      return await expenseManager.addIncome(args.amount as number);

    case 'add_expense':
      try {
        return await expenseManager.addExpense(
          args.amount as number,
          args.category as string,
          args.description as string
        );
      } catch (error) {
        return error instanceof Error ? error.message : 'Lỗi không xác định';
      }

    case 'get_balance':
      return await expenseManager.getBalance();

    case 'get_expenses':
      return await expenseManager.getExpenses();

    case 'get_summary':
      return await expenseManager.getSummary();

    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}