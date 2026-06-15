import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Gem, ArrowRight } from 'lucide-react';
import { auth, googleProvider, signInWithPopup } from '../firebase';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);
  const [intro, setIntro] = useState(true);

  // Google/Gmail login states
  const [showNameChoiceModal, setShowNameChoiceModal] = useState(false);
  const [gmailEmail, setGmailEmail] = useState('');
  const [gmailName, setGmailName] = useState('');
  const [customGmailName, setCustomGmailName] = useState('');
  const [nameChoiceMode, setNameChoiceMode] = useState('auto'); // 'auto' | 'custom'

  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      setIntro(false);
    }, 600);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('register') === 'true') {
      setIsRegister(true);
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    const result = await login(email, password, isRegister ? name : undefined);
    
    if (result && result.success) {
      if (result.isAdmin) {
        navigate('/control-mr7');
      } else {
        navigate('/products');
      }
    }
    
    setLoading(false);
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      if (user && user.email) {
        const defaultName = user.displayName || user.email.split('@')[0];
        setGmailEmail(user.email);
        setGmailName(defaultName);
        setCustomGmailName(defaultName);
        setShowNameChoiceModal(true);
      }
    } catch (error) {
      console.error('Firebase Google Auth error:', error);
      if (error.code === 'auth/popup-closed-by-user') {
        return;
      }
      alert('حدث خطأ أثناء تسجيل الدخول. يرجى المحاولة مرة أخرى.');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmGmailLogin = async () => {
    setLoading(true);
    const finalName = nameChoiceMode === 'auto' ? gmailName : (customGmailName.trim() || gmailName);
    const result = await login(gmailEmail, 'google_login_oauth', finalName);
    if (result && result.success) {
      navigate('/products');
    }
    setLoading(false);
    setShowNameChoiceModal(false);
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-gradient-to-br from-gray-900 via-slate-900 to-gray-900 flex items-center justify-center p-4 pb-24 text-white">
      <div className="bg-gray-850 rounded-2xl shadow-2xl p-5 sm:p-6 w-full max-w-sm border border-gray-700 overflow-hidden relative">
        
        {/* Back to Home Button */}
        <button
          onClick={() => navigate('/')}
          className={`absolute top-4 right-4 text-gray-400 hover:text-white flex items-center gap-1 text-[10px] font-semibold bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/25 px-2.5 py-1 rounded-full transition-all duration-300 z-50 group cursor-pointer ${
            intro ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
          title="الرجوع للصفحة الرئيسية"
        >
          <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
          <span>الرئيسية</span>
        </button>

        {/* Diamond Image with Intro Animation */}
        <div className="relative w-24 h-24 sm:w-28 sm:h-28 mx-auto mb-3 flex items-center justify-center">
          <img
            src="/diamond.png"
            alt="Diamond Logo"
            className={`object-contain transition-all duration-[1200ms] ease-in-out ${
              intro
                ? 'absolute w-24 sm:w-28 h-auto scale-[1.3] translate-y-[12vh] sm:translate-y-[8vh] shadow-[0_0_50px_rgba(255,255,255,0.15)] z-50'
                : 'w-24 sm:w-28 h-auto z-10'
            }`}
          />
        </div>

        {/* Content containing Logo and Form */}
        <div className={`transition-all duration-1000 ease-out ${
          intro ? 'opacity-0 translate-y-8 pointer-events-none' : 'opacity-100 translate-y-0'
        }`}>
          <div className="text-center mb-4 flex flex-col items-center justify-center">
            <div className="inline-flex items-center gap-1.5 sm:gap-2 justify-center mb-0.5 w-full">
              <span className="h-[1px] w-4 sm:w-8 bg-gradient-to-r from-transparent to-slate-500 flex-grow max-w-[40px]" />
              <Gem className="w-3.5 h-3.5 sm:w-4 h-4 text-slate-300 animate-pulse flex-shrink-0" />
              <h1 className="text-sm sm:text-base md:text-lg font-bold tracking-wider animate-shimmer select-none drop-shadow-[0_2px_10px_rgba(255,255,255,0.15)] whitespace-nowrap">
                عيادة الاحلام التخصصية
              </h1>
              <Gem className="w-3.5 h-3.5 sm:w-4 h-4 text-slate-300 animate-pulse flex-shrink-0" />
              <span className="h-[1px] w-4 sm:w-8 bg-gradient-to-l from-transparent to-slate-500 flex-grow max-w-[40px]" />
            </div>
            <p className="text-[10px] sm:text-[11px] text-slate-400 tracking-wider font-light mb-2 text-center">
              حجز موثوق وتواصل مباشر مع الطبيب المختص لرعاية أفضل واحترافية عالية
            </p>
          </div>

          {/* Interactive Sliding Tabs */}
          <div className="relative flex bg-gray-900/60 p-1 rounded-xl border border-gray-800/80 mb-4 w-full shadow-inner">
            <div 
              className={`absolute top-1 bottom-1 w-[calc(50%-4px)] bg-gradient-to-r from-slate-700 to-slate-800 rounded-lg transition-all duration-300 shadow-md ${
                isRegister ? 'translate-x-[calc(-100%-8px)]' : 'translate-x-0'
              }`}
              style={{ right: '4px' }}
            />
            <button
              type="button"
              onClick={() => setIsRegister(false)}
              className={`relative flex-1 py-1.5 text-center text-[10px] sm:text-xs font-bold transition duration-300 select-none cursor-pointer ${
                !isRegister ? 'text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              تسجيل الدخول
            </button>
            <button
              type="button"
              onClick={() => setIsRegister(true)}
              className={`relative flex-1 py-1.5 text-center text-[10px] sm:text-xs font-bold transition duration-300 select-none cursor-pointer ${
                isRegister ? 'text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              إنشاء حساب جديد
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {isRegister && (
              <div className="animate-fade-in">
                <label className="block text-gray-300 font-semibold mb-1 text-[10px] sm:text-xs">الاسم الكامل</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-800/70 border border-gray-700 text-white rounded-lg focus:ring-1 focus:ring-white/40 focus:border-white/40 outline-none transition text-xs"
                  placeholder="الاسم الكامل"
                  required={isRegister}
                />
              </div>
            )}

            <div>
              <label className="block text-gray-300 font-semibold mb-1 text-[10px] sm:text-xs">البريد الإلكتروني (Email)</label>
              <input
                type="text"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 bg-gray-800/70 border border-gray-700 text-white rounded-lg focus:ring-1 focus:ring-white/40 focus:border-white/40 outline-none transition text-xs text-left"
                placeholder="email@example.com"
                required
              />
            </div>

            <div>
              <label className="block text-gray-300 font-semibold mb-1 text-[10px] sm:text-xs">كلمة المرور</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 bg-gray-800/70 border border-gray-700 text-white rounded-lg focus:ring-1 focus:ring-white/40 focus:border-white/40 outline-none transition text-xs text-left"
                placeholder="••••••••"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-white/10 hover:bg-white/15 border border-white/20 text-white py-2.5 rounded-lg font-bold transition transform hover:scale-102 shadow-xl disabled:opacity-50 disabled:cursor-not-allowed backdrop-blur-sm text-xs"
            >
              {loading ? (isRegister ? 'جاري إنشاء الحساب...' : 'جاري الدخول...') : (isRegister ? 'إنشاء حساب جديد' : 'دخول')}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center my-3.5">
            <div className="flex-1 h-[1px] bg-gray-800" />
            <span className="px-2.5 text-slate-500 text-[9px] font-bold uppercase tracking-wider">أو</span>
            <div className="flex-1 h-[1px] bg-gray-800" />
          </div>

          {/* Google / Gmail Sign In Button */}
          <button
            type="button"
            onClick={handleGoogleLogin}
            className="w-full bg-white text-gray-950 font-bold py-2.5 px-3 rounded-lg flex items-center justify-center gap-2 transition transform hover:scale-102 hover:bg-slate-50 shadow-lg border border-slate-200 text-[10px] sm:text-xs cursor-pointer"
          >
            <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24">
              <path
                fill="#EA4335"
                d="M12 5.04c1.66 0 3.2.57 4.38 1.69l3.27-3.27C17.67 1.47 15.01.5 12 .5 7.42.5 3.51 3.12 1.65 6.94l3.86 3C6.44 7.27 9 5.04 12 5.04z"
              />
              <path
                fill="#4285F4"
                d="M23.49 12.27c0-.81-.07-1.59-.2-2.34H12v4.44h6.44c-.28 1.47-1.11 2.71-2.36 3.55l3.66 2.84c2.14-1.97 3.39-4.87 3.39-8.49z"
              />
              <path
                fill="#FBBC05"
                d="M5.51 14.94A7.17 7.17 0 0 1 5.08 12c0-1.02.18-2.01.5-2.94L1.65 6.06A11.96 11.96 0 0 0 .08 12c0 2.21.6 4.29 1.65 6.06l3.78-3.12z"
              />
              <path
                fill="#34A853"
                d="M12 23.5c3.24 0 5.97-1.08 7.96-2.92l-3.66-2.84c-1.01.68-2.31 1.08-4.3 1.08-3 0-5.56-2.23-6.49-4.9l-3.86 3a11.95 11.95 0 0 0 10.35 6.58z"
              />
            </svg>
            <span>تسجيل الدخول السريع بحساب Gmail</span>
          </button>
        </div>
      </div>



      {/* Name Choice Modal */}
      {showNameChoiceModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100] flex items-center justify-center p-4">
          <div className="bg-gray-850 rounded-2xl p-5 w-full max-w-sm shadow-2xl border border-gray-700 overflow-hidden relative text-white animate-fade-in" dir="rtl">
            <div className="text-center mb-4">
              <div className="w-11 h-11 rounded-full bg-white/10 mx-auto mb-3 flex items-center justify-center border border-white/20">
                <svg className="w-5.5 h-5.5 text-slate-200" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <h2 className="text-base font-bold text-slate-100">إعداد اسم الحساب</h2>
              <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
                تم التحقق من بريدك بنجاح: <span className="text-slate-250 font-semibold">{gmailEmail}</span>
              </p>
            </div>

            <div className="space-y-3 mb-4">
              {/* Option 1: Auto Name */}
              <button
                type="button"
                onClick={() => setNameChoiceMode('auto')}
                className={`w-full p-3 rounded-xl border text-right transition-all duration-300 relative group cursor-pointer ${
                  nameChoiceMode === 'auto'
                    ? 'border-white bg-white/10 shadow-lg shadow-white/5'
                    : 'border-gray-750 bg-gray-800/40 hover:bg-gray-800/80 hover:border-gray-650'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-bold text-xs text-slate-200">الاسم التلقائي من البريد</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      سيتم استخدام الاسم: <span className="text-white font-semibold">{gmailName}</span>
                    </p>
                  </div>
                  <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                    nameChoiceMode === 'auto' ? 'border-white bg-white' : 'border-gray-600'
                  }`}>
                    {nameChoiceMode === 'auto' && <div className="w-1.5 h-1.5 rounded-full bg-slate-900" />}
                  </div>
                </div>
              </button>

              {/* Option 2: Custom Name */}
              <button
                type="button"
                onClick={() => setNameChoiceMode('custom')}
                className={`w-full p-3 rounded-xl border text-right transition-all duration-300 relative group cursor-pointer ${
                  nameChoiceMode === 'custom'
                    ? 'border-white bg-white/10 shadow-lg shadow-white/5'
                    : 'border-gray-750 bg-gray-800/40 hover:bg-gray-800/80 hover:border-gray-650'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <div>
                    <p className="font-bold text-xs text-slate-200">تعيين اسم مخصص</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">كتابة اسم مخصص لحسابك في الموقع</p>
                  </div>
                  <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                    nameChoiceMode === 'custom' ? 'border-white bg-white' : 'border-gray-600'
                  }`}>
                    {nameChoiceMode === 'custom' && <div className="w-1.5 h-1.5 rounded-full bg-slate-900" />}
                  </div>
                </div>

                {nameChoiceMode === 'custom' && (
                  <div className="mt-3 animate-fade-in" onClick={(e) => e.stopPropagation()}>
                    <input
                      type="text"
                      value={customGmailName}
                      onChange={(e) => setCustomGmailName(e.target.value)}
                      placeholder="أدخل الاسم المفضل هنا..."
                      className="w-full px-3 py-2 border border-gray-700 bg-gray-800/90 text-white rounded-lg focus:ring-1 focus:ring-white focus:border-white outline-none text-xs"
                      required
                    />
                  </div>
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={handleConfirmGmailLogin}
              className="w-full bg-slate-100 hover:bg-white text-slate-950 font-bold py-2.5 rounded-lg transition transform hover:scale-102 shadow-xl flex items-center justify-center cursor-pointer text-xs"
            >
              متابعة وتسجيل الدخول
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
