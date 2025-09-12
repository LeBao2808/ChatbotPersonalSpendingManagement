'use client';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { requestNotificationPermission, showBalanceNotification } from '@/lib/notification';

export default function Home() {
  const [messages, setMessages] = useState<{text: string, isUser: boolean, timestamp: Date}[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const router = useRouter();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const user = localStorage.getItem('currentUser');
    if (!user) {
      router.push('/auth');
    } else {
      setCurrentUser(JSON.parse(user));
      requestNotificationPermission();
    }
  }, [router]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Balance reminder every 5 minutes
  useEffect(() => {
    const checkBalance = async () => {
      try {
        const res = await fetch(`/api/balance?userId=${currentUser?.userId}`);
        const data = await res.json();
        
        if (data.balance !== undefined) {
          showBalanceNotification(data.balance);
          setMessages(prev => [...prev, { 
            text: `🔔 Nhắc nhở số dư: Bạn còn ${data.formatted}`, 
            isUser: false, 
            timestamp: new Date() 
          }]);
        }
      } catch (error) {
        console.error('Balance check failed:', error);
      }
    };

    if (currentUser) {
      const interval = setInterval(checkBalance, 1 * 60 * 1000); // 5 minutes
      return () => clearInterval(interval);
    }
  }, [currentUser]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;
    
    const userMessage = { text: input, isUser: true, timestamp: new Date() };
    const currentInput = input;
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);
    
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          message: currentInput,
          userId: currentUser?.userId 
        })
      });
      
      const data = await res.json();
      setMessages(prev => [...prev, { text: data.response, isUser: false, timestamp: new Date() }]);
    } catch (error) {
      setMessages(prev => [...prev, { text: 'Lỗi kết nối', isUser: false, timestamp: new Date() }]);
    }
    
    setLoading(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const adjustTextareaHeight = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 120) + 'px';
    }
  };

  const handleQuickAction = (action: string) => {
    let text = '';
    switch (action) {
      case 'income':
        text = 'Tôi có ';
        break;
      case 'expense':
        text = 'Ăn sáng ';
        break;
      case 'report':
        text = 'Tổng kết chi tiêu';
        break;
    }
    setInput(text);
    textareaRef.current?.focus();
  };

  const handleLogout = () => {
    localStorage.removeItem('currentUser');
    router.push('/auth');
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600">Đang tải...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">💰</span>
              </div>
              <h1 className="text-xl font-semibold text-slate-800">Quản Lý Chi Tiêu</h1>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="font-medium text-slate-700">{currentUser.name}</p>
              </div>
              <button
                onClick={handleLogout}
                className="px-3 py-1.5 text-sm text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
              >
                Đăng xuất
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Chat Area */}
      <main className="max-w-4xl mx-auto px-4 py-6">
        <div className="flex flex-col h-[calc(100vh-140px)]">
          {/* Messages Container */}
          <div className="flex-1 overflow-y-auto mb-6 space-y-4">
            {messages.length === 0 && (
              <div className="text-center py-20">
                <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <span className="text-2xl">🚀</span>
                </div>
                <h2 className="text-2xl font-semibold text-slate-800 mb-2">Chào mừng bạn!</h2>
                <p className="text-slate-600 mb-4">Hãy bắt đầu cuộc trò chuyện để quản lý chi tiêu của bạn</p>
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-full text-sm">
                  <span>💡</span>
                  <span>Thử: "Tôi có 1tr" hoặc "Ăn sáng 50k"</span>
                </div>
              </div>
            )}
            
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.isUser ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] ${msg.isUser ? 'order-2' : 'order-1'}`}>
                  {!msg.isUser && (
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-6 h-6 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs">🤖</span>
                      </div>
                      <span className="text-xs text-slate-500">Trợ lý AI</span>
                    </div>
                  )}
                  <div className={`rounded-2xl px-4 py-3 ${
                    msg.isUser 
                      ? 'bg-blue-500 text-white ml-4' 
                      : 'bg-white text-slate-800 shadow-sm border border-slate-200'
                  }`}>
                    <div className="whitespace-pre-wrap text-sm leading-relaxed">{msg.text}</div>
                    <div className={`text-xs mt-2 opacity-70 ${
                      msg.isUser ? 'text-blue-100' : 'text-slate-500'
                    }`}>
                      {msg.timestamp.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </div>
              </div>
            ))}
            
            {loading && (
              <div className="flex justify-start">
                <div className="max-w-[80%]">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-6 h-6 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs">🤖</span>
                    </div>
                    <span className="text-xs text-slate-500">Trợ lý AI</span>
                  </div>
                  <div className="bg-white rounded-2xl px-4 py-3 shadow-sm border border-slate-200">
                    <div className="flex items-center gap-2">
                      <div className="flex gap-1">
                        <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                        <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                      </div>
                      <span className="text-sm text-slate-600">Đang suy nghĩ...</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-4">
            <div className="flex items-end gap-3">
              <div className="flex-1">
                <textarea
                  ref={textareaRef}
                  value={input}
                  onChange={(e) => {
                    setInput(e.target.value);
                    adjustTextareaHeight();
                  }}
                  onKeyDown={handleKeyDown}
                  placeholder="Nhập tin nhắn của bạn..."
                  className="w-full resize-none border-0 outline-none text-slate-800 placeholder-slate-400 text-sm leading-relaxed"
                  style={{ minHeight: '20px', maxHeight: '120px' }}
                  disabled={loading}
                  rows={1}
                />
              </div>
              <button
                onClick={sendMessage}
                disabled={loading || !input.trim()}
                className={`p-2 rounded-xl transition-all duration-200 ${
                  loading || !input.trim()
                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                    : 'bg-blue-500 hover:bg-blue-600 text-white shadow-lg hover:shadow-xl'
                }`}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </button>
            </div>
            <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100">
              <div className="flex gap-2">
                <button
                  onClick={() => handleQuickAction('income')}
                  className="inline-flex items-center gap-1 px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-800 rounded-lg text-xs transition-colors cursor-pointer"
                >
                  <span>💰</span>
                  <span>Nạp tiền</span>
                </button>
                <button
                  onClick={() => handleQuickAction('expense')}
                  className="inline-flex items-center gap-1 px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-800 rounded-lg text-xs transition-colors cursor-pointer"
                >
                  <span>🍽️</span>
                  <span>Chi tiêu</span>
                </button>
                <button
                  onClick={() => handleQuickAction('report')}
                  className="inline-flex items-center gap-1 px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-800 rounded-lg text-xs transition-colors cursor-pointer"
                >
                  <span>📊</span>
                  <span>Báo cáo</span>
                </button>
              </div>
              <div className="text-xs text-slate-400">
                Enter để gửi, Shift+Enter xuống dòng
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}