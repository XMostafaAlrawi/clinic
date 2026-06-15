import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Trash2, Clock, X, CheckCircle, MessageCircle, Calendar } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function CartDrawer() {
  const {
    user,
    cart,
    removeFromCart,
    cartTotal,
    cartNotes,
    setCartNotes,
    setShowChat,
    completeOrder,
    theme,
    showCart,
    setShowCart
  } = useAuth();

  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);

  // Close drawer on escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setShowCart(false);
      }
    };
    if (showCart) {
      window.addEventListener('keydown', handleKeyDown);
      // Disable body scroll when drawer is open
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [showCart, setShowCart]);

  const formatPrice = (price) => {
    return Number(price).toLocaleString('en-US');
  };

  const handleCompleteOrder = async () => {
    setLoading(true);
    try {
      await completeOrder();
      setOrderSuccess(true);
      setTimeout(() => {
        setOrderSuccess(false);
        setShowCart(false);
      }, 3000);
    } catch (error) {
      console.error('Error completing order:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!showCart) return null;

  if (!user) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4" dir="rtl">
        {/* Backdrop overlay */}
        <div
          onClick={() => setShowCart(false)}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300 animate-fade-in"
        />

        {/* Centered Dialog Box */}
        <div
          className={`relative w-full max-w-sm rounded-3xl shadow-2xl p-6 border text-center z-50 transform scale-100 transition-all duration-300 animate-fade-in ${
            theme === 'light'
              ? 'bg-white border-slate-200 text-slate-900'
              : 'bg-gradient-to-br from-gray-900 via-slate-900 to-gray-900 border-gray-850 text-white'
          }`}
        >
          {/* Calendar Icon */}
          <div className="flex justify-center mb-5">
            <div className={`p-4 rounded-full border ${
              theme === 'light' ? 'bg-emerald-50 border-emerald-100 text-emerald-600' : 'bg-white/5 border-white/10 text-slate-300'
            }`}>
              <Calendar className="w-10 h-10" />
            </div>
          </div>

          <h3 className="text-xl font-bold mb-2">تسجيل الدخول مطلوب</h3>
          <p className={`text-xs mb-6 px-4 leading-relaxed ${theme === 'light' ? 'text-slate-500' : 'text-gray-450'}`}>
            الرجاء تسجيل الدخول أو إنشاء حساب جديد لتتمكن من حجز الجلسات ومتابعة مواعيدك الطبية المحددة.
          </p>

          <div className="flex flex-col gap-3">
            {/* تسجيل دخول button */}
            <button
              onClick={() => {
                setShowCart(false);
                navigate('/login');
              }}
              className={`py-3.5 rounded-xl font-black text-sm transition transform hover:scale-[1.02] shadow-md cursor-pointer ${
                theme === 'light'
                  ? 'bg-slate-900 hover:bg-slate-850 text-white shadow-slate-900/10'
                  : 'bg-white/10 hover:bg-white/15 border border-white/20 text-white'
              }`}
            >
              تسجيل دخول
            </button>

            {/* إنشاء حساب button */}
            <button
              onClick={() => {
                setShowCart(false);
                navigate('/login?register=true');
              }}
              className={`py-3.5 rounded-xl font-black text-sm transition border transform hover:scale-[1.02] shadow-sm cursor-pointer ${
                theme === 'light'
                  ? 'bg-slate-105 hover:bg-slate-200 text-slate-800 border-slate-200'
                  : 'bg-gray-800 hover:bg-gray-750 text-white border-gray-700'
              }`}
            >
              إنشاء حساب جديد
            </button>

            {/* خط فاصل */}
            <div className={`h-[1px] my-1 ${theme === 'light' ? 'bg-slate-150' : 'bg-gray-800'}`}></div>

            {/* زر خروج (إغلاق) */}
            <button
              onClick={() => setShowCart(false)}
              className={`py-3 rounded-xl font-bold text-sm transition cursor-pointer border ${
                theme === 'light'
                  ? 'bg-red-50 hover:bg-red-100 text-red-650 border-red-200 shadow-sm'
                  : 'bg-red-950/30 hover:bg-red-900/40 text-red-400 border-red-900/45'
              }`}
            >
              خروج
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex" dir="rtl">
      {/* Backdrop overlay */}
      <div
        onClick={() => setShowCart(false)}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300 animate-fade-in"
      />

      {/* Drawer panel */}
      <div
        className={`fixed top-0 bottom-0 left-0 w-full max-w-md z-50 flex flex-col justify-between shadow-2xl transition-transform duration-300 ease-out transform translate-x-0 ${
          theme === 'light'
            ? 'bg-white text-slate-900 border-r border-slate-200'
            : 'bg-gradient-to-b from-gray-900 via-slate-900 to-gray-900 text-white border-r border-gray-800'
        }`}
      >
        {/* Header */}
        <div className={`p-5 flex items-center justify-between border-b ${
          theme === 'light' ? 'border-slate-200' : 'border-gray-800'
        }`}>
          <div className="flex items-center gap-2">
            <Calendar className={`w-5 h-5 ${theme === 'light' ? 'text-slate-800' : 'text-slate-300'}`} />
            <h2 className="text-lg font-bold">قائمة الحجوزات</h2>
            {cart.length > 0 && (
              <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                theme === 'light' ? 'bg-slate-200 text-slate-800' : 'bg-white/10 text-white'
              }`}>
                {cart.length}
              </span>
            )}
          </div>
          <button
            onClick={() => setShowCart(false)}
            className={`p-1.5 rounded-xl transition border cursor-pointer ${
              theme === 'light'
                ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
                : 'bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white border-white/10'
            }`}
            title="إغلاق"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 no-scrollbar">
          {orderSuccess ? (
            <div className="flex flex-col items-center justify-center py-20 text-center animate-fade-in">
              <div className="inline-block p-4 rounded-full bg-green-500/20 border border-green-500 text-green-500 mb-4 animate-bounce">
                <CheckCircle className="w-12 h-12" />
              </div>
              <h3 className="text-xl font-bold mb-2">تم إرسال طلب الحجز بنجاح!</h3>
              <p className={`text-sm ${theme === 'light' ? 'text-slate-500' : 'text-gray-400'}`}>سيتم التواصل معك قريباً لتأكيد موعد الجلسة والعيادة.</p>
            </div>
          ) : cart.length === 0 ? (
            <div className="text-center py-16 flex flex-col items-center justify-center space-y-5 animate-fade-in">
              <div className={`p-5 rounded-full border ${
                theme === 'light' ? 'bg-slate-100 border-slate-200' : 'bg-white/5 border-white/10'
              }`}>
                <Clock className={`w-12 h-12 ${theme === 'light' ? 'text-slate-400' : 'text-slate-400'}`} />
              </div>
              <div>
                <h3 className="text-lg font-bold mb-1">الحجوزات فارغة</h3>
                <p className={`text-xs ${theme === 'light' ? 'text-slate-500' : 'text-gray-400'}`}>لم تقم بإضافة أي خدمات للقائمة بعد.</p>
              </div>
              <button
                onClick={() => setShowCart(false)}
                className={`w-full py-3 rounded-xl font-bold transition transform hover:scale-[1.02] border ${
                  theme === 'light'
                    ? 'bg-slate-900 hover:bg-slate-850 text-white border-slate-900'
                    : 'bg-white/10 hover:bg-white/15 border border-white/20 text-white'
                }`}
              >
                تصفح الخدمات
              </button>
            </div>
          ) : (
            <>
              {/* Cart Items List */}
              <div className="space-y-3">
                {cart.map((item) => (
                  <div
                    key={item.cartId}
                    className={`rounded-xl p-3 flex gap-3 items-center border ${
                      theme === 'light'
                        ? 'bg-slate-100 border-slate-200/80 text-slate-900 shadow-sm'
                        : 'bg-gray-850 border-gray-800/80 text-white'
                    }`}
                  >
                    <div 
                      onClick={() => {
                        setShowCart(false);
                        navigate(`/product/${item.id}?from=cart`);
                      }}
                      className="flex-1 flex gap-3 items-center min-w-0 cursor-pointer hover:opacity-85 transition-opacity"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-16 h-16 object-cover rounded-lg border border-transparent"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-sm truncate">{item.name}</h4>
                        {item.doctorName && (
                          <p className={`text-[10px] mt-0.5 font-medium ${theme === 'light' ? 'text-slate-550' : 'text-slate-350'}`}>
                            🩺 الدكتور: {item.doctorName}
                          </p>
                        )}
                        {item.days && (
                          <p className={`text-[10px] mt-0.5 font-medium ${theme === 'light' ? 'text-slate-550' : 'text-slate-350'}`}>
                            📅 الأيام: {item.days}
                          </p>
                        )}
                        <p className={`text-xs font-black mt-1 ${theme === 'light' ? 'text-slate-900' : 'text-slate-200'}`}>
                          {formatPrice(item.price)} د.ع
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => removeFromCart(item.cartId)}
                      className={`transition p-2 rounded-lg border ${
                        theme === 'light'
                          ? 'bg-red-50 hover:bg-red-100 text-red-650 border-red-200'
                          : 'bg-red-900/40 hover:bg-red-800 text-red-400 border-red-700/50'
                      }`}
                      title="حذف"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Notes Section */}
              <div className={`rounded-xl p-4 border mt-4 ${
                theme === 'light' ? 'bg-slate-100 border-slate-200' : 'bg-gray-850 border-gray-800'
              }`}>
                <h3 className="text-xs font-bold mb-2">ملاحظات وتفضيلات الحجز</h3>
                <textarea
                  value={cartNotes}
                  onChange={(e) => setCartNotes(e.target.value)}
                  placeholder="أضف ملاحظات خاصة لحجزك (مثلاً الوقت المفضل للاتصال)..."
                  className={`w-full px-3 py-2 rounded-lg border transition resize-none h-20 text-xs ${
                    theme === 'light'
                      ? 'bg-white text-slate-900 border-slate-300 focus:border-slate-500 focus:ring-1 focus:ring-slate-200'
                      : 'bg-gray-700 text-white border-gray-650 focus:border-white/40 focus:ring-2 focus:ring-white/10'
                  }`}
                />
              </div>
            </>
          )}
        </div>

        {/* Footer Summary (Sticky at bottom, only if user and cart not empty and no success screen) */}
        {user && cart.length > 0 && !orderSuccess && (
          <div className={`p-5 border-t space-y-4 ${
            theme === 'light' ? 'bg-slate-50 border-slate-200' : 'bg-gray-900 border-gray-800'
          }`}>
            <div className="flex justify-between items-center text-sm font-medium">
              <span className={theme === 'light' ? 'text-slate-600' : 'text-gray-400'}>تكلفة الخدمات:</span>
              <span className="font-bold">{formatPrice(cartTotal)} د.ع</span>
            </div>
            <div className="flex justify-between items-center text-lg font-bold">
              <span>الإجمالي:</span>
              <span className={theme === 'light' ? 'text-slate-950' : 'text-white'}>
                {formatPrice(cartTotal)} د.ع
              </span>
            </div>

            <button
              onClick={handleCompleteOrder}
              disabled={loading}
              className={`w-full py-3.5 rounded-xl font-bold transition transform hover:scale-[1.01] shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none ${
                theme === 'light'
                  ? 'bg-slate-900 hover:bg-slate-850 text-white border border-slate-900'
                  : 'bg-white/10 hover:bg-white/15 border border-white/20 text-white backdrop-blur-sm'
              }`}
            >
              {loading ? 'جاري إرسال طلب الحجز...' : 'تأكيد وإرسال الحجز'}
            </button>
          </div>
        )}

        {/* Chat Button (Only when drawer is open, absolute floating) */}
        {user && !orderSuccess && (
          <button
            onClick={() => {
              setShowCart(false);
              setShowChat(true);
            }}
            className={`absolute bottom-36 left-4 p-3 rounded-full shadow-xl transition transform hover:scale-110 z-40 backdrop-blur-md border ${
              theme === 'light'
                ? 'bg-white text-slate-805 border-slate-200 shadow-slate-200/50 hover:bg-slate-50'
                : 'bg-white/10 hover:bg-white/15 border border-white/20 text-white'
            }`}
            title="الدردشة مع العيادة"
          >
            <MessageCircle className="w-5 h-5" />
          </button>
        )}
      </div>
    </div>
  );
}
