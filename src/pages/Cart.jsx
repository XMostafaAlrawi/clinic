import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { Trash2, Calendar, MessageCircle, CheckCircle, Home, User, Bookmark, Sun, Moon, Gem, ShoppingBag } from 'lucide-react';

export default function Cart() {
  const { user, cart, removeFromCart, cartTotal, cartNotes, setCartNotes, setShowChat, completeOrder, theme, setTheme, savedProducts, isAdmin, chatMessages } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!isAdmin && chatMessages && chatMessages.length > 0) {
      const unread = chatMessages.filter(m => m.sender === 'admin' && !m.read).length;
      setUnreadCount(unread);
    }
  }, [chatMessages, isAdmin]);

  const formatPrice = (price) => {
    return price.toLocaleString('en-US');
  };

  const handleCompleteOrder = async () => {
    setLoading(true);
    try {
      const res = await completeOrder();
      if (res && res.success) {
        setOrderSuccess(true);
        setTimeout(() => {
          setOrderSuccess(false);
          navigate('/dashboard?tab=orders');
        }, 3000);
      }
    } catch (error) {
      console.error('Error completing order:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className={`min-h-screen flex items-center justify-center pb-24 ${
        theme === 'light' ? 'bg-emerald-950 text-white' : 'bg-gradient-to-br from-emerald-950 via-slate-900 to-emerald-950 text-white'
      }`} dir="rtl">
        <div className={`text-center rounded-3xl shadow-2xl p-12 max-w-md mx-4 border ${
          theme === 'light' ? 'bg-slate-100 border-slate-200 text-slate-900 shadow-sm' : 'bg-gray-850 border-gray-700 text-white'
        }`}>
          <div className={`inline-block p-6 rounded-full mb-6 border ${
            theme === 'light' ? 'bg-white border-slate-200' : 'bg-white/5 border-white/10 backdrop-blur-sm'
          }`}>
            <ShoppingBag className={`w-16 h-16 ${theme === 'light' ? 'text-slate-500' : 'text-slate-350'}`} />
          </div>
          <h2 className={`text-2xl font-bold mb-4 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>يجب تسجيل الدخول لعرض الحجوزات</h2>
          <button
            onClick={() => navigate('/login')}
            className={`px-8 py-4 rounded-full font-semibold transition transform hover:scale-105 shadow-lg ${
              theme === 'light'
                ? 'bg-slate-900 hover:bg-slate-850 text-white border border-slate-900'
                : 'bg-white/10 hover:bg-white/15 border border-white/20 text-white backdrop-blur-sm'
            }`}
          >
            تسجيل الدخول
          </button>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className={`min-h-screen flex items-center justify-center pb-24 ${
        theme === 'light' ? 'bg-emerald-950 text-white' : 'bg-gradient-to-br from-emerald-950 via-slate-900 to-emerald-950 text-white'
      }`} dir="rtl">
        <div className={`text-center rounded-3xl shadow-2xl p-12 max-w-md mx-4 border ${
          theme === 'light' ? 'bg-slate-100 border-slate-200 text-slate-900 shadow-sm' : 'bg-gray-850 border-gray-700 text-white'
        }`}>
          <div className={`inline-block p-6 rounded-full mb-6 border ${
            theme === 'light' ? 'bg-white border-slate-200' : 'bg-white/5 border-white/10 backdrop-blur-sm'
          }`}>
            <ShoppingBag className={`w-16 h-16 ${theme === 'light' ? 'text-slate-500' : 'text-slate-350'}`} />
          </div>
          <h2 className={`text-2xl font-bold mb-4 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>قائمة الحجوزات فارغة</h2>
          <button
            onClick={() => navigate('/products')}
            className={`px-8 py-4 rounded-full font-semibold transition transform hover:scale-105 shadow-lg ${
              theme === 'light'
                ? 'bg-slate-900 hover:bg-slate-850 text-white border border-slate-900'
                : 'bg-white/10 hover:bg-white/15 border border-white/20 text-white backdrop-blur-sm'
            }`}
          >
            تصفح الخدمات
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      theme === 'light'
        ? 'bg-emerald-950 text-white'
        : 'bg-gradient-to-br from-gray-900 via-slate-900 to-gray-900 text-white'
    }`} dir="rtl">
      {/* Header */}
      <header className={`shadow-xl sticky top-0 z-40 border-b border-emerald-900/40 transition-colors duration-300 ${
        theme === 'light'
          ? 'bg-emerald-950'
          : 'bg-emerald-950/90 backdrop-blur-lg'
      }`}>
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-center items-center relative min-h-[112px] sm:min-h-[140px]">
          
          {/* العمود الأول (يمين في RTL): أزرار الحساب ووضع المود */}
          <div className="absolute right-6 sm:right-10 top-1/2 -translate-y-1/2 flex flex-col items-center gap-2 z-10">
            {/* زر تغيير الوضع (داكن / مضيء) في الأعلى */}
            <button
              onClick={() => setTheme(prev => prev === 'light' ? 'dark' : 'light')}
              className="flex items-center justify-center bg-gray-800 hover:bg-gray-700 border border-gray-700 hover:border-white/50 w-10 h-10 rounded-full transition text-white shadow-lg cursor-pointer"
              title={theme === 'light' ? 'تفعيل الوضع الداكن' : 'تفعيل الوضع المضيء'}
            >
              {theme === 'light' ? <Moon className="w-4.5 h-4.5 text-slate-200" /> : <Sun className="w-4.5 h-4.5 text-slate-200" />}
            </button>

            {/* زر الحساب في الأسفل */}
            {user ? (
              !isAdmin ? (
                <Link
                  to="/dashboard"
                  className="relative flex items-center justify-center bg-gray-800 hover:bg-gray-700 border border-gray-700 hover:border-white/50 w-10 h-10 rounded-full transition"
                  title="حسابي"
                >
                  <User className="w-4.5 h-4.5 text-white" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                      {unreadCount}
                    </span>
                  )}
                </Link>
              ) : null
            ) : (
              <Link
                to="/login"
                className="flex items-center justify-center bg-gray-800 hover:bg-gray-700 border border-gray-700 hover:border-white/50 w-10 h-10 rounded-full transition text-white shadow-lg hover:scale-110"
                title="تسجيل الدخول / إنشاء حساب"
              >
                <User className="w-4.5 h-4.5 text-slate-200" />
              </Link>
            )}
          </div>

          {/* العمود الثاني (وسط): لوجو العيادة واسمها */}
          <div className="flex flex-col justify-center items-center text-center px-20 sm:px-32">
            <Link to="/products" className="flex flex-col items-center">
              <img
                src="/diamond.png"
                alt="Clinic Logo"
                className="w-16 h-auto sm:w-28 h-auto object-contain transition-all hover:scale-105"
              />
              <div className="mt-1 sm:mt-1.5 w-full">
                <div className="flex items-center gap-1 sm:gap-2 justify-center mb-0.5 w-full">
                  <div className="h-[1px] bg-gradient-to-r from-transparent via-slate-600 to-slate-400 w-4 sm:w-16 md:w-24 flex-1"></div>
                  <Gem className="w-5 h-5 sm:w-6 h-6 text-slate-300 flex-shrink-0" />
                  <h1 className="text-[14px] sm:text-xl md:text-2xl font-bold tracking-wider animate-shimmer select-none drop-shadow-[0_2px_10px_rgba(255,255,255,0.15)] whitespace-nowrap text-white">
                    عيادة الاحلام التخصصية
                  </h1>
                  <Gem className="w-5 h-5 sm:w-6 h-6 text-slate-300 flex-shrink-0" />
                  <div className="h-[1px] bg-gradient-to-l from-transparent via-slate-600 to-slate-400 w-4 sm:w-16 md:w-24 flex-1"></div>
                </div>
                <p className="text-[10px] sm:text-sm md:text-base text-slate-400 tracking-wider font-light whitespace-nowrap">
                  حجز موثوق وتواصل مباشر مع الطبيب المختص لرعاية أفضل واحترافية عالية
                </p>
              </div>
            </Link>
          </div>

          {/* العمود الثالث (يسار في RTL): المحفوظات والسلة */}
          <div className="absolute left-6 sm:left-10 top-1/2 -translate-y-1/2 flex flex-col items-center gap-2 z-10">
            {/* زر المحفوظات في الأعلى */}
            {user && !isAdmin && (
              <Link
                to="/dashboard?tab=saved"
                className="relative flex items-center justify-center bg-gray-800 hover:bg-gray-700 border border-gray-700 hover:border-white/50 w-10 h-10 rounded-full transition text-white shadow-lg cursor-pointer"
                title="المحفوظات"
              >
                <Bookmark className="w-4.5 h-4.5 text-white" />
                {savedProducts && savedProducts.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-emerald-500 text-white text-[9px] w-[16px] h-[16px] rounded-full flex items-center justify-center font-bold shadow-md">
                    {savedProducts.length}
                  </span>
                )}
              </Link>
            )}

            {/* زر المواعيد في الأسفل */}
            <Link
              to="/cart"
              className="relative flex items-center justify-center bg-gray-800 hover:bg-gray-700 border border-gray-700 hover:border-white/50 w-10 h-10 rounded-full transition group"
              title="المواعيد المحددة"
            >
              <Calendar className="w-4.5 h-4.5 text-white group-hover:scale-110 transition-transform" />
              {cart && cart.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-xs w-[22px] h-[22px] rounded-full flex items-center justify-center font-bold shadow-lg shadow-red-500/30 animate-pulse">
                  {cart.length}
                </span>
              )}
            </Link>
          </div>

        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-8 pb-32">
        <h2 className={`text-3xl font-bold mb-8 ${theme === 'light' ? 'text-white' : 'text-white'}`}>قائمة الحجوزات</h2>

        {/* Cart Items */}
        <div className="space-y-4 mb-8">
          {cart.map(item => (
            <div
              key={item.cartId}
              className={`rounded-2xl shadow-xl p-4 sm:p-6 flex flex-col sm:flex-row items-center sm:items-stretch gap-4 sm:gap-6 hover:shadow-2xl transition-shadow duration-300 border ${
                theme === 'light'
                  ? 'bg-slate-100 border-slate-200/80 text-slate-900 hover:border-slate-350 shadow-sm'
                  : 'bg-gray-800 border-gray-700 text-white'
              }`}
            >
              <img
                src={item.image}
                alt={item.name || 'صورة المنتج'}
                className="w-full sm:w-28 h-40 sm:h-28 object-cover rounded-2xl shadow-md animate-fade-in animate-fade-in"
              />
              <div className="flex-1 text-center sm:text-right flex flex-col justify-center">
                <h3 className={`font-bold text-lg mb-1 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>{item.name}</h3>
                {item.doctorName && (
                  <div className="flex flex-col items-start gap-1 mb-2">
                    <span className={`px-3 py-1 rounded-full text-sm font-semibold border ${
                      theme === 'light' ? 'bg-white text-slate-650 border-slate-200' : 'bg-white/10 text-slate-300'
                    }`}>
                      👨‍⚕️ الدكتور: {item.doctorName}
                    </span>
                    {item.days && (
                      <span className={`text-xs ${theme === 'light' ? 'text-slate-500' : 'text-gray-400'}`}>
                        📅 التواجد: {item.days} {item.timeFrom && ` | 🕒 ${item.timeFrom} - ${item.timeTo}`}
                      </span>
                    )}
                  </div>
                )}
                <p className={`font-bold text-lg sm:hidden ${theme === 'light' ? 'text-slate-900' : 'text-slate-200'}`}>
                  {formatPrice(item.price)} د.ع
                </p>
              </div>
              <div className="hidden sm:flex flex-col justify-center text-left">
                <p className={`font-bold text-xl ${
                  theme === 'light'
                    ? 'text-slate-950'
                    : 'bg-gradient-to-r from-slate-200 to-slate-400 bg-clip-text text-transparent'
                }`}>
                  {formatPrice(item.price)} د.ع
                </p>
                <p className={`text-sm ${theme === 'light' ? 'text-slate-500' : 'text-gray-400'}`}>حجز خدمة</p>
              </div>
              <div className={`flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end border-t sm:border-0 pt-4 sm:pt-0 ${
                theme === 'light' ? 'border-slate-200' : 'border-gray-700'
              }`}>
                <div className="sm:hidden text-right">
                  <p className={`font-bold text-lg ${
                    theme === 'light'
                      ? 'text-slate-950'
                      : 'bg-gradient-to-r from-slate-200 to-slate-400 bg-clip-text text-transparent'
                  }`}>
                    {formatPrice(item.price)} د.ع
                  </p>
                  <p className={`text-xs ${theme === 'light' ? 'text-slate-500' : 'text-gray-400'}`}>حجز خدمة</p>
                </div>
                <button
                  onClick={() => removeFromCart(item.cartId)}
                  className={`transition p-3 rounded-full border ${
                    theme === 'light'
                      ? 'bg-red-50 hover:bg-red-100 text-red-600 border-red-200'
                      : 'bg-red-900/50 hover:bg-red-800 text-red-400 border-red-700'
                  }`}
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className={`rounded-2xl shadow-xl p-5 sm:p-8 border ${
          theme === 'light'
            ? 'bg-slate-100 border-slate-200 text-slate-900 shadow-sm'
            : 'bg-gray-800 border-gray-700 text-white'
        }`}>
          <div className="flex justify-between items-center mb-4">
            <span className={`${theme === 'light' ? 'text-slate-600' : 'text-gray-300'} font-medium`}>تكلفة الخدمات</span>
            <span className={`font-bold ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>{formatPrice(cartTotal)} د.ع</span>
          </div>
          <div className={`border-t-2 pt-6 flex justify-between items-center ${
            theme === 'light' ? 'border-slate-200' : 'border-gray-700'
          }`}>
            <span className={`text-2xl font-bold ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>الإجمالي</span>
            <span className={`text-3xl font-bold ${
              theme === 'light'
                ? 'text-slate-950'
                : 'bg-gradient-to-r from-slate-200 to-slate-400 bg-clip-text text-transparent'
            }`}>
              {formatPrice(cartTotal)} د.ع
            </span>
          </div>
          <button
            onClick={handleCompleteOrder}
            disabled={loading}
            className={`w-full mt-8 py-4 rounded-2xl font-bold transition transform hover:scale-[1.02] shadow-xl disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none ${
              theme === 'light'
                ? 'bg-slate-900 hover:bg-slate-850 text-white border border-slate-900 shadow-slate-900/10'
                : 'bg-white/10 hover:bg-white/15 border border-white/20 text-white backdrop-blur-sm'
            }`}
          >
            {loading ? 'جاري إرسال طلب الحجز...' : 'تأكيد وإرسال الحجز'}
          </button>
          
          {orderSuccess && (
            <div className="mt-4 bg-green-500/20 border border-green-500 text-green-400 p-4 rounded-xl flex items-center gap-3">
              <CheckCircle className="w-6 h-6" />
              <p>تم إرسال طلب الحجز بنجاح! سيتم التواصل معك قريباً لتأكيد الموعد.</p>
            </div>
          )}
        </div>

        {/* Notes Section */}
        <div className={`rounded-2xl shadow-xl p-5 sm:p-6 border mt-6 ${
          theme === 'light'
            ? 'bg-slate-100 border-slate-200 text-slate-900 shadow-sm'
            : 'bg-gray-800 border-gray-700 text-white'
        }`}>
          <h3 className={`text-xl font-bold mb-4 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>ملاحظات وتفضيلات الحجز</h3>
          <textarea
            value={cartNotes}
            onChange={(e) => setCartNotes(e.target.value)}
            placeholder="أضف تفضيلات خاصة لحجزك (مثلاً الأوقات المفضلة للاتصال)..."
            className={`w-full px-4 py-3 rounded-xl border transition resize-none h-32 ${
              theme === 'light'
                ? 'bg-white text-slate-900 border-slate-300 focus:border-slate-500 focus:ring-1 focus:ring-slate-200'
                : 'bg-gray-700 text-white border-gray-650 focus:border-white/40 focus:ring-2 focus:ring-white/10'
            }`}
          />
        </div>

        {/* Chat Button */}
        <button
          onClick={() => setShowChat(true)}
          className={`fixed bottom-24 left-4 p-4 rounded-full shadow-xl transition transform hover:scale-110 z-40 backdrop-blur-md border ${
            theme === 'light'
              ? 'bg-white text-slate-800 border-slate-200 shadow-slate-200/50 hover:bg-slate-50'
              : 'bg-white/10 hover:bg-white/15 border border-white/20 text-white'
          }`}
        >
          <MessageCircle className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
}
