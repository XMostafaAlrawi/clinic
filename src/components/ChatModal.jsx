import { useState, useEffect } from 'react';
import { X, Send, MessageCircle, Calendar } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function ChatModal() {
  const navigate = useNavigate();
  const { 
    showChat, 
    setShowChat, 
    chatMessages, 
    sendMessage, 
    cart, 
    isAdmin, 
    selectedUserChat, 
    markMessagesAsRead, 
    chatOrderId, 
    orders,
    theme
  } = useAuth();
  
  const [messageText, setMessageText] = useState('');

  const activeOrder = chatOrderId 
    ? orders.find(o => String(o.id) === String(chatOrderId)) 
    : null;

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (messageText.trim()) {
      sendMessage(messageText);
      setMessageText('');
    }
  };

  useEffect(() => {
    if (showChat && !isAdmin && !chatOrderId) {
      markMessagesAsRead();
    }
  }, [showChat, isAdmin, chatOrderId, markMessagesAsRead]);

  if (!showChat) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-2 sm:p-4">
      <div className={`rounded-2xl sm:rounded-3xl shadow-2xl max-w-2xl w-full h-[85vh] sm:h-[80vh] flex flex-col animate-fade-in overflow-hidden border ${
        theme === 'light' 
          ? 'bg-slate-50 border-slate-200 text-slate-900' 
          : 'bg-gray-900 border-gray-800 text-white'
      }`}>
        
        {/* Header */}
        <div className={`bg-gradient-to-r ${
          theme === 'light' 
            ? 'from-emerald-600 to-teal-700 border-emerald-700/20' 
            : 'from-slate-700 to-slate-800 border-gray-800'
        } text-white p-3.5 sm:p-4.5 flex items-center justify-between border-b light-text-white`}>
          <div className="flex items-center gap-3">
            <MessageCircle className="w-6 h-6 text-white/90" />
            <h3 className="text-lg font-bold">
              {chatOrderId && activeOrder 
                ? `دردشة طلبية #${String(activeOrder.id).slice(-6)}`
                : isAdmin 
                ? `دردشة مع: ${selectedUserChat}` 
                : 'دردشة مع العيادة'}
            </h3>
          </div>
          <button
            onClick={() => setShowChat(false)}
            className="bg-white/10 hover:bg-white/20 p-2 rounded-full transition border border-white/10"
          >
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        {/* Order Items or Cart Items */}
        {chatOrderId && activeOrder ? (
          <div className={`p-4 border-b ${theme === 'light' ? 'bg-slate-100 border-slate-200' : 'bg-gray-950/60 border-gray-800'}`}>
            <p className={`text-xs mb-2.5 font-semibold ${theme === 'light' ? 'text-slate-500' : 'text-slate-400'}`}>تفاصيل الحجز #${String(activeOrder.id).slice(-6)} (اضغط لعرض تفاصيل الجلسة):</p>
            <div className="flex gap-3 overflow-x-auto pb-1 no-scrollbar scroll-smooth">
              {(activeOrder.items || []).map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setShowChat(false);
                    navigate(`/product/${item.id}?from=chat&orderId=${chatOrderId}`);
                  }}
                  className={`flex-shrink-0 rounded-2xl p-3 border transition flex items-center gap-3 w-64 text-right cursor-pointer ${
                    theme === 'light'
                      ? 'bg-white hover:bg-slate-50 border-slate-200 shadow-sm'
                      : 'bg-gray-850 hover:bg-gray-800/80 border-gray-800 hover:border-white/20'
                  }`}
                >
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className={`w-12 h-12 object-cover rounded-xl flex-shrink-0 border ${
                        theme === 'light' ? 'border-slate-100' : 'border-gray-700'
                      }`}
                    />
                  ) : (
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 border ${
                      theme === 'light' ? 'bg-slate-100 border-slate-200' : 'bg-gray-850 border-gray-700'
                    }`}>
                      <Calendar className="w-5 h-5 text-gray-500" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className={`text-xs font-bold truncate leading-tight ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>{item.name}</p>
                    <p className={`text-[10px] mt-0.5 font-medium truncate ${theme === 'light' ? 'text-slate-500' : 'text-slate-400'}`}>
                      {item.doctorName ? `د. ${item.doctorName}` : 'بإشراف الطبيب المختص'}
                    </p>
                    <p className={`text-[10px] font-semibold mt-1 ${theme === 'light' ? 'text-emerald-700 font-bold' : 'text-slate-300'}`}>
                      السعر: {Number(item.price).toLocaleString()} د.ع
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          !chatOrderId && cart.length > 0 && (
            <div className={`p-4 border-b ${theme === 'light' ? 'bg-slate-100 border-slate-200' : 'bg-gray-950/60 border-gray-800'}`}>
              <p className={`text-xs mb-2.5 font-semibold ${theme === 'light' ? 'text-slate-500' : 'text-slate-400'}`}>المواعيد في قائمة الحجز:</p>
              <div className="flex gap-3 overflow-x-auto pb-1 no-scrollbar scroll-smooth">
                {cart.map((item) => (
                  <div key={item.cartId} className={`flex-shrink-0 rounded-2xl p-3 border flex items-center gap-3 w-56 ${
                    theme === 'light'
                      ? 'bg-white border-slate-200 shadow-sm'
                      : 'bg-gray-850 border-gray-800'
                  }`}>
                    <img
                      src={item.image}
                      alt={item.name}
                      className={`w-12 h-12 object-cover rounded-xl flex-shrink-0 border ${
                        theme === 'light' ? 'border-slate-100' : 'border-gray-700'
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <p className={`text-xs font-bold truncate leading-tight ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>{item.name}</p>
                      <p className={`text-[10px] mt-0.5 ${theme === 'light' ? 'text-slate-500' : 'text-slate-400'}`}>
                        {item.doctorName ? `د. ${item.doctorName}` : 'بإشراف الطبيب المختص'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )
        )}

        {/* Messages */}
        <div className={`flex-1 overflow-y-auto p-4 space-y-3.5 ${
          theme === 'light' ? 'bg-slate-100/50' : 'bg-gray-900/20'
        }`}>
          {chatMessages.length === 0 ? (
            <div className="text-center text-gray-550 py-16">
              <MessageCircle className="w-14 h-14 mx-auto mb-3 opacity-30" />
              <p className="text-sm font-medium">ابدأ المحادثة مع العيادة حول المواعيد والحجوزات</p>
            </div>
          ) : (
            chatMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.sender === 'customer' ? 'justify-start' : 'justify-end'}`}
              >
                <div
                  className={`max-w-[75%] rounded-2xl p-3 shadow-md border ${
                    msg.sender === 'customer'
                      ? theme === 'light'
                        ? 'bg-emerald-600 border-emerald-650 text-white light-text-white shadow-emerald-600/10'
                        : 'bg-white/10 text-white border-white/10 backdrop-blur-sm'
                      : theme === 'light'
                        ? 'bg-white border-slate-200 text-slate-800 shadow-sm'
                        : 'bg-gray-800 text-slate-100 border-gray-700'
                  }`}
                >
                  {msg.relatedProducts && msg.relatedProducts.length > 0 && (
                    <div className="flex gap-2 mb-2 overflow-x-auto pb-1 no-scrollbar">
                      {msg.relatedProducts.map((product) => (
                        <img
                          key={product.id}
                          src={product.image}
                          alt={product.name}
                          className={`w-9 h-9 object-cover rounded-lg flex-shrink-0 border ${
                            theme === 'light' ? 'border-slate-100' : 'border-white/5'
                          }`}
                        />
                      ))}
                    </div>
                  )}
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                  <p className="text-[9px] opacity-60 mt-1.5 text-left">
                    {msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString('ar-SA', {
                      hour: '2-digit',
                      minute: '2-digit'
                    }) : ''}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Input Form */}
        <form onSubmit={handleSendMessage} className={`p-4 border-t ${
          theme === 'light' 
            ? 'bg-slate-150 border-slate-200' 
            : 'bg-gray-900/60 border-gray-850 backdrop-blur-sm'
        }`}>
          <div className="flex gap-2.5">
            <input
              type="text"
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              placeholder="اكتب رسالتك..."
              className={`flex-1 px-4 py-3 rounded-xl border outline-none transition text-sm ${
                theme === 'light'
                  ? 'bg-white text-slate-900 border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 placeholder-slate-400'
                  : 'bg-gray-800 text-white border-gray-700 focus:border-white/40 focus:ring-2 focus:ring-white/10 placeholder-gray-500'
              }`}
            />
            <button
              type="submit"
              disabled={!messageText.trim()}
              className={`p-3.5 rounded-xl border transition disabled:opacity-50 disabled:cursor-not-allowed ${
                theme === 'light'
                  ? 'bg-slate-900 text-white border-slate-900 hover:bg-slate-800'
                  : 'bg-white/10 hover:bg-white/15 border-white/20 text-white backdrop-blur-sm'
              }`}
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
