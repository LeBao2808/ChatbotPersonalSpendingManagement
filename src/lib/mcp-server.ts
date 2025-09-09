interface Expense {
  id: string;
  amount: number;
  category: string;
  description: string;
  date: string;
}

class ExpenseManager {
  private expenses: Expense[] = [];

  addExpense(amount: number, category: string, description: string): Expense {
    const expense: Expense = {
      id: Date.now().toString(),
      amount,
      category,
      description,
      date: new Date().toISOString()
    };
    this.expenses.push(expense);
    return expense;
  }

  getExpenses(): Expense[] {
    return this.expenses;
  }

  getTotalByCategory(): Record<string, number> {
    return this.expenses.reduce((acc, expense) => {
      acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
      return acc;
    }, {} as Record<string, number>);
  }

  getMonthlyTotal(): number {
    const currentMonth = new Date().getMonth();
    return this.expenses
      .filter(e => new Date(e.date).getMonth() === currentMonth)
      .reduce((sum, e) => sum + e.amount, 0);
  }
}

export const expenseManager = new ExpenseManager();

export const mcpTools = [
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

export function executeTool(name: string, args: any): string {
  switch (name) {
    case 'add_expense':
      const expense = expenseManager.addExpense(args.amount, args.category, args.description);
      return `Đã thêm chi tiêu: ${expense.description} - ${expense.amount.toLocaleString('vi-VN')}đ`;

    case 'get_expenses':
      const expenses = expenseManager.getExpenses();
      return expenses.map(e => 
        `${e.date.split('T')[0]} - ${e.category}: ${e.description} - ${e.amount.toLocaleString('vi-VN')}đ`
      ).join('\n') || 'Chưa có chi tiêu nào';

    case 'get_summary':
      const summary = expenseManager.getTotalByCategory();
      const monthlyTotal = expenseManager.getMonthlyTotal();
      const summaryText = Object.entries(summary)
        .map(([cat, total]) => `${cat}: ${total.toLocaleString('vi-VN')}đ`)
        .join('\n');
      return `Tổng chi tiêu tháng này: ${monthlyTotal.toLocaleString('vi-VN')}đ\n\nTheo danh mục:\n${summaryText}`;

    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}