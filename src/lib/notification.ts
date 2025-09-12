export async function requestNotificationPermission(): Promise<boolean> {
  if (!('Notification' in window)) return false;
  
  if (Notification.permission === 'granted') return true;
  
  const permission = await Notification.requestPermission();
  return permission === 'granted';
}

export function showBalanceNotification(balance: number): void {
  if (Notification.permission !== 'granted') return;
  
  const formatter = new Intl.NumberFormat('vi-VN');
  new Notification('💰 Số dư hiện tại', {
    body: `Bạn còn ${formatter.format(balance)}đ`,
    icon: '/favicon.ico'
  });
}