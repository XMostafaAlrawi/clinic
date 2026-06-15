import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { MessageCircle, Calendar, Package, ArrowLeft, CheckCircle, XCircle, LogOut, Bookmark, Trash2, ShoppingBag, ShoppingCart } from 'lucide-react';
import { database, ref, remove } from '../firebase';

export default function CustomerDashboard() {
  const { user, chatMessages, orders, isAdmin, setShowChat, markMessagesAsRead, logout, setChatOrderId, savedProducts, toggleSaveProduct, addToCart, theme, setShowCart, flatProducts } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  const [activeTab, setActiveTab] = useState('chat');
  const [unreadCount, setUnreadCount] = useState(0);
  const [selectedDetailProduct, setSelectedDetailProduct] = useState(null);

  const handleDeleteCustomerOrder = async (orderId) => {
    const confirmDelete = window.confirm('هل أنت متأكد من حذف وإلغاء طلبك نهائياً؟');
    if (!confirmDelete) return;

    try {
      const orderRef = ref(database, `orders/${orderId}`);
      await remove(orderRef);
      alert('تم حذف طلبك بنجاح.');
    } catch (error) {
      console.error('Error deleting order:', error);
      alert('حدث خطأ أثناء حذف الطلب: ' + error.message);
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tab = params.get('tab');
    if (tab && ['chat', 'orders', 'purchased', 'saved'].includes(tab)) {
      setActiveTab(tab);
    }
  }, [window.location.search]);

  useEffect(() => {
    if (!isAdmin && chatMessages.length > 0) {
      const unread = chatMessages.filter(msg => msg.sender === 'admin' && !msg.read).length;
      setUnreadCount(unread);
    }
  }, [chatMessages, isAdmin]);

  useEffect(() => {
    if (activeTab === 'chat' && !isAdmin) {
      markMessagesAsRead();
    }
  }, [activeTab, isAdmin, markMessagesAsRead]);

  const getStatusColor = (status) => {
    if (theme === 'light') {
      switch (status) {
        case 'pending': return 'bg-pure-white text-blue-600 border-blue-500';
        case 'completed': return 'bg-emerald-50 text-emerald-700 border-emerald-300';
        case 'cancelled': return 'bg-rose-50 text-rose-700 border-rose-300';
        default: return 'bg-slate-50 text-slate-700 border-slate-300';
      }
    }
    switch (status) {
      case 'pending': return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 'completed': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'cancelled': return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      default: return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
    }
  };

  const formatTime = (timeStr) => {
    if (!timeStr) return '';
    try {
      const parts = timeStr.split(':');
      if (parts.length < 2) return timeStr;
      let hour = parseInt(parts[0], 10);
      const min = parts[1];
      const period = hour >= 12 ? 'مساءً' : 'صباحاً';
      hour = hour % 12;
      if (hour === 0) hour = 12;
      return `${hour}:${min} ${period}`;
    } catch (e) {
      return timeStr;
    }
  };

  const getDetailedArabicDate = (dateVal) => {
    if (!dateVal) return '';
    try {
      const date = new Date(dateVal);
      if (isNaN(date.getTime())) return '';
      
      const weekdayOptions = { weekday: 'long' };
      const dayName = new Intl.DateTimeFormat('ar-EG', weekdayOptions).format(date);
      
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const dateStr = `${year}-${month}-${day}`;
      
      let hour = date.getHours();
      const minute = String(date.getMinutes()).padStart(2, '0');
      const period = hour >= 12 ? 'مساءً' : 'صباحاً';
      hour = hour % 12;
      if (hour === 0) hour = 12;
      const hourStr = String(hour).padStart(2, '0');
      
      return `${dayName}، ${dateStr} الساعة ${hourStr}:${minute} ${period}`;
    } catch (e) {
      return '';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'pending': return 'قيد الانتظار';
      case 'completed': return 'مكتمل';
      case 'cancelled': return 'ملغي';
      default: return status;
    }
  };

  const handleOpenChat = () => {
    setChatOrderId(null);
    setShowChat(true);
  };

  if (isAdmin) {
    return (
      <div className={`min-h-screen p-4 pb-24 flex items-center justify-center ${
        theme === 'light' ? 'bg-white text-slate-950' : 'bg-gradient-to-br from-emerald-950 via-slate-900 to-emerald-950 text-white'
      }`}>
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">هذه الصفحة للزبائن فقط</h2>
          <button
            onClick={() => navigate('/control-mr7')}
            className={`px-6 py-3 rounded-xl font-semibold transition border ${
              theme === 'light'
                ? 'bg-slate-900 text-white border-slate-900 hover:bg-slate-800'
                : 'bg-white/10 hover:bg-white/15 border border-white/20 text-white backdrop-blur-sm'
            }`}
          >
            الذهاب للوحة التحكم
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen p-4 pb-24 w-full overflow-x-hidden transition-colors duration-300 ${
      theme === 'light'
        ? 'bg-slate-50 text-slate-900'
        : 'bg-gradient-to-br from-gray-900 via-slate-900 to-gray-900 text-white'
    }`} dir="rtl">
      
      {/* Header */}
      <div className={`rounded-2xl shadow-xl p-4 sm:p-6 mb-6 border ${
        theme === 'light' ? 'bg-slate-100 border-slate-200 text-slate-900' : 'bg-gray-800 border-gray-700 text-white'
      }`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/products')}
              className={`p-2 rounded-xl transition flex-shrink-0 border ${
                theme === 'light' ? 'bg-white text-slate-800 hover:bg-slate-50 border-slate-200 shadow-sm' : 'bg-gray-700 text-white border-transparent hover:bg-gray-600'
              }`}
            >
              <ArrowLeft className="w-5 h-5 sm:w-6 h-6" />
            </button>
            <div>
              <h1 className={`text-xl sm:text-2xl font-bold select-none ${
                theme === 'light' ? 'text-slate-900' : 'bg-gradient-to-r from-slate-200 to-slate-400 bg-clip-text text-transparent'
              }`}>
                {user?.name || 'زبون مميز'}
              </h1>
              <p className={`text-xs mt-0.5 ${theme === 'light' ? 'text-slate-500' : 'text-gray-400'}`}>لوحة التحكم الشخصية</p>
            </div>
          </div>

          {/* زر تسجيل الخروج */}
          <button
            onClick={() => {
              logout();
              navigate('/products');
            }}
            className={`flex items-center justify-center gap-1.5 border px-3 py-2 sm:px-4 sm:py-2.5 rounded-xl transition font-semibold text-xs sm:text-sm shadow-md w-full sm:w-auto ${
              theme === 'light'
                ? 'bg-red-50 hover:bg-red-100 border-red-200 text-red-650 shadow-red-100/50'
                : 'bg-red-950/40 hover:bg-red-900/60 border-red-800 hover:border-red-500/50 text-red-400'
            }`}
          >
            <LogOut className={`w-3.5 h-3.5 sm:w-4 h-4 ${theme === 'light' ? 'text-red-650' : 'text-red-400'}`} />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className={`rounded-2xl p-1 mb-6 border flex gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar scroll-smooth whitespace-nowrap ${
        theme === 'light' ? 'bg-slate-100 border-slate-200' : 'bg-gray-800 border-gray-700'
      }`}>
        <button
          onClick={() => setActiveTab('chat')}
          className={`flex-1 flex-shrink-0 py-2.5 px-3 sm:py-3 sm:px-4 rounded-xl font-semibold transition relative text-xs sm:text-sm ${
            activeTab === 'chat' 
              ? theme === 'light'
                ? 'bg-white border border-slate-250 text-slate-900 shadow-sm'
                : 'bg-white/10 border border-white/25 text-white shadow-md backdrop-blur-sm' 
              : theme === 'light'
                ? 'text-slate-550 hover:bg-slate-200/50 hover:text-slate-800'
                : 'text-gray-400 hover:bg-gray-700'
          }`}
        >
          <div className="flex items-center justify-center gap-1.5 sm:gap-2">
            <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5" />
            <span>الدردشة</span>
            {unreadCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[10px] sm:text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                {unreadCount}
              </span>
            )}
          </div>
        </button>
        <button
          onClick={() => setActiveTab('orders')}
          className={`flex-1 flex-shrink-0 py-2.5 px-3 sm:py-3 sm:px-4 rounded-xl font-semibold transition text-xs sm:text-sm ${
            activeTab === 'orders' 
              ? theme === 'light'
                ? 'bg-white border border-slate-250 text-slate-900 shadow-sm'
                : 'bg-white/10 border border-white/25 text-white shadow-md backdrop-blur-sm' 
              : theme === 'light'
                ? 'text-slate-555 hover:bg-slate-200/50 hover:text-slate-800'
                : 'text-gray-400 hover:bg-gray-700'
          }`}
        >
          <div className="flex items-center justify-center gap-1.5 sm:gap-2">
            <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
            <span>حجوزاتي</span>
          </div>
        </button>
        <button
          onClick={() => setActiveTab('purchased')}
          className={`flex-1 flex-shrink-0 py-2.5 px-3 sm:py-3 sm:px-4 rounded-xl font-semibold transition text-xs sm:text-sm ${
            activeTab === 'purchased' 
              ? theme === 'light'
                ? 'bg-white border border-slate-250 text-slate-900 shadow-sm'
                : 'bg-white/10 border border-white/25 text-white shadow-md backdrop-blur-sm' 
              : theme === 'light'
                ? 'text-slate-555 hover:bg-slate-200/50 hover:text-slate-800'
                : 'text-gray-400 hover:bg-gray-700'
          }`}
        >
          <div className="flex items-center justify-center gap-1.5 sm:gap-2">
            <Package className="w-4 h-4 sm:w-5 sm:h-5" />
            <span>حجوزاتي المكتملة</span>
          </div>
        </button>
        <button
          onClick={() => setActiveTab('saved')}
          className={`flex-1 flex-shrink-0 py-2.5 px-3 sm:py-3 sm:px-4 rounded-xl font-semibold transition text-xs sm:text-sm ${
            activeTab === 'saved' 
              ? theme === 'light'
                ? 'bg-white border border-slate-250 text-slate-900 shadow-sm'
                : 'bg-white/10 border border-white/25 text-white shadow-md backdrop-blur-sm' 
              : theme === 'light'
                ? 'text-slate-555 hover:bg-slate-200/50 hover:text-slate-800'
                : 'text-gray-400 hover:bg-gray-700'
          }`}
        >
          <div className="flex items-center justify-center gap-1.5 sm:gap-2">
            <Bookmark className="w-4 h-4 sm:w-5 h-5" />
            <span>المحفوظات</span>
          </div>
        </button>
      </div>

      {/* Content */}
      {activeTab === 'chat' && (
        <div className="space-y-4">
          <div className={`rounded-2xl p-6 border ${
            theme === 'light' ? 'bg-slate-100 border-slate-200 text-slate-900 shadow-sm' : 'bg-gray-800 border-gray-700 text-white'
          }`}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold">الدردشة مع العيادة</h3>
              <button
                onClick={handleOpenChat}
                className={`px-4 py-2 rounded-xl font-semibold transition border shadow-md ${
                  theme === 'light'
                    ? 'bg-slate-900 text-white hover:bg-slate-850 border-slate-900 shadow-slate-900/10'
                    : 'bg-white/10 border border-white/25 text-white backdrop-blur-sm'
                }`}
              >
                فتح الدردشة
              </button>
            </div>
            
            {chatMessages.length === 0 ? (
              <div className={`text-center py-8 ${theme === 'light' ? 'text-slate-500' : 'text-gray-400'}`}>
                <MessageCircle className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p>لا توجد رسائل بعد</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {chatMessages.slice(-5).map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.sender === 'customer' ? 'justify-start' : 'justify-end'}`}
                  >
                    <div
                      className={`max-w-[80%] rounded-2xl p-3 border ${
                        msg.sender === 'customer'
                          ? theme === 'light'
                            ? 'bg-white text-slate-900 border-slate-200 shadow-sm'
                            : 'bg-white/15 text-white border-white/10 backdrop-blur-sm'
                          : theme === 'light'
                            ? 'bg-slate-200 text-slate-800 border-slate-350 shadow-sm'
                            : 'bg-gray-700 text-gray-200 border-transparent'
                      }`}
                    >
                      <p className="text-sm">{msg.text}</p>
                      <p className="text-xs opacity-70 mt-1">
                        {msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString('ar-SA', {
                          hour: '2-digit',
                          minute: '2-digit'
                        }) : ''}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className={`rounded-2xl p-8 text-center border ${
              theme === 'light' ? 'bg-slate-100 border-slate-200 text-slate-900' : 'bg-gray-800 border-gray-700 text-white'
            }`}>
              <ShoppingBag className="w-16 h-16 mx-auto mb-4 text-gray-600 opacity-60" />
              <p className={theme === 'light' ? 'text-slate-500' : 'text-gray-400'}>لا توجد حجوزات بعد</p>
            </div>
          ) : (
            orders.filter(order => order.customerEmail === user?.email).map((order) => (
              <div key={order.id} className={`rounded-2xl p-4 sm:p-6 border ${
                theme === 'light' ? 'bg-slate-100 border-slate-200 text-slate-900 shadow-sm' : 'bg-gray-800 border-gray-700 text-white'
              }`}>
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className={`font-bold text-lg ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>حجز #{String(order.id).slice(-6)}</h3>
                    <p className={`text-sm mt-1 ${theme === 'light' ? 'text-slate-500' : 'text-slate-200'}`}>
                      {getDetailedArabicDate(order.createdAt)}
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(order.status)}`}>
                    {getStatusText(order.status)}
                  </span>
                </div>

                <div className="space-y-2 mb-4">
                  {order.items && order.items.map((item, index) => {
                    const currentStock = flatProducts[item.id]?.quantity;
                    const hasStockDefined = currentStock !== undefined && currentStock !== null && String(currentStock).trim() !== '';
                    const isOutOfStock = hasStockDefined && Number(String(currentStock).trim()) <= 0;

                    return (
                      <div key={index} className={`flex items-center gap-3 p-3 rounded-xl border ${
                        theme === 'light' ? 'bg-white border-slate-200/60' : 'bg-gray-900/50 border-gray-800'
                      }`}>
                        <img src={item.image} alt={item.name} className="w-12 h-12 object-cover rounded-lg border border-transparent shadow-sm" />
                        <div className="flex-1">
                          <p className={`font-medium ${theme === 'light' ? 'text-slate-900' : 'text-white'} flex items-center flex-wrap gap-2`}>
                            <span>{item.name}</span>
                            {order.status === 'pending' && isOutOfStock && (
                              <span className="text-red-500 text-[10px] font-bold bg-red-500/10 border border-red-500/25 px-2 py-0.5 rounded-full">
                                غير متوفر حالياً (نفذت الكمية)
                              </span>
                            )}
                          </p>
                          <div className={`text-xs ${theme === 'light' ? 'text-slate-900' : 'text-gray-300'} mt-1.5 space-y-0.5`}>
                            {item.doctorName && (
                              <div className="flex items-center gap-2 flex-wrap">
                                <p className="font-bold text-emerald-650 dark:text-emerald-400">👨‍⚕️ د. {item.doctorName}</p>
                                {order.status === 'pending' && (
                                  <button
                                    onClick={() => navigate(`/product/${item.id}?from=orders&orderId=${order.id}`)}
                                    className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold transition border cursor-pointer ${
                                      theme === 'light'
                                        ? 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-300'
                                        : 'bg-white/5 hover:bg-white/10 text-slate-300 border-white/10'
                                    }`}
                                  >
                                    تغيير الطبيب/تعديل الحجز ✏️
                                  </button>
                                )}
                              </div>
                            )}
                            {item.days && <p>📅 الأيام: {item.days}</p>}
                            {item.timeFrom && <p>🕒 الساعات: {formatTime(item.timeFrom)} - {formatTime(item.timeTo)}</p>}
                          </div>
                          <p className={`text-sm sm:text-base font-bold ${theme === 'light' ? 'text-slate-800' : 'text-gray-300'} mt-1.5`}>
                            سعر الجلسة: <span className={`text-lg sm:text-2xl font-black ${theme === 'light' ? 'text-slate-950' : 'text-emerald-400'}`}>{Number(item.price).toLocaleString('en-US')} د.ع</span>
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {order.notes && (
                  <div className={`p-3 rounded-xl mb-4 border ${
                    theme === 'light' ? 'bg-white border-slate-200 text-slate-800' : 'bg-gray-900/50 border-gray-800 text-white'
                  }`}>
                    <p className={`text-xs ${theme === 'light' ? 'text-slate-400' : 'text-gray-400'}`}>ملاحظات:</p>
                    <p className="font-medium">{order.notes}</p>
                  </div>
                )}

                <div className={`flex flex-col sm:flex-row sm:items-center gap-3 justify-between mt-3 pt-3 border-t ${
                  theme === 'light' ? 'border-slate-200' : 'border-gray-700/50'
                }`}>
                   {order.status === 'completed' && order.sessionText ? (
                     <div 
                       className={`p-2.5 rounded-xl w-full sm:w-auto text-right border ${
                         theme === 'light' ? 'border-slate-200' : 'border-orange-500/20'
                       }`}
                       style={theme === 'light' ? { backgroundColor: '#ffffff' } : { backgroundColor: 'rgba(249, 115, 22, 0.1)' }}
                     >
                       <p className="text-orange-500 dark:text-orange-400 font-extrabold text-sm sm:text-base flex items-center gap-1.5 justify-center sm:justify-start">
                         <span>⏰ موعد الجلسة المثبت:</span>
                         <span>{order.sessionText}</span>
                       </p>
                     </div>
                   ) : (
                     <p className={`font-bold text-lg sm:text-xl ${theme === 'light' ? 'text-slate-955' : 'text-slate-200'}`}>الإجمالي: {Number(order.total).toLocaleString('en-US')} د.ع</p>
                   )}
                  <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                    {order.status !== 'completed' && (
                      <button
                        onClick={() => handleDeleteCustomerOrder(order.id)}
                        className={`flex items-center justify-center gap-1.5 border px-4 py-2.5 rounded-xl transition text-sm font-semibold cursor-pointer w-full sm:w-auto ${
                          theme === 'light'
                            ? 'bg-red-50 hover:bg-red-100 border-red-200 text-red-600'
                            : 'bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400'
                        }`}
                      >
                        <Trash2 className="w-4 h-4" />
                        <span>حذف الطلب</span>
                      </button>
                    )}
                    <button
                      onClick={() => {
                        setChatOrderId(order.id);
                        setShowChat(true);
                      }}
                      className={`flex items-center justify-center gap-1.5 border px-4 py-2.5 rounded-xl transition text-sm font-semibold w-full sm:w-auto cursor-pointer ${
                        theme === 'light'
                          ? 'bg-slate-900 hover:bg-slate-850 text-white border-slate-900 shadow-slate-900/10'
                          : 'bg-white/10 hover:bg-white/15 border border-white/20 text-white backdrop-blur-sm'
                      }`}
                    >
                      <MessageCircle className="w-4 h-4 text-slate-355" />
                      دردشة الطلب
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'purchased' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className={`rounded-2xl p-8 text-center border ${
              theme === 'light' ? 'bg-slate-100 border-slate-200 text-slate-900' : 'bg-gray-800 border-gray-700 text-white'
            }`}>
              <Package className="w-16 h-16 mx-auto mb-4 text-gray-655 opacity-60" />
              <p className={theme === 'light' ? 'text-slate-500' : 'text-gray-400'}>لا توجد حجوزات مكتملة بعد</p>
            </div>
          ) : (
            orders.filter(order => order.customerEmail === user?.email && order.status === 'completed').map((order) => (
              <div key={order.id} className={`rounded-2xl p-4 sm:p-6 border ${
                theme === 'light' ? 'bg-slate-100 border-slate-200 text-slate-900 shadow-sm' : 'bg-gray-800 border-gray-700 text-white'
              }`}>
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className={`font-bold text-lg ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>حجز #{String(order.id).slice(-6)}</h3>
                    <p className={`text-sm mt-1 ${theme === 'light' ? 'text-slate-500' : 'text-slate-200'}`}>
                      {getDetailedArabicDate(order.createdAt)}
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(order.status)}`}>
                    {getStatusText(order.status)}
                  </span>
                </div>

                <div className="space-y-2 mb-4">
                  {order.items && order.items.map((item, index) => {
                    const currentStock = flatProducts[item.id]?.quantity;
                    const hasStockDefined = currentStock !== undefined && currentStock !== null && String(currentStock).trim() !== '';
                    const isOutOfStock = hasStockDefined && Number(String(currentStock).trim()) <= 0;

                    return (
                      <div key={index} className={`flex items-center gap-3 p-3 rounded-xl border ${
                        theme === 'light' ? 'bg-white border-slate-200/60' : 'bg-gray-900/50 border-gray-800'
                      }`}>
                        <img src={item.image} alt={item.name} className="w-12 h-12 object-cover rounded-lg border border-transparent shadow-sm" />
                        <div className="flex-1">
                          <p className={`font-medium ${theme === 'light' ? 'text-slate-900' : 'text-white'} flex items-center flex-wrap gap-2`}>
                            <span>{item.name}</span>
                            {order.status === 'pending' && isOutOfStock && (
                              <span className="text-red-500 text-[10px] font-bold bg-red-500/10 border border-red-500/25 px-2 py-0.5 rounded-full">
                                غير متوفر حالياً (نفذت الكمية)
                              </span>
                            )}
                          </p>
                          <div className={`text-xs ${theme === 'light' ? 'text-slate-900' : 'text-gray-300'} mt-1.5 space-y-0.5`}>
                            {item.doctorName && <p className="font-bold text-emerald-650 dark:text-emerald-400">👨‍⚕️ د. {item.doctorName}</p>}
                            {item.days && <p>📅 الأيام: {item.days}</p>}
                            {item.timeFrom && <p>🕒 الساعات: {formatTime(item.timeFrom)} - {formatTime(item.timeTo)}</p>}
                          </div>
                          <p className={`text-xs sm:text-sm font-bold ${theme === 'light' ? 'text-slate-800' : 'text-gray-300'} mt-1.5`}>
                            سعر الجلسة: <span className={`text-sm sm:text-base font-extrabold ${theme === 'light' ? 'text-slate-950' : 'text-emerald-400'}`}>{Number(item.price).toLocaleString('en-US')} د.ع</span>
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {order.notes && (
                  <div className={`p-3 rounded-xl mb-4 border ${
                    theme === 'light' ? 'bg-white border-slate-200 text-slate-800' : 'bg-gray-900/50 border-gray-800 text-white'
                  }`}>
                    <p className={`text-xs ${theme === 'light' ? 'text-slate-400' : 'text-gray-400'}`}>ملاحظات:</p>
                    <p className="font-medium">{order.notes}</p>
                  </div>
                )}

                <div className={`flex flex-col sm:flex-row sm:items-center gap-3 justify-between mt-3 pt-3 border-t ${
                  theme === 'light' ? 'border-slate-200' : 'border-gray-700/50'
                }`}>
                   {order.status === 'completed' && order.sessionText ? (
                     <div 
                       className={`p-2.5 rounded-xl w-full sm:w-auto text-right border ${
                         theme === 'light' ? 'border-slate-200' : 'border-orange-500/20'
                       }`}
                       style={theme === 'light' ? { backgroundColor: '#ffffff' } : { backgroundColor: 'rgba(249, 115, 22, 0.1)' }}
                     >
                       <p className="text-orange-500 dark:text-orange-400 font-extrabold text-sm sm:text-base flex items-center gap-1.5 justify-center sm:justify-start">
                         <span>⏰ موعد الجلسة المثبت:</span>
                         <span>{order.sessionText}</span>
                       </p>
                     </div>
                   ) : (
                     <p className={`font-bold text-lg sm:text-xl ${theme === 'light' ? 'text-slate-955' : 'text-slate-200'}`}>الإجمالي: {Number(order.total).toLocaleString('en-US')} د.ع</p>
                   )}
                  <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                    {order.status !== 'completed' && (
                      <button
                        onClick={() => handleDeleteCustomerOrder(order.id)}
                        className={`flex items-center justify-center gap-1.5 border px-4 py-2.5 rounded-xl transition text-sm font-semibold cursor-pointer w-full sm:w-auto ${
                          theme === 'light'
                            ? 'bg-red-550 hover:bg-red-100 border-red-200 text-red-650'
                            : 'bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400'
                        }`}
                      >
                        <Trash2 className="w-4 h-4" />
                        <span>حذف الطلب</span>
                      </button>
                    )}
                    <button
                      onClick={() => {
                        setChatOrderId(order.id);
                        setShowChat(true);
                      }}
                      className={`flex items-center justify-center gap-1.5 border px-4 py-2.5 rounded-xl transition text-sm font-semibold w-full sm:w-auto cursor-pointer ${
                        theme === 'light'
                          ? 'bg-slate-900 hover:bg-slate-850 text-white border-slate-900 shadow-slate-900/10'
                          : 'bg-white/10 hover:bg-white/15 border border-white/20 text-white backdrop-blur-sm'
                      }`}
                    >
                      <MessageCircle className="w-4 h-4 text-slate-355" />
                      دردشة الطلب
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'saved' && (
        <div className="space-y-4 animate-fade-in text-right">
          {savedProducts.length === 0 ? (
            <div className={`rounded-2xl p-8 text-center border ${
              theme === 'light' ? 'bg-slate-100 border-slate-200 text-slate-900' : 'bg-gray-800 border-gray-700 text-white'
            }`}>
              <Bookmark className="w-16 h-16 mx-auto mb-4 text-gray-655 opacity-60" />
              <p className={theme === 'light' ? 'text-slate-505' : 'text-gray-400'}>لا توجد منتجات محفوظة بعد</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {savedProducts.map((product) => {
                const currentStock = flatProducts[product.id]?.quantity !== undefined ? flatProducts[product.id]?.quantity : product.quantity;
                const hasStockDefined = currentStock !== undefined && currentStock !== null && String(currentStock).trim() !== '';
                const isOutOfStock = hasStockDefined && Number(String(currentStock).trim()) <= 0;

                return (
                  <div key={product.id} className={`rounded-2xl overflow-hidden border transition transform hover:scale-[1.01] flex flex-col justify-between p-4 relative ${
                    theme === 'light'
                      ? 'bg-slate-100 border-slate-200 hover:border-slate-350 shadow-sm text-slate-900'
                      : 'bg-gray-800 border-gray-700 hover:border-white/30 text-white'
                  }`}>
                    {/* Remove Save Button */}
                    <button
                      onClick={() => toggleSaveProduct(product)}
                      className={`absolute top-4 left-4 z-10 p-2 rounded-full flex items-center justify-center backdrop-blur-sm transition hover:scale-110 active:scale-95 shadow-md cursor-pointer border ${
                        theme === 'light'
                          ? 'bg-white/80 hover:bg-white text-slate-800 border-slate-200'
                          : 'bg-black/60 text-white border-white/10'
                      }`}
                      title="إزالة من المحفوظات"
                    >
                      <Bookmark className={`w-4 h-4 ${theme === 'light' ? 'text-slate-800 fill-slate-800' : 'text-white fill-white'}`} />
                    </button>

                    <div 
                      onClick={() => navigate(`/product/${product.id}?from=saved`)}
                      className="flex gap-4 cursor-pointer hover:opacity-85 transition-all duration-200"
                    >
                      {isOutOfStock ? (
                        <div className="relative w-20 h-20 flex-shrink-0">
                          {product.image ? (
                            <img src={product.image} alt={product.name} className={`w-full h-full object-cover rounded-xl border ${theme === 'light' ? 'border-slate-200' : 'border-gray-700'}`} />
                          ) : (
                            <div className={`w-full h-full rounded-xl flex items-center justify-center border ${theme === 'light' ? 'bg-white border-slate-200' : 'bg-gray-900 border-gray-700'}`}>
                              <Package className={`w-8 h-8 ${theme === 'light' ? 'text-slate-400' : 'text-gray-700'}`} />
                            </div>
                          )}
                          <div className="absolute inset-0 bg-black/60 rounded-xl flex items-center justify-center z-10 backdrop-blur-[1px]">
                            <span className="text-[8px] bg-red-650 text-white font-black px-1.5 py-0.5 rounded-full border border-red-500 shadow-md">
                              نفذت الكمية
                            </span>
                          </div>
                        </div>
                      ) : product.image ? (
                        <img src={product.image} alt={product.name} className="w-20 h-20 object-cover rounded-xl border border-transparent shadow-sm flex-shrink-0" />
                      ) : (
                        <div className={`w-20 h-20 rounded-xl flex items-center justify-center border flex-shrink-0 ${theme === 'light' ? 'bg-white border-slate-200' : 'bg-gray-900 border-gray-700'}`}>
                           <Package className={`w-8 h-8 ${theme === 'light' ? 'text-slate-400' : 'text-gray-700'}`} />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <h4 className={`font-bold text-base truncate mb-1 ${theme === 'light' ? 'text-slate-905' : 'text-white'}`}>{product.name}</h4>
                        <p className={`text-xs mb-2 ${theme === 'light' ? 'text-slate-500' : 'text-slate-400'}`}>{product.category}</p>
                        <p className={`text-sm font-semibold ${theme === 'light' ? 'text-slate-900' : 'text-slate-200'}`}>{Number(product.price).toLocaleString('en-US')} د.ع</p>
                      </div>
                    </div>

                    <div className={`mt-4 pt-3 border-t flex gap-2 ${theme === 'light' ? 'border-slate-200' : 'border-gray-700/50'}`}>
                      <button
                        disabled={isOutOfStock}
                        onClick={() => {
                          if (isOutOfStock) return;
                          addToCart(product, product.sizes && product.sizes.length > 0 ? [product.sizes[0]] : ['قياس افتراضي']);
                          setShowCart(true);
                        }}
                        className={`flex-1 py-2.5 rounded-xl font-bold transition flex items-center justify-center gap-2 text-xs cursor-pointer border ${
                          isOutOfStock
                            ? 'bg-gray-800/20 border-gray-750 text-gray-500 cursor-not-allowed'
                            : theme === 'light'
                            ? 'bg-slate-900 hover:bg-slate-850 border-slate-900 text-white'
                            : 'bg-white/10 hover:bg-white/15 border border-white/20 text-white'
                        }`}
                      >
                        <ShoppingCart className="w-4 h-4" />
                        <span>{isOutOfStock ? 'غير متوفر' : 'حجز موعد جلسة'}</span>
                      </button>
                      <button
                        onClick={() => navigate(`/product/${product.id}?from=saved`)}
                        className={`flex-1 py-2.5 rounded-xl transition text-xs font-semibold cursor-pointer border ${
                          theme === 'light'
                            ? 'bg-white hover:bg-slate-50 border-slate-200 text-slate-800 shadow-sm'
                            : 'bg-gray-950/40 hover:bg-gray-950/70 border border-gray-700 text-slate-350'
                        }`}
                      >
                        حجز موعد
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {selectedDetailProduct && (() => {
        const detailStock = flatProducts[selectedDetailProduct.id]?.quantity !== undefined ? flatProducts[selectedDetailProduct.id]?.quantity : selectedDetailProduct.quantity;
        const hasDetailStockDefined = detailStock !== undefined && detailStock !== null && String(detailStock).trim() !== '';
        const isDetailOutOfStock = hasDetailStockDefined && Number(String(detailStock).trim()) <= 0;

        return (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in" dir="rtl">
            <div className={`rounded-3xl shadow-2xl max-w-lg w-full p-6 sm:p-8 border relative ${
              theme === 'light' ? 'bg-white border-slate-250 text-slate-900' : 'bg-gray-850 border-gray-700 text-white'
            }`}>
              {/* Close Button */}
              <button
                onClick={() => setSelectedDetailProduct(null)}
                className={`absolute top-4 left-4 p-2 rounded-full transition cursor-pointer border ${
                  theme === 'light'
                    ? 'bg-slate-100 hover:bg-slate-200 text-slate-705 border-slate-200'
                    : 'bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white border-white/10'
                }`}
                title="إغلاق"
              >
                <XCircle className="w-5 h-5" />
              </button>

              {/* Modal Content */}
              <div className="text-right">
                {/* Product Title */}
                <h3 className={`text-xl sm:text-2xl font-bold mb-4 pr-8 leading-tight ${theme === 'light' ? 'text-slate-905' : 'text-white'}`}>{selectedDetailProduct.name}</h3>

                {/* Product Image */}
                {selectedDetailProduct.image ? (
                  <img
                    src={selectedDetailProduct.image}
                    alt={selectedDetailProduct.name}
                    className={`w-full h-52 sm:h-64 object-cover rounded-2xl mb-5 border ${theme === 'light' ? 'border-slate-200' : 'border-gray-750'}`}
                  />
                ) : (
                  <div className={`w-full h-52 sm:h-64 rounded-2xl flex items-center justify-center mb-5 border ${theme === 'light' ? 'bg-slate-50 border-slate-200' : 'bg-gray-900 border-gray-750'}`}>
                    <Package className={`w-16 h-16 ${theme === 'light' ? 'text-slate-400' : 'text-gray-700'}`} />
                  </div>
                )}

                {/* Details & Description */}
                <div className="space-y-4 mb-6 max-h-[30vh] overflow-y-auto pr-1 no-scrollbar">
                  <div className={`flex justify-between items-center p-2.5 rounded-xl border ${
                    theme === 'light' ? 'bg-slate-50 border-slate-200' : 'bg-gray-900/30 border-white/5'
                  }`}>
                    <div>
                      <span className={`text-[10px] block mb-0.5 ${theme === 'light' ? 'text-slate-505' : 'text-gray-400'}`}>التصنيف:</span>
                      <span className="bg-gradient-to-r from-slate-500 to-slate-700 text-white px-3 py-1 rounded-full text-xs font-bold shadow-sm inline-block">
                        {selectedDetailProduct.category}
                      </span>
                    </div>

                    <div className="text-left">
                      <span className={`text-[10px] block mb-0.5 ${theme === 'light' ? 'text-slate-505' : 'text-gray-400'}`}>السعر:</span>
                      <span className={`text-lg sm:text-xl font-bold ${
                        theme === 'light'
                          ? 'text-slate-900'
                          : 'bg-gradient-to-r from-slate-200 to-slate-400 bg-clip-text text-transparent'
                      }`}>
                        {Number(selectedDetailProduct.price).toLocaleString('en-US')} د.ع
                      </span>
                    </div>
                  </div>

                  {isDetailOutOfStock && (
                    <div className="mt-3 text-right">
                      <span className="bg-red-500/10 border border-red-500/25 text-red-500 px-3 py-1 rounded-full text-xs font-bold animate-pulse inline-block">
                        نفذت الكمية (غير متوفر)
                      </span>
                    </div>
                  )}

                  {selectedDetailProduct.description && (
                    <div>
                      <span className={`text-[11px] block mb-1 font-semibold ${theme === 'light' ? 'text-slate-600' : 'text-gray-400'}`}>تفاصيل الخدمة:</span>
                      <p className={`text-xs sm:text-sm leading-relaxed p-4 rounded-xl border ${
                        theme === 'light'
                          ? 'bg-slate-50 text-slate-700 border-slate-250'
                          : 'bg-gray-900/40 text-slate-300 border-gray-750'
                      }`}>
                        {selectedDetailProduct.description}
                      </p>
                    </div>
                  )}

                  {/* معلومات الطبيب والمواعيد */}
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className={`p-3 rounded-xl border ${theme === 'light' ? 'bg-slate-50 border-slate-205' : 'bg-gray-900/40 border-gray-750'}`}>
                      <span className="text-gray-450 block mb-0.5">الطبيب المعالج:</span>
                      <span className="font-bold text-white">د. {selectedDetailProduct.doctorName || 'المختص'}</span>
                    </div>
                    <div className={`p-3 rounded-xl border ${theme === 'light' ? 'bg-slate-50 border-slate-205' : 'bg-gray-900/40 border-gray-750'}`}>
                      <span className="text-gray-450 block mb-0.5">أيام التواجد:</span>
                      <span className="font-bold text-white">{selectedDetailProduct.days || 'طيلة أيام الأسبوع'}</span>
                    </div>
                    <div className="col-span-2 p-3 rounded-xl border bg-gray-900/40 border-gray-750">
                      <span className="text-gray-450 block mb-0.5">أوقات العمل والدوام:</span>
                      <span className="font-bold text-white">من الساعة {formatTime(selectedDetailProduct.timeFrom) || '9:00 صباحاً'} إلى {formatTime(selectedDetailProduct.timeTo) || '5:00 مساءً'}</span>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className={`flex gap-2.5 pt-4 border-t ${theme === 'light' ? 'border-slate-200' : 'border-gray-700/50'}`}>
                  <button
                    disabled={isDetailOutOfStock}
                    onClick={() => {
                      if (isDetailOutOfStock) return;
                      addToCart(
                        selectedDetailProduct,
                        ['بدون قياس']
                      );
                      alert('تمت إضافة الجلسة إلى قائمة الحجوزات بنجاح!');
                      setSelectedDetailProduct(null);
                      setShowCart(true);
                    }}
                    className={`flex-1 py-3 rounded-xl font-bold transition flex items-center justify-center gap-2 text-xs cursor-pointer border ${
                      isDetailOutOfStock
                        ? 'bg-gray-800/20 border-gray-750 text-gray-500 cursor-not-allowed'
                        : theme === 'light'
                        ? 'bg-slate-900 hover:bg-slate-850 border-slate-900 shadow-slate-900/10 text-white'
                        : 'bg-white/10 hover:bg-white/15 border border-white/20 text-white'
                    }`}
                  >
                    <Calendar className="w-4 h-4 text-slate-300" />
                    <span>{isDetailOutOfStock ? 'غير متوفرة حالياً' : 'احجز الجلسة الآن'}</span>
                  </button>
                  <button
                    onClick={() => setSelectedDetailProduct(null)}
                    className={`px-6 py-3 rounded-xl font-bold transition text-xs cursor-pointer border ${
                      theme === 'light'
                        ? 'bg-slate-100 hover:bg-slate-200 text-slate-755 border-slate-200'
                        : 'bg-gray-700 hover:bg-gray-650 text-slate-350 hover:text-white border-white/5'
                    }`}
                  >
                    إغلاق
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
