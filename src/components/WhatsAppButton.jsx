import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { database, ref, onValue } from '../firebase';

const WhatsAppIcon = (props) => (
  <svg viewBox="0 0 24 24" {...props}>
    {/* White Speech Bubble Background */}
    <path
      fill="white"
      d="M12.031 2C6.55 2 2.084 6.446 2.084 11.911c0 1.739.459 3.447 1.332 4.953L2.184 21.331l4.607-1.203a9.88 9.88 0 0 0 4.887 1.254h.005c5.48 0 9.947-4.446 9.947-9.911C21.63 6.446 17.164 2 12.032 2z"
    />
    {/* Official Green Phone Icon */}
    <path
      fill="#25D366"
      d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347"
    />
  </svg>
);

export default function WhatsAppButton() {
  const location = useLocation();
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [loading, setLoading] = useState(true);

  // جلب رقم الواتساب من Firebase
  useEffect(() => {
    const whatsappRef = ref(database, 'settings/whatsappNumber');
    const unsub = onValue(whatsappRef, (snap) => {
      const val = snap.val();
      if (val) {
        setWhatsappNumber(val);
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  // إخفاء الزر في لوحة تحكم الأدمن وصفحة تسجيل الدخول، أو إذا لم يتم تعيين رقم
  if (location.pathname.startsWith('/control-mr7') || location.pathname === '/login' || loading || !whatsappNumber.trim()) {
    return null;
  }

  const message = "مرحباً، أود الاستفسار عن الجلسات";
  // تنظيف الرقم من أي رموز زائدة مثل + أو مسافات أو شُرط
  const cleanNumber = whatsappNumber.replace(/[+\s-]/g, '');
  const whatsappUrl = `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 right-6 z-40 bg-[#25D366] hover:bg-[#20ba5a] text-white w-14 h-14 rounded-full shadow-[0_4px_14px_rgba(37,211,102,0.4)] hover:shadow-[0_6px_20px_rgba(37,211,102,0.6)] transition-all duration-300 hover:scale-110 active:scale-95 flex items-center justify-center cursor-pointer"
      title="تواصل معنا عبر واتساب"
    >
      <WhatsAppIcon className="w-8 h-8 text-white" />
    </a>
  );
}
