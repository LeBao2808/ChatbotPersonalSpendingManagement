'use client';
import { useState } from 'react';

export default function Home() {
  const [messages, setMessages] = useState<{text: string, isUser: boolean}[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const sendMessage = async () => {
    if (!input.trim()) return;
    
    const userMessage = { text: input, isUser: true };
    setMessages(prev => [...prev, userMessage]);
    setLoading(true);
    
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: input })
      });
      
      const data = await res.json();
      setMessages(prev => [...prev, { text: data.response, isUser: false }]);
    } catch (error) {
      setMessages(prev => [...prev, { text: 'Lỗi kết nối', isUser: false }]);
    }
    
    setInput('');
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-center mb-8 text-gray-800">
          💰 Chatbot Quản Lý Chi Tiêu
        </h1>
        
        <div className="bg-white rounded-lg shadow-lg h-96 mb-4 p-4 overflow-y-auto">
          {messages.length === 0 && (
            <div className="text-gray-500 text-center mt-20">
              Chào bạn! Hãy bắt đầu chat để quản lý chi tiêu
            </div>
          )}
          
          {messages.map((msg, idx) => (
            <div key={idx} className={`mb-4 ${msg.isUser ? 'text-right' : 'text-left'}`}>
              <div className={`inline-block p-3 rounded-lg max-w-xs ${
                msg.isUser 
                  ? 'bg-blue-500 text-white' 
                  : 'bg-gray-200 text-gray-800'
              }`}>
                <pre className="whitespace-pre-wrap font-sans">{msg.text}</pre>
              </div>
            </div>
          ))}
          
          {loading && (
            <div className="text-left mb-4">
              <div className="inline-block p-3 rounded-lg bg-gray-200 text-gray-800">
                Đang xử lý...
              </div>
            </div>
          )}
        </div>
        
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
            placeholder="Nhập tin nhắn... (VD: Thêm chi tiêu ăn trưa 50000)"
            className="flex-1 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={loading}
          />
          <button
            onClick={sendMessage}
            disabled={loading || !input.trim()}
            className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50"
          >
            Gửi
          </button>
        </div>
        
        <div className="mt-4 text-sm text-gray-600">
          <p><strong>Hướng dẫn:</strong></p>
          <ul className="list-disc list-inside mt-2">
            <li>Thêm chi tiêu: "Thêm chi tiêu ăn trưa 50000"</li>
            <li>Xem danh sách: "Xem chi tiêu"</li>
            <li>Báo cáo: "Tổng kết chi tiêu"</li>
          </ul>
        </div>
      </div>
    </div>
  );
}