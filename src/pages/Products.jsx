import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { database, ref, onValue } from '../firebase';
import { Calendar, Filter, Ruler, Package, ZoomIn, User, ChevronRight, ChevronLeft, Gem, Bookmark, Sun, Moon, ChevronDown, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';
import SizesModal from '../components/SizesModal';
import ImageLightbox from '../components/ImageLightbox';

export default function Products() {
  const { user, addToCart, chatMessages, isAdmin, cart, savedProducts, toggleSaveProduct, theme, setTheme, setShowCart, flatProducts } = useAuth();
  const [categories, setCategories] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [showOutOfStockSetting, setShowOutOfStockSetting] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('الكل');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [showFilter, setShowFilter] = useState(false);
  const [sortOrder, setSortOrder] = useState('none'); // 'none' | 'asc' | 'desc'
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [lightboxProduct, setLightboxProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [gallery, setGallery] = useState([]);
  const [socials, setSocials] = useState(null);

  // Category list scrolling ref and states
  const categoriesRef = useRef(null);
  const [isMouseDown, setIsMouseDown] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeftState, setScrollLeftState] = useState(0);

  // Slider swipe states
  const [touchStartX, setTouchStartX] = useState(0);
  const [touchEndX, setTouchEndX] = useState(0);

  const handleMouseDown = (e) => {
    if (!categoriesRef.current) return;
    setIsMouseDown(true);
    setStartX(e.pageX - categoriesRef.current.offsetLeft);
    setScrollLeftState(categoriesRef.current.scrollLeft);
  };

  const handleMouseLeave = () => {
    setIsMouseDown(false);
  };

  const handleMouseUp = () => {
    setIsMouseDown(false);
  };

  const handleMouseMove = (e) => {
    if (!isMouseDown || !categoriesRef.current) return;
    e.preventDefault();
    const x = e.pageX - categoriesRef.current.offsetLeft;
    const walk = (x - startX) * 1.5;
    categoriesRef.current.scrollLeft = scrollLeftState - walk;
  };

  const handleWheel = (e) => {
    if (!categoriesRef.current) return;
    categoriesRef.current.scrollLeft += e.deltaY;
  };

  // Slider swipe handlers (Mobile & Desktop)
  const handleTouchStart = (e) => {
    setTouchStartX(e.touches[0].clientX);
  };

  const handleTouchMove = (e) => {
    setTouchEndX(e.touches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStartX || !touchEndX) return;
    const diff = touchStartX - touchEndX;
    const threshold = 55;
    if (diff > threshold) {
      // Swipe left -> Next slide
      setCurrentSlide(prev => (prev + 1) % gallery.length);
    } else if (diff < -threshold) {
      // Swipe right -> Prev slide
      setCurrentSlide(prev => (prev - 1 + gallery.length) % gallery.length);
    }
    setTouchStartX(0);
    setTouchEndX(0);
  };

  const handleMouseDownSlider = (e) => {
    setTouchStartX(e.clientX);
  };

  const handleMouseMoveSlider = (e) => {
    if (touchStartX === 0) return;
    setTouchEndX(e.clientX);
  };

  const handleMouseUpSlider = () => {
    if (touchStartX === 0 || touchEndX === 0) return;
    const diff = touchStartX - touchEndX;
    const threshold = 55;
    if (diff > threshold) {
      setCurrentSlide(prev => (prev + 1) % gallery.length);
    } else if (diff < -threshold) {
      setCurrentSlide(prev => (prev - 1 + gallery.length) % gallery.length);
    }
    setTouchStartX(0);
    setTouchEndX(0);
  };

  const handleMouseLeaveSlider = () => {
    setTouchStartX(0);
    setTouchEndX(0);
  };

  const activeSlides = gallery;
  const [introStage, setIntroStage] = useState(() => {
    return window.welcomeIntroShown ? 'ended' : 'active';
  });

  useEffect(() => {
    if (window.welcomeIntroShown) {
      return;
    }

    const fadeTimer = setTimeout(() => {
      setIntroStage('fading');
    }, 1500);

    const endTimer = setTimeout(() => {
      setIntroStage('ended');
      window.welcomeIntroShown = true;
    }, 2500);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(endTimer);
    };
  }, []);

  // Auto-play slides
  useEffect(() => {
    if (loading || allProducts.length === 0 || gallery.length === 0) return;
    const interval = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % gallery.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [loading, allProducts, gallery]);

  useEffect(() => {
    if (!isAdmin && chatMessages.length > 0) {
      const unread = chatMessages.filter(m => m.sender === 'admin' && !m.read).length;
      setUnreadCount(unread);
    }
  }, [chatMessages, isAdmin]);

  // جلب الأنواع والمنتجات وصور المعرض من Firebase
  useEffect(() => {
    const catRef = ref(database, 'categories');
    const unsub = onValue(catRef, (snap) => {
      const data = snap.val();
      if (data) {
        const cats = Object.entries(data).map(([id, val]) => ({
          id,
          name: val.name,
          icon: val.icon,
          products: val.products
            ? Object.entries(val.products).map(([pid, p]) => ({ id: pid, ...p, categoryId: id }))
            : []
        }));
        setCategories(cats);
        const prods = cats.flatMap(c => c.products);
        setAllProducts(prods);
      } else {
        setCategories([]);
        setAllProducts([]);
      }
      setLoading(false);
    });

    const galRef = ref(database, 'gallery');
    const unsubGal = onValue(galRef, (snap) => {
      const data = snap.val();
      if (data) {
        const list = Object.entries(data).map(([id, val]) => ({
          id,
          ...val
        }));
        setGallery(list);
      } else {
        setGallery([]);
      }
    });

    const socialsRef = ref(database, 'settings/socials');
    const unsubSocials = onValue(socialsRef, (snap) => {
      const val = snap.val();
      setSocials(val || null);
    });

    const showOutOfStockRef = ref(database, 'settings/showOutOfStock');
    const unsubStockVisibility = onValue(showOutOfStockRef, (snap) => {
      const val = snap.val();
      setShowOutOfStockSetting(val !== null ? val : true);
    });

    return () => {
      unsub();
      unsubGal();
      unsubSocials();
      unsubStockVisibility();
    };
  }, []);

  const categoryNames = ['الكل', ...categories.map(c => c.name)];

  const handlePriceChange = (value, setter) => {
    // إزالة الفواصل وأي مدخلات غير رقمية
    const cleanValue = value.replace(/,/g, '').replace(/[^0-9]/g, '');
    if (cleanValue === '') {
      setter('');
      return;
    }
    // تنسيق الرقم بالفاصلة الآلاف
    const formatted = Number(cleanValue).toLocaleString('en-US');
    setter(formatted);
  };

  const filteredProducts = allProducts.filter(product => {
    const categoryMatch = selectedCategory === 'الكل' || product.category === selectedCategory;
    const cleanMin = minPrice.replace(/,/g, '');
    const cleanMax = maxPrice.replace(/,/g, '');
    const min = cleanMin === '' ? 0 : Number(cleanMin);
    const max = cleanMax === '' ? Infinity : Number(cleanMax);
    const priceMatch = product.price >= min && product.price <= max;
    
    // فلترة المنتجات غير المتوفرة بناء على الإعدادات
    const currentStock = flatProducts[product.id]?.quantity !== undefined ? flatProducts[product.id]?.quantity : product.quantity;
    const hasStockDefined = currentStock !== undefined && currentStock !== null && String(currentStock).trim() !== '';
    const isOutOfStock = hasStockDefined && Number(String(currentStock).trim()) <= 0;
    
    const visibilityMatch = showOutOfStockSetting !== false || !isOutOfStock;

    return categoryMatch && priceMatch && visibilityMatch;
  });

  const formatPrice = (price) => Number(price).toLocaleString('en-US');

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortOrder === 'asc')  return a.price - b.price;
    if (sortOrder === 'desc') return b.price - a.price;
    return 0;
  });

  // ─── Social Media URL builder ─────────────────────────────────────────────
  const getSocialLink = (platform, value) => {
    if (!value || !value.trim()) return null;
    const v = value.trim();
    if (v.startsWith('http://') || v.startsWith('https://')) return v;
    const clean = v.startsWith('@') ? v.slice(1) : v;
    switch (platform) {
      case 'whatsapp':  return `https://wa.me/${clean.replace(/[^0-9+]/g, '')}`;
      case 'instagram': return `https://instagram.com/${clean}`;
      case 'tiktok':   return `https://tiktok.com/@${clean}`;
      case 'telegram':  return `https://t.me/${clean}`;
      case 'facebook':  return `https://facebook.com/${clean}`;
      default:          return null;
    }
  };

  // Social platforms config
  const socialPlatforms = [
    {
      key: 'whatsapp',
      label: 'واتساب',
      glow: '#25D366',
      bg: 'rgba(37,211,102,0.12)',
      border: 'rgba(37,211,102,0.3)',
      hoverBg: 'rgba(37,211,102,0.22)',
      svg: (
        <svg viewBox="0 0 24 24" fill="currentColor" style={{width:'100%',height:'100%',color:'#25D366'}}>
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
        </svg>
      )
    },
    {
      key: 'instagram',
      label: 'إنستقرام',
      glow: '#E1306C',
      bg: 'rgba(225,48,108,0.12)',
      border: 'rgba(225,48,108,0.3)',
      hoverBg: 'rgba(225,48,108,0.22)',
      svg: (
        <svg viewBox="0 0 24 24" fill="none" style={{width:'100%',height:'100%'}}>
          <defs>
            <linearGradient id="igGrad" x1="0" y1="100%" x2="100%" y2="0">
              <stop offset="0%" stopColor="#f09433"/>
              <stop offset="25%" stopColor="#e6683c"/>
              <stop offset="50%" stopColor="#dc2743"/>
              <stop offset="75%" stopColor="#cc2366"/>
              <stop offset="100%" stopColor="#bc1888"/>
            </linearGradient>
          </defs>
          <path fill="url(#igGrad)" d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/>
        </svg>
      )
    },
    {
      key: 'tiktok',
      label: 'تيكتوك',
      glow: '#00f2ea',
      bg: 'rgba(0,242,234,0.10)',
      border: 'rgba(0,242,234,0.3)',
      hoverBg: 'rgba(0,242,234,0.20)',
      svg: (
        <svg viewBox="0 0 24 24" fill="none" style={{width:'100%',height:'100%'}}>
          <path fill="#ff0050" d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.31 6.31 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V8.69a8.18 8.18 0 004.78 1.52V6.75a4.85 4.85 0 01-1.01-.06z" opacity="0.5"/>
          <path fill="#00f2ea" d="M18.58 5.69a4.83 4.83 0 01-3.77-4.25V1h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V8.01a6.31 6.31 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V7.69a8.18 8.18 0 004.78 1.52V5.75a4.85 4.85 0 01-1.01-.06z" opacity="0.5"/>
          <path fill="white" d="M19.09 6.19a4.83 4.83 0 01-3.77-4.25V1.5h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V8.51a6.31 6.31 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V8.19a8.18 8.18 0 004.78 1.52V6.25a4.85 4.85 0 01-1.01-.06z"/>
        </svg>
      )
    },
    {
      key: 'telegram',
      label: 'تيليغرام',
      glow: '#229ED9',
      bg: 'rgba(34,158,217,0.12)',
      border: 'rgba(34,158,217,0.3)',
      hoverBg: 'rgba(34,158,217,0.22)',
      svg: (
        <svg viewBox="0 0 24 24" fill="currentColor" style={{width:'100%',height:'100%',color:'#229ED9'}}>
          <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
        </svg>
      )
    },
    {
      key: 'facebook',
      label: 'فيسبوك',
      glow: '#1877F2',
      bg: 'rgba(24,119,242,0.12)',
      border: 'rgba(24,119,242,0.3)',
      hoverBg: 'rgba(24,119,242,0.22)',
      svg: (
        <svg viewBox="0 0 24 24" fill="currentColor" style={{width:'100%',height:'100%',color:'#1877F2'}}>
          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
        </svg>
      )
    }
  ];

  const activeSocialLinks = socialPlatforms
    .map(p => ({ ...p, href: getSocialLink(p.key, socials?.[p.key]) }))
    .filter(p => p.href !== null);

  return (
    <div className={`min-h-screen w-full transition-colors duration-300 ${
      theme === 'light'
        ? 'bg-slate-50 text-slate-900'
        : 'bg-gradient-to-br from-gray-900 via-slate-900 to-gray-900 text-white'
    }`} dir="rtl">
      {/* Welcome Intro Overlay */}
      {introStage !== 'ended' && (
        <div className={`fixed inset-0 bg-emerald-950 z-50 flex flex-col items-center justify-center transition-opacity duration-[1000ms] ${
          introStage === 'fading' ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}>
          <div className="text-center flex flex-col items-center justify-center px-4">
            <img
              src="/diamond.png"
              alt="Welcome Logo"
              className={`w-64 h-auto sm:w-80 h-auto object-contain mb-8 filter drop-shadow-[0_0_60px_rgba(255,255,255,0.25)] transition-all duration-[1000ms] ease-out ${
                introStage === 'fading' ? 'scale-[0.1] translate-y-[-50vh] opacity-0' : 'scale-100 opacity-100'
              }`}
            />
            <div className={`transition-all duration-[800ms] ${
              introStage === 'fading' ? 'opacity-0 scale-95 translate-y-4' : 'opacity-100 scale-100'
            }`}>
              <h1 className="text-3xl sm:text-5xl font-bold tracking-wider animate-shimmer select-none drop-shadow-[0_2px_10px_rgba(255,255,255,0.15)] whitespace-nowrap">
                عيادة الاحلام التخصصية
              </h1>
              <p className="text-[13px] sm:text-[15px] text-slate-400 tracking-wider font-light mt-2">
                حجز موثوق وتواصل مباشر مع الطبيب المختص لرعاية أفضل واحترافية عالية
              </p>
            </div>
          </div>
        </div>
      )}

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
              <Link
                to={isAdmin ? "/control-mr7" : "/dashboard"}
                className="relative flex items-center justify-center bg-gray-800 hover:bg-gray-700 border border-gray-700 hover:border-white/50 w-10 h-10 rounded-full transition"
                title={isAdmin ? "لوحة التحكم" : "حسابي"}
              >
                <User className="w-4.5 h-4.5 text-white" />
                {!isAdmin && unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                    {unreadCount}
                  </span>
                )}
              </Link>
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

          {/* العمود الثاني (وسط): لوجو الماس واسم المتجر */}
          <div className="flex flex-col justify-center items-center text-center px-20 sm:px-32">
            <img
              src="/diamond.png"
              alt="محمد الخفاجي للألماس Logo"
              className={`w-16 h-auto sm:w-28 h-auto object-contain transition-all duration-1000 hover:scale-105 ${
                introStage === 'active' ? 'opacity-0 scale-50' : 'opacity-100 scale-100'
              }`}
            />
            <div className={`mt-1 sm:mt-1.5 transition-all duration-1000 w-full ${
              introStage === 'active' ? 'opacity-0 translate-y-2' : 'opacity-100 translate-y-0'
            }`}>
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

            {/* زر الحجوزات والمواعيد في الأسفل */}
            <button
              onClick={() => setShowCart(true)}
              className="relative flex items-center justify-center bg-gray-800 hover:bg-gray-700 border border-gray-700 hover:border-white/50 w-10 h-10 rounded-full transition group cursor-pointer"
              title="حجوزاتي ومواعيدي"
            >
              <Calendar className="w-4.5 h-4.5 text-white group-hover:scale-110 transition-transform" />
              {cart && cart.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-xs w-[22px] h-[22px] rounded-full flex items-center justify-center font-bold shadow-lg shadow-red-500/30 animate-pulse">
                  {cart.length}
                </span>
              )}
            </button>
          </div>

        </div>
        
        {/* Categories inside header (Sticky) */}
        {!loading && allProducts.length > 0 && (
          <div
            ref={categoriesRef}
            onMouseDown={handleMouseDown}
            onMouseLeave={handleMouseLeave}
            onMouseUp={handleMouseUp}
            onMouseMove={handleMouseMove}
            onWheel={handleWheel}
            className="max-w-7xl mx-auto px-4 pb-4 flex overflow-x-auto gap-2 no-scrollbar scroll-smooth whitespace-nowrap justify-start cursor-grab active:cursor-grabbing select-none"
          >
            {categoryNames.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-1.5 sm:px-6 sm:py-2.5 rounded-full font-semibold text-xs sm:text-sm transition-all duration-300 transform hover:scale-105 flex-shrink-0 ${
                  selectedCategory === cat
                    ? 'bg-gradient-to-r from-slate-500 to-slate-700 text-white border border-slate-400/40 shadow-lg scale-105'
                    : 'bg-slate-900/60 text-slate-400 hover:text-slate-250 border border-slate-800'
                }`}
              >
                {categories.find(c => c.name === cat)?.icon || ''} {cat}
              </button>
            ))}
          </div>
        )}

      </header>

      {/* Standalone Social Media Bar directly adjacent to Header */}
      {activeSocialLinks.length > 0 && (
        <div className="bg-emerald-950 border-b border-emerald-900/30">
          <div className="max-w-7xl mx-auto px-4 py-2.5 flex justify-center items-center gap-4">
            {activeSocialLinks.map((platform) => (
              <a
                key={platform.key}
                href={platform.href}
                target="_blank"
                rel="noopener noreferrer"
                title={platform.label}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '32px',
                  height: '32px',
                  textDecoration: 'none',
                  transition: 'transform 0.2s ease, filter 0.2s ease',
                  background: 'rgba(255, 255, 255, 0.08)',
                  borderRadius: '50%',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.transform = 'translateY(-2px) scale(1.1)';
                  e.currentTarget.style.filter = `drop-shadow(0 4px 10px ${platform.glow}99)`;
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.12)';
                  e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.25)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.transform = 'translateY(0) scale(1)';
                  e.currentTarget.style.filter = 'none';
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
                  e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.12)';
                }}
              >
                <div style={{ width: '16px', height: '16px' }}>
                  {platform.svg}
                </div>
              </a>
            ))}
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 py-6 pb-32">

        {loading ? (
          <div className="flex items-center justify-center py-32">
            <div className={`w-12 h-12 border-4 rounded-full animate-spin ${
              theme === 'light' ? 'border-slate-200 border-t-slate-900' : 'border-white/30 border-t-white'
            }`} />
          </div>
        ) : allProducts.length === 0 ? (
          <div className={`text-center py-24 rounded-3xl border ${
            theme === 'light' ? 'bg-slate-50 border-slate-200' : 'bg-gray-900 border-gray-800'
          }`}>
            <Package className={`w-20 h-20 mx-auto mb-4 ${theme === 'light' ? 'text-slate-300' : 'text-gray-700'}`} />
            <p className={`text-xl font-medium mb-2 ${theme === 'light' ? 'text-slate-600' : 'text-gray-400'}`}>لا توجد خدمات متاحة بعد</p>
            <p className={`text-sm ${theme === 'light' ? 'text-slate-400' : 'text-gray-655'}`}>سيقوم الطبيب بإضافة الخدمات والجلسات قريباً</p>
          </div>
        ) : (
          <>




            {/* Hero Image Slider */}
            {gallery.length > 0 && (
              <div
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
                onMouseDown={handleMouseDownSlider}
                onMouseMove={handleMouseMoveSlider}
                onMouseUp={handleMouseUpSlider}
                onMouseLeave={handleMouseLeaveSlider}
                className="relative w-full h-48 sm:h-[350px] md:h-[400px] rounded-2xl sm:rounded-3xl overflow-hidden mb-8 shadow-2xl group border border-gray-900 animate-fade-in select-none cursor-grab active:cursor-grabbing"
              >
                {/* Slides */}
                <div className="w-full h-full relative">
                  {gallery.map((slide, idx) => (
                    <div
                      key={idx}
                      className={`absolute inset-0 w-full h-full transition-all duration-1000 ease-in-out ${
                        idx === currentSlide ? 'opacity-100 scale-100 z-10' : 'opacity-0 scale-105 z-0'
                      }`}
                    >
                      <img
                        src={slide.image}
                        alt={slide.title}
                        className="w-full h-full object-cover"
                      />
                      {/* Dark gradient overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent flex flex-col justify-end p-5 sm:p-10 text-right">
                        {slide.title && (
                          <h2 className="text-xl sm:text-3xl md:text-4xl font-extrabold text-white mb-1.5 sm:mb-2 tracking-wide drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)]">
                            {slide.title}
                          </h2>
                        )}
                        {slide.subtitle && (
                          <p className="text-gray-300 text-[10px] sm:text-sm md:text-base font-medium drop-shadow-[0_1px_5px_rgba(0,0,0,0.5)]">
                            {slide.subtitle}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Navigation Arrows */}
                {gallery.length > 1 && (
                  <>
                    <button
                      onClick={() => setCurrentSlide(prev => (prev - 1 + gallery.length) % gallery.length)}
                      className="absolute top-1/2 left-3 sm:left-5 -translate-y-1/2 z-20 w-8 h-8 sm:w-11 sm:h-11 bg-black/40 hover:bg-black/70 text-white rounded-full flex items-center justify-center backdrop-blur-sm opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-all duration-300 border border-white/10"
                    >
                      <ChevronLeft className="w-4 h-4 sm:w-5 h-5" />
                    </button>
                    <button
                      onClick={() => setCurrentSlide(prev => (prev + 1) % gallery.length)}
                      className="absolute top-1/2 right-3 sm:right-5 -translate-y-1/2 z-20 w-8 h-8 sm:w-11 sm:h-11 bg-black/40 hover:bg-black/70 text-white rounded-full flex items-center justify-center backdrop-blur-sm opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-all duration-300 border border-white/10"
                    >
                      <ChevronRight className="w-4 h-4 sm:w-5 h-5" />
                    </button>
                  </>
                )}

                {/* Indicators */}
                {gallery.length > 1 && (
                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex gap-1.5 sm:gap-2">
                    {gallery.map((_, idx) => (
                      <button
                        key={idx}
                        onClick={() => setCurrentSlide(idx)}
                        className={`h-1.5 sm:h-2 rounded-full transition-all duration-300 ${
                          idx === currentSlide ? 'bg-white w-5 sm:w-7' : 'bg-white/40 hover:bg-white/60 w-1.5 sm:w-2'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Filter Toggle + Sort */}
            <div className="flex items-center gap-2 mb-4">
              <button
                onClick={() => setShowFilter(!showFilter)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-bold text-xs transition-all duration-300 cursor-pointer border hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] select-none ${
                  showFilter
                    ? theme === 'light'
                      ? 'bg-slate-900 border-slate-900 text-white shadow-md'
                      : 'bg-white/20 border-white/30 text-white shadow-lg backdrop-blur-md'
                    : theme === 'light'
                      ? 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200 shadow-sm'
                      : 'bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border-white/10 shadow-lg backdrop-blur-md'
                }`}
              >
                <Filter className={`w-4 h-4 transition-colors ${showFilter ? 'text-yellow-500' : 'text-slate-400'}`} />
                <span>تصفية الأسعار</span>
                <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-300 ${showFilter ? 'rotate-180 text-yellow-500' : 'rotate-0'}`} />
              </button>

              {/* Sort Button */}
              <button
                onClick={() => setSortOrder(prev => prev === 'none' ? 'desc' : prev === 'desc' ? 'asc' : 'none')}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-bold text-xs transition-all duration-300 cursor-pointer border hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] select-none ${
                  sortOrder !== 'none'
                    ? theme === 'light'
                      ? 'bg-emerald-700 border-emerald-700 text-white shadow-md'
                      : 'bg-emerald-500/20 border-emerald-400/30 text-emerald-300 shadow-lg backdrop-blur-md'
                    : theme === 'light'
                      ? 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200 shadow-sm'
                      : 'bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border-white/10 shadow-lg backdrop-blur-md'
                }`}
                title={sortOrder === 'none' ? 'ترتيب حسب السعر' : sortOrder === 'desc' ? 'من الأعلى للأدنى' : 'من الأدنى للأعلى'}
              >
                <svg
                  viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"
                  strokeLinecap="round" strokeLinejoin="round"
                  className={`w-4 h-4 transition-colors ${
                    sortOrder !== 'none' ? (theme === 'light' ? 'text-white' : 'text-emerald-300') : 'text-slate-400'
                  }`}
                >
                  {sortOrder === 'asc' ? (
                    <>
                      <line x1="12" y1="19" x2="12" y2="5" />
                      <polyline points="5 12 12 5 19 12" />
                    </>
                  ) : (
                    <>
                      <line x1="12" y1="5" x2="12" y2="19" />
                      <polyline points="19 12 12 19 5 12" />
                    </>
                  )}
                </svg>
                <span>
                  {sortOrder === 'asc' ? 'من الأدنى' : sortOrder === 'desc' ? 'من الأعلى' : 'ترتيب السعر'}
                </span>
              </button>
            </div>

            {showFilter && (
              <div className={`rounded-2xl p-4 mb-4 border animate-fade-in text-right max-w-xl mx-auto shadow-sm ${
                theme === 'light' ? 'bg-slate-50 border-slate-200' : 'bg-gray-900/50 backdrop-blur-md border-gray-800'
              }`}>
                <h3 className={`font-bold mb-3 text-xs sm:text-sm ${theme === 'light' ? 'text-slate-700' : 'text-slate-200'}`}>تصفية حسب نطاق السعر (د.ع)</h3>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <div className="flex-1">
                    <label className={`text-[10px] mb-1 block font-bold ${theme === 'light' ? 'text-slate-600' : 'text-gray-400'}`}>الحد الأدنى</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={minPrice}
                      onChange={e => handlePriceChange(e.target.value, setMinPrice)}
                      placeholder="اختر ادنى مبلغ"
                      className={`w-full px-3 py-2 rounded-xl border outline-none transition-all duration-200 text-left text-xs sm:text-sm ${
                        theme === 'light'
                          ? 'bg-white text-slate-900 border-slate-350 placeholder-slate-450 focus:border-slate-500 focus:ring-1 focus:ring-slate-250'
                          : 'bg-gray-800/80 text-white placeholder-slate-500 border-gray-700/80 focus:border-white/40 focus:ring-2 focus:ring-white/10'
                      }`}
                      dir="ltr"
                    />
                  </div>
                  <span className={`text-sm hidden sm:block mt-5 ${theme === 'light' ? 'text-slate-800' : 'text-gray-300'}`}>—</span>
                  <div className="flex-1">
                    <label className={`text-[10px] mb-1 block font-bold ${theme === 'light' ? 'text-slate-600' : 'text-gray-400'}`}>الحد الأقصى</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={maxPrice}
                      onChange={e => handlePriceChange(e.target.value, setMaxPrice)}
                      placeholder="اختر اعلى مبلغ"
                      className={`w-full px-3 py-2 rounded-xl border outline-none transition-all duration-200 text-left text-xs sm:text-sm ${
                        theme === 'light'
                          ? 'bg-white text-slate-900 border-slate-350 placeholder-slate-450 focus:border-slate-500 focus:ring-1 focus:ring-slate-250'
                          : 'bg-gray-800/80 text-white placeholder-slate-500 border-gray-700/80 focus:border-white/40 focus:ring-2 focus:ring-white/10'
                      }`}
                      dir="ltr"
                    />
                  </div>
                  {(minPrice !== '' || maxPrice !== '') && (
                    <button
                      onClick={() => { setMinPrice(''); setMaxPrice(''); }}
                      className={`px-4 py-2 rounded-xl text-xs font-semibold transition mt-auto h-[38px] flex items-center justify-center cursor-pointer ${
                        theme === 'light'
                          ? 'bg-red-50 hover:bg-red-105 text-red-650 border-red-200'
                          : 'bg-red-500/10 hover:bg-red-500/20 text-red-400 border-red-500/30'
                      }`}
                    >
                      إعادة تعيين
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Products Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5">
              {sortedProducts.map(product => {
                const currentStock = flatProducts[product.id]?.quantity !== undefined ? flatProducts[product.id]?.quantity : product.quantity;
                const hasStockDefined = currentStock !== undefined && currentStock !== null && String(currentStock).trim() !== '';
                const isOutOfStock = hasStockDefined && Number(String(currentStock).trim()) <= 0;

                return (
                  <div
                    key={product.id}
                    className={`rounded-2xl sm:rounded-3xl overflow-hidden border transform hover:scale-[1.02] hover:shadow-2xl transition-all duration-400 group flex flex-col justify-between ${
                      theme === 'light'
                        ? 'bg-blue-50 border-blue-200 hover:border-blue-400 shadow-md text-black'
                        : 'bg-gray-900 border-gray-800 hover:border-white/30 text-white'
                    }`}
                  >
                    <Link to={`/product/${product.id}`} className="flex flex-col h-full justify-between">
                      <div className="relative overflow-hidden h-40 sm:h-64">
                        {product.image ? (
                          <img
                            src={product.image}
                            alt={product.name || 'صورة المنتج'}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                          />
                        ) : (
                          <div className={`w-full h-full flex items-center justify-center ${theme === 'light' ? 'bg-slate-200/60' : 'bg-gray-800'}`}>
                            <Package className={`w-10 h-10 sm:w-16 h-16 ${theme === 'light' ? 'text-slate-400' : 'text-gray-700'}`} />
                          </div>
                        )}
                        

                        
                        <span className="absolute top-2 right-2 sm:top-3 sm:right-3 bg-gradient-to-r from-slate-500 to-slate-700 text-white px-2 py-0.5 sm:px-3 sm:py-1 rounded-full text-[10px] sm:text-xs font-bold shadow-lg">
                          {product.category}
                        </span>
                        {product.discountPercentage > 0 && (
                          <span className="absolute top-2 left-2 sm:top-3 sm:left-3 bg-red-500 text-white px-1.5 py-0.5 sm:px-2.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-bold">
                            -{product.discountPercentage}%
                          </span>
                        )}

                      {/* Bookmark Button (Instagram-like Save Button) */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          e.preventDefault();
                          toggleSaveProduct(product);
                        }}
                        className={`absolute bottom-2 left-2 sm:bottom-3 sm:left-3 p-2 rounded-full flex items-center justify-center backdrop-blur-sm transition-all duration-300 z-20 group/save hover:scale-110 active:scale-95 shadow-md border cursor-pointer ${
                          theme === 'light'
                            ? 'bg-white/80 hover:bg-white text-slate-800 border-slate-200'
                            : 'bg-black/40 hover:bg-black/60 text-white border-white/10'
                        }`}
                        title={savedProducts.some(p => String(p.id) === String(product.id)) ? 'إزالة من المحفوظات' : 'حفظ في المحفوظات'}
                      >
                        <Bookmark
                          className={`w-4 h-4 sm:w-5 h-5 transition-colors ${
                            savedProducts.some(p => String(p.id) === String(product.id))
                              ? theme === 'light' ? 'text-slate-900 fill-slate-900' : 'text-white fill-white'
                              : theme === 'light' ? 'text-slate-500 hover:text-slate-800' : 'text-slate-300 hover:text-white'
                          }`}
                        />
                      </button>
                    </div>

                    <div className="p-3 sm:p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <h3 className={`font-bold text-xs sm:text-sm mb-1 transition-colors line-clamp-1 ${
                          theme === 'light' ? 'text-black font-black' : 'text-white'
                        }`}>
                          {product.name}
                        </h3>

                        {product.description && (
                          <p className={`text-xs sm:text-sm mb-3 line-clamp-2 ${
                            theme === 'light' ? 'text-black font-medium' : 'text-white/80'
                          }`}>{product.description}</p>
                        )}
                      </div>

                      {/* Pricing and Cart Button block */}
                      <div className="mt-3 flex flex-col items-start gap-2">
                        <div className="min-w-0">
                          {product.discountPercentage > 0 && (
                            <div className="flex items-center gap-1.5 mb-0.5 flex-wrap">
                              <span className={`line-through text-sm sm:text-base ${theme === 'light' ? 'text-white/50' : 'text-white/40'}`}>{formatPrice(product.originalPrice)} د.ع</span>
                            </div>
                          )}
                          <div className="text-xs sm:text-base font-black truncate text-white">
                            سعر الجلسة: {formatPrice(product.price)} د.ع
                          </div>
                        </div>

                        {/* Square Cart Button pointing to Product Page */}
                        <div className="flex items-center gap-2 w-full">
                          <div
                            className={`w-9 h-9 sm:w-11 sm:h-11 rounded-xl transition-all duration-300 flex items-center justify-center flex-shrink-0 shadow-md hover:scale-105 active:scale-95 cursor-pointer ${
                              theme === 'light'
                                ? 'bg-white hover:bg-slate-50 border border-slate-100 text-blue-600'
                                : 'bg-white/10 hover:bg-white/15 border border-white/20 text-slate-200 hover:text-white backdrop-blur-sm'
                            }`}
                            title="عرض التفاصيل والحجز"
                          >
                            <Calendar className={`w-4.5 h-4.5 sm:w-5 h-5 ${theme === 'light' ? 'text-blue-600' : 'text-white'}`} />
                          </div>
                          <span className={`text-[11px] sm:text-xs font-bold truncate ${theme === 'light' ? 'text-black' : 'text-white/80'}`}>
                            حجز موعد
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                </div>
              )})}
            </div>

            {sortedProducts.length === 0 && (
              <div className={`text-center py-16 rounded-3xl border ${
                theme === 'light' ? 'bg-slate-50 border-slate-200' : 'bg-gray-900 border-gray-800'
              }`}>
                <Calendar className={`w-20 h-20 mx-auto mb-4 ${theme === 'light' ? 'text-slate-300' : 'text-gray-700'}`} />
                <p className={`text-xl ${theme === 'light' ? 'text-slate-500' : 'text-gray-400'}`}>لا توجد خدمات تطابق الفلتر</p>
              </div>
            )}
          </>
        )}

        {selectedProduct && (
          <SizesModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
        )}

        {lightboxProduct && (
          <ImageLightbox
            src={lightboxProduct.image}
            alt={lightboxProduct.name || 'صورة المنتج'}
            onClose={() => setLightboxProduct(null)}
          />
        )}
      </div>
    </div>
  );
}
