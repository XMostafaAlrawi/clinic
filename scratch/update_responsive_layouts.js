const fs = require('fs');
const path = require('path');

const projectRoot = path.join(__dirname, '..');

// Helper to replace text in file
function updateFile(relativePath, replacements) {
  const filePath = path.join(projectRoot, relativePath);
  console.log(`Updating file: ${filePath}`);
  let content = fs.readFileSync(filePath, 'utf8');

  for (const r of replacements) {
    if (!content.includes(r.target)) {
      console.warn(`Target not found in ${relativePath}:\n${r.target.slice(0, 100)}...\n`);
      continue;
    }
    content = content.replace(r.target, r.replacement);
  }

  fs.writeFileSync(filePath, content, 'utf8');
  console.log(`Successfully updated ${relativePath}`);
}

// 1. Update SizesModal.jsx
updateFile('src/components/SizesModal.jsx', [
  {
    target: `      <div className="bg-gray-800 rounded-3xl shadow-2xl max-w-md w-full p-8 animate-fade-in border border-gray-700 text-white">
        <div className="flex items-center justify-between mb-6">`,
    replacement: `      <div className="bg-gray-800 rounded-3xl shadow-2xl max-w-md w-full p-5 sm:p-8 animate-fade-in border border-gray-700 text-white">
        <div className="flex items-center justify-between mb-4 sm:mb-6">`
  },
  {
    target: `        <div className="mb-6">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-48 object-cover rounded-2xl mb-4"
          />
          <h4 className="text-xl font-bold text-white mb-2">{product.name}</h4>
          <p className="text-gray-400">{product.description}</p>
        </div>

        <div className="mb-6">`,
    replacement: `        <div className="mb-4 sm:mb-6">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-36 sm:h-48 object-cover rounded-2xl mb-3 sm:mb-4"
          />
          <h4 className="text-lg sm:text-xl font-bold text-white mb-1 sm:mb-2">{product.name}</h4>
          <p className="text-xs sm:text-sm text-gray-400">{product.description}</p>
        </div>

        <div className="mb-4 sm:mb-6">`
  },
  {
    target: `        <div className="flex gap-3">
          <button
            onClick={handleAddToCart}
            disabled={selectedSizes.length === 0}
            className="flex-1 bg-white/10 hover:bg-white/15 border border-white/20 text-white py-4 rounded-xl font-bold transition transform hover:scale-105 shadow-xl disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2 backdrop-blur-sm"
          >
            <ShoppingCart className="w-5 h-5" />
            <span>أضف للسلة ({selectedSizes.length})</span>
          </button>
          <button
            onClick={onClose}
            className="px-6 py-4 bg-gray-700 text-gray-300 rounded-xl font-bold hover:bg-gray-600 transition"
          >
            إغلاق
          </button>
        </div>`,
    replacement: `        <div className="flex gap-2.5">
          <button
            onClick={handleAddToCart}
            disabled={selectedSizes.length === 0}
            className="flex-1 bg-white/10 hover:bg-white/15 border border-white/20 text-white py-3 sm:py-4 rounded-xl font-bold transition transform hover:scale-105 shadow-xl disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-1.5 sm:gap-2 backdrop-blur-sm text-sm sm:text-base"
          >
            <ShoppingCart className="w-4 h-4 sm:w-5 h-5" />
            <span>أضف للسلة ({selectedSizes.length})</span>
          </button>
          <button
            onClick={onClose}
            className="px-4 py-3 sm:px-6 sm:py-4 bg-gray-700 text-gray-300 rounded-xl font-bold hover:bg-gray-600 transition text-sm sm:text-base"
          >
            إغلاق
          </button>
        </div>`
  }
]);

// 2. Update ChatModal.jsx
updateFile('src/components/ChatModal.jsx', [
  {
    target: `<div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gray-900 rounded-3xl shadow-2xl max-w-2xl w-full h-[80vh] flex flex-col border border-gray-800 text-white animate-fade-in overflow-hidden">`,
    replacement: `<div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-2 sm:p-4">
      <div className="bg-gray-900 rounded-2xl sm:rounded-3xl shadow-2xl max-w-2xl w-full h-[85vh] sm:h-[80vh] flex flex-col border border-gray-800 text-white animate-fade-in overflow-hidden">`
  },
  {
    target: `        {/* Header */}
        <div className="bg-gradient-to-r from-slate-700 to-slate-800 text-white p-4.5 flex items-center justify-between border-b border-gray-800">`,
    replacement: `        {/* Header */}
        <div className="bg-gradient-to-r from-slate-700 to-slate-800 text-white p-3.5 sm:p-4.5 flex items-center justify-between border-b border-gray-800">`
  }
]);

// 3. Update Cart.jsx
updateFile('src/pages/Cart.jsx', [
  {
    target: `        {/* Cart Items */}
        <div className="space-y-4 mb-8">
          {cart.map(item => (
            <div
              key={item.cartId}
              className="bg-gray-800 rounded-2xl shadow-xl p-6 flex items-center gap-6 hover:shadow-2xl transition-shadow duration-300 border border-gray-700"
            >
              <img
                src={item.image}
                alt={item.name}
                className="w-28 h-28 object-cover rounded-2xl shadow-md"
              />
              <div className="flex-1">
                <h3 className="font-bold text-lg text-white mb-1">{item.name}</h3>
                {item.selectedSize && item.selectedSize !== 'بدون قياس' && (
                  <div className="flex items-center gap-2 mb-2">
                    <span className="bg-white/10 text-slate-300 px-3 py-1 rounded-full text-sm font-semibold border border-white/20 backdrop-blur-sm">
                      {item.sizeUnit === 'مقاس' ? 'مقاس' : item.sizeUnit === 'جرام' ? 'وزن' : item.sizeUnit === 'غرام' ? 'وزن' : item.sizeUnit === 'سم' ? 'طول' : 'قياس'}: {item.selectedSize} {item.sizeUnit}
                    </span>
                  </div>
                )}
                <p className="text-slate-200 font-bold text-lg">
                  {formatPrice(item.price)} د.ع
                </p>
              </div>
              <div className="text-left">
                <p className="font-bold text-xl bg-gradient-to-r from-slate-200 to-slate-400 bg-clip-text text-transparent">
                  {formatPrice(item.price)} د.ع
                </p>
                <p className="text-gray-400 text-sm">قطعة واحدة</p>
              </div>
              <button
                onClick={() => removeFromCart(item.cartId)}
                className="bg-red-900/50 hover:bg-red-800 text-red-400 hover:text-red-300 transition p-3 rounded-full border border-red-700"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          ))}
        </div>`,
    replacement: `        {/* Cart Items */}
        <div className="space-y-4 mb-8">
          {cart.map(item => (
            <div
              key={item.cartId}
              className="bg-gray-800 rounded-2xl shadow-xl p-4 sm:p-6 flex flex-col sm:flex-row items-center sm:items-stretch gap-4 sm:gap-6 hover:shadow-2xl transition-shadow duration-300 border border-gray-700"
            >
              <img
                src={item.image}
                alt={item.name}
                className="w-full sm:w-28 h-40 sm:h-28 object-cover rounded-2xl shadow-md animate-fade-in"
              />
              <div className="flex-1 text-center sm:text-right flex flex-col justify-center">
                <h3 className="font-bold text-lg text-white mb-1">{item.name}</h3>
                {item.selectedSize && item.selectedSize !== 'بدون قياس' && (
                  <div className="flex items-center justify-center sm:justify-start gap-2 mb-2">
                    <span className="bg-white/10 text-slate-300 px-3 py-1 rounded-full text-sm font-semibold border border-white/20 backdrop-blur-sm">
                      {item.sizeUnit === 'مقاس' ? 'مقاس' : item.sizeUnit === 'جرام' ? 'وزن' : item.sizeUnit === 'غرام' ? 'وزن' : item.sizeUnit === 'سم' ? 'طول' : 'قياس'}: {item.selectedSize} {item.sizeUnit}
                    </span>
                  </div>
                )}
                <p className="text-slate-200 font-bold text-lg sm:hidden">
                  {formatPrice(item.price)} د.ع
                </p>
              </div>
              <div className="hidden sm:flex flex-col justify-center text-left">
                <p className="font-bold text-xl bg-gradient-to-r from-slate-200 to-slate-400 bg-clip-text text-transparent">
                  {formatPrice(item.price)} د.ع
                </p>
                <p className="text-gray-400 text-sm">قطعة واحدة</p>
              </div>
              <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end border-t border-gray-700 sm:border-0 pt-4 sm:pt-0">
                <div className="sm:hidden text-right">
                  <p className="font-bold text-lg bg-gradient-to-r from-slate-200 to-slate-400 bg-clip-text text-transparent">
                    {formatPrice(item.price)} د.ع
                  </p>
                  <p className="text-gray-400 text-xs">قطعة واحدة</p>
                </div>
                <button
                  onClick={() => removeFromCart(item.cartId)}
                  className="bg-red-900/50 hover:bg-red-800 text-red-400 hover:text-red-300 transition p-3 rounded-full border border-red-700"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))}
        </div>`
  },
  {
    target: `        {/* Summary */}
        <div className="bg-gray-800 rounded-2xl shadow-xl p-8 border border-gray-700">`,
    replacement: `        {/* Summary */}
        <div className="bg-gray-800 rounded-2xl shadow-xl p-5 sm:p-8 border border-gray-700">`
  },
  {
    target: `        {/* Notes Section */}
        <div className="bg-gray-800 rounded-2xl shadow-xl p-6 border border-gray-700 mt-6">`,
    replacement: `        {/* Notes Section */}
        <div className="bg-gray-800 rounded-2xl shadow-xl p-5 sm:p-6 border border-gray-700 mt-6">`
  }
]);

// 4. Update CustomerDashboard.jsx
updateFile('src/pages/CustomerDashboard.jsx', [
  {
    target: `      {/* Header */}
      <div className="bg-gray-800 rounded-2xl shadow-xl p-6 mb-6 border border-gray-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/products')}
              className="bg-gray-700 p-2 rounded-xl hover:bg-gray-600 transition"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <div>
               <h1 className="text-2xl font-bold bg-gradient-to-r from-slate-200 to-slate-400 bg-clip-text text-transparent select-none">
                {user?.name || 'زبون مميز'}
              </h1>
              <p className="text-gray-400 text-xs mt-0.5">لوحة التحكم الشخصية</p>
            </div>
          </div>

          {/* زر تسجيل الخروج */}
          <button
            onClick={() => {
              logout();
              navigate('/products');
            }}
            className="flex items-center gap-1.5 bg-red-950/40 hover:bg-red-900/60 border border-red-800 hover:border-red-500/50 px-4 py-2.5 rounded-xl transition text-red-400 font-semibold text-sm shadow-md"
          >
            <LogOut className="w-4 h-4 text-red-400" />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </div>`,
    replacement: `      {/* Header */}
      <div className="bg-gray-800 rounded-2xl shadow-xl p-4 sm:p-6 mb-6 border border-gray-700">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/products')}
              className="bg-gray-700 p-2 rounded-xl hover:bg-gray-600 transition flex-shrink-0"
            >
              <ArrowLeft className="w-5 h-5 sm:w-6 h-6" />
            </button>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-slate-200 to-slate-400 bg-clip-text text-transparent select-none">
                {user?.name || 'زبون مميز'}
              </h1>
              <p className="text-gray-400 text-xs mt-0.5">لوحة التحكم الشخصية</p>
            </div>
          </div>

          {/* زر تسجيل الخروج */}
          <button
            onClick={() => {
              logout();
              navigate('/products');
            }}
            className="flex items-center justify-center gap-1.5 bg-red-950/40 hover:bg-red-900/60 border border-red-800 hover:border-red-500/50 px-3 py-2 sm:px-4 sm:py-2.5 rounded-xl transition text-red-400 font-semibold text-xs sm:text-sm shadow-md w-full sm:w-auto"
          >
            <LogOut className="w-3.5 h-3.5 sm:w-4 h-4 text-red-400" />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </div>`
  },
  {
    target: `      {/* Tabs */}
      <div className="bg-gray-800 rounded-2xl p-2 mb-6 border border-gray-700 flex gap-2">
        <button
          onClick={() => setActiveTab('chat')}
          className={\`flex-1 py-3 px-4 rounded-xl font-semibold transition relative \${
            activeTab === 'chat' 
              ? 'bg-white/10 border border-white/25 text-white shadow-md backdrop-blur-sm' 
              : 'text-gray-400 hover:bg-gray-700'
          }\`}
        >
          <div className="flex items-center justify-center gap-2">
            <MessageCircle className="w-5 h-5" />
            الدردشة
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </div>
        </button>
        <button
          onClick={() => setActiveTab('orders')}
          className={\`flex-1 py-3 px-4 rounded-xl font-semibold transition \${
            activeTab === 'orders' 
              ? 'bg-white/10 border border-white/25 text-white shadow-md backdrop-blur-sm' 
              : 'text-gray-400 hover:bg-gray-700'
          }\`}
        >
          <div className="flex items-center justify-center gap-2">
            <ShoppingBag className="w-5 h-5" />
            طلباتي
          </div>
        </button>
        <button
          onClick={() => setActiveTab('purchased')}
          className={\`flex-1 py-3 px-4 rounded-xl font-semibold transition \${
            activeTab === 'purchased' 
              ? 'bg-white/10 border border-white/25 text-white shadow-md backdrop-blur-sm' 
              : 'text-gray-400 hover:bg-gray-700'
          }\`}
        >
          <div className="flex items-center justify-center gap-2">
            <Package className="w-5 h-5" />
            مشترياتي
          </div>
        </button>
      </div>`,
    replacement: `      {/* Tabs */}
      <div className="bg-gray-800 rounded-2xl p-1 mb-6 border border-gray-700 flex gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar scroll-smooth whitespace-nowrap">
        <button
          onClick={() => setActiveTab('chat')}
          className={\`flex-1 flex-shrink-0 py-2.5 px-3 sm:py-3 sm:px-4 rounded-xl font-semibold transition relative text-xs sm:text-sm \${
            activeTab === 'chat' 
              ? 'bg-white/10 border border-white/25 text-white shadow-md backdrop-blur-sm' 
              : 'text-gray-400 hover:bg-gray-700'
          }\`}
        >
          <div className="flex items-center justify-center gap-1.5 sm:gap-2">
            <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5" />
            <span>الدردشة</span>
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] sm:text-xs w-4.5 h-4.5 sm:w-5 sm:h-5 rounded-full flex items-center justify-center font-bold">
                {unreadCount}
              </span>
            )}
          </div>
        </button>
        <button
          onClick={() => setActiveTab('orders')}
          className={\`flex-1 flex-shrink-0 py-2.5 px-3 sm:py-3 sm:px-4 rounded-xl font-semibold transition text-xs sm:text-sm \${
            activeTab === 'orders' 
              ? 'bg-white/10 border border-white/25 text-white shadow-md backdrop-blur-sm' 
              : 'text-gray-400 hover:bg-gray-700'
          }\`}
        >
          <div className="flex items-center justify-center gap-1.5 sm:gap-2">
            <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
            <span>طلباتي</span>
          </div>
        </button>
        <button
          onClick={() => setActiveTab('purchased')}
          className={\`flex-1 flex-shrink-0 py-2.5 px-3 sm:py-3 sm:px-4 rounded-xl font-semibold transition text-xs sm:text-sm \${
            activeTab === 'purchased' 
              ? 'bg-white/10 border border-white/25 text-white shadow-md backdrop-blur-sm' 
              : 'text-gray-400 hover:bg-gray-700'
          }\`}
        >
          <div className="flex items-center justify-center gap-1.5 sm:gap-2">
            <Package className="w-4 h-4 sm:w-5 sm:h-5" />
            <span>مشترياتي</span>
          </div>
        </button>
      </div>`
  },
  {
    target: `            orders.filter(order => order.customerEmail === user?.email).map((order) => (
              <div key={order.id} className="bg-gray-800 rounded-2xl p-6 border border-gray-700">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="font-bold text-lg">طلب #{order.id}</h3>`,
    replacement: `            orders.filter(order => order.customerEmail === user?.email).map((order) => (
              <div key={order.id} className="bg-gray-800 rounded-2xl p-4 sm:p-6 border border-gray-700">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="font-bold text-lg">طلب #{String(order.id).slice(-6)}</h3>`
  },
  {
    target: `                <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-700/50">
                  <p className="text-slate-200 font-bold text-xl">الإجمالي: {Number(order.total).toLocaleString('en-US')} د.ع</p>
                  <button
                    onClick={() => {
                      setChatOrderId(order.id);
                      setShowChat(true);
                    }}
                    className="flex items-center gap-1.5 bg-white/10 hover:bg-white/15 border border-white/20 text-white px-4 py-2.5 rounded-xl transition text-sm font-semibold backdrop-blur-sm"
                  >
                    <MessageCircle className="w-4 h-4 text-slate-350" />
                    دردشة الطلب
                  </button>
                </div>`,
    replacement: `                <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between mt-3 pt-3 border-t border-gray-700/50">
                  <p className="text-slate-200 font-bold text-lg sm:text-xl">الإجمالي: {Number(order.total).toLocaleString('en-US')} د.ع</p>
                  <button
                    onClick={() => {
                      setChatOrderId(order.id);
                      setShowChat(true);
                    }}
                    className="flex items-center justify-center gap-1.5 bg-white/10 hover:bg-white/15 border border-white/20 text-white px-4 py-2.5 rounded-xl transition text-sm font-semibold backdrop-blur-sm w-full sm:w-auto"
                  >
                    <MessageCircle className="w-4 h-4 text-slate-350" />
                    دردشة الطلب
                  </button>
                </div>`
  },
  {
    target: `            orders.filter(order => order.customerEmail === user?.email && order.status === 'completed').map((order) => (
              <div key={order.id} className="bg-gray-800 rounded-2xl p-6 border border-gray-700">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="font-bold text-lg">طلب #{order.id}</h3>`,
    replacement: `            orders.filter(order => order.customerEmail === user?.email && order.status === 'completed').map((order) => (
              <div key={order.id} className="bg-gray-800 rounded-2xl p-4 sm:p-6 border border-gray-700">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="font-bold text-lg">طلب #{String(order.id).slice(-6)}</h3>`
  },
  {
    target: `                <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-700/50">
                  <p className="text-slate-200 font-bold text-lg">الإجمالي: {Number(order.total).toLocaleString('en-US')} د.ع</p>
                  <button
                    onClick={() => {
                      setChatOrderId(order.id);
                      setShowChat(true);
                    }}
                    className="flex items-center gap-1.5 bg-white/10 hover:bg-white/15 border border-white/20 text-white px-4 py-2.5 rounded-xl transition text-sm font-semibold backdrop-blur-sm"
                  >
                    <MessageCircle className="w-4 h-4 text-slate-350" />
                    دردشة الطلب
                  </button>
                </div>`,
    replacement: `                <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between mt-4 pt-3 border-t border-gray-700/50">
                  <p className="text-slate-200 font-bold text-lg">الإجمالي: {Number(order.total).toLocaleString('en-US')} د.ع</p>
                  <button
                    onClick={() => {
                      setChatOrderId(order.id);
                      setShowChat(true);
                    }}
                    className="flex items-center justify-center gap-1.5 bg-white/10 hover:bg-white/15 border border-white/20 text-white px-4 py-2.5 rounded-xl transition text-sm font-semibold backdrop-blur-sm w-full sm:w-auto"
                  >
                    <MessageCircle className="w-4 h-4 text-slate-350" />
                    دردشة الطلب
                  </button>
                </div>`
  }
]);

// 5. Update AdminDashboard.jsx
updateFile('src/pages/AdminDashboard.jsx', [
  {
    target: `        {/* ── Tabs ── */}
        <div className="flex gap-1.5 sm:gap-2 mb-6 bg-gray-900 p-1 rounded-xl sm:rounded-2xl border border-gray-800">
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={\`flex-1 flex items-center justify-center gap-1 sm:gap-2 py-2 px-1.5 sm:py-3 sm:px-4 rounded-lg sm:rounded-xl font-bold text-xs sm:text-sm transition-all duration-200 whitespace-nowrap \${
                activeTab === t.id
                  ? 'bg-white/10 border border-white/25 text-white shadow-md backdrop-blur-sm'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800'
              }\`}
            >
              <t.icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" />
              <span>{t.label}</span>
            </button>
          ))}
        </div>`,
    replacement: `        {/* ── Tabs ── */}
        <div className="flex gap-1.5 sm:gap-2 mb-6 bg-gray-900 p-1 rounded-xl sm:rounded-2xl border border-gray-800 overflow-x-auto no-scrollbar scroll-smooth whitespace-nowrap justify-start">
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={\`flex-1 flex-shrink-0 flex items-center justify-center gap-1 sm:gap-2 py-2 px-3 sm:py-3 sm:px-4 rounded-lg sm:rounded-xl font-bold text-xs sm:text-sm transition-all duration-200 whitespace-nowrap \${
                activeTab === t.id
                  ? 'bg-white/10 border border-white/25 text-white shadow-md backdrop-blur-sm'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800'
              }\`}
            >
              <t.icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" />
              <span>{t.label}</span>
            </button>
          ))}
        </div>`
  },
  {
    target: `                  <div className="flex items-center justify-between">
                    <p className="text-yellow-400 font-bold text-xl">{Number(order.total).toLocaleString()} د.ع</p>
                    <div className="flex gap-2">
                      {order.status === 'pending' && (
                        <>
                          <button onClick={() => updateOrderStatus(order.id, 'completed')} className="flex items-center gap-1.5 bg-green-500/10 hover:bg-green-500/20 text-green-400 px-3 py-2 rounded-xl border border-green-500/30 transition text-sm">
                            <CheckCircle className="w-4 h-4" /> إكمال
                          </button>
                          <button onClick={() => updateOrderStatus(order.id, 'cancelled')} className="flex items-center gap-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 px-3 py-2 rounded-xl border border-red-500/30 transition text-sm">
                            <XCircle className="w-4 h-4" /> إلغاء
                          </button>
                        </>
                      )}
                      <button 
                        onClick={() => { 
                          setChatOrderId(null);
                          setSelectedUserChat(order.customerEmail); 
                          setShowChat(true); 
                        }} 
                        className="flex items-center gap-1.5 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 px-3 py-2 rounded-xl border border-blue-500/30 transition text-sm font-medium"
                      >
                        <MessageCircle className="w-4 h-4" /> مراسلة
                      </button>
                      <button 
                        onClick={() => { 
                          setChatOrderId(order.id);
                          setShowChat(true); 
                        }} 
                        className="flex items-center gap-1.5 bg-white/10 hover:bg-white/15 border border-white/20 text-white px-3 py-2 rounded-xl transition text-sm font-semibold backdrop-blur-sm"
                      >
                        <MessageCircle className="w-4 h-4 text-slate-350" /> دردشة الطلب
                      </button>
                    </div>
                  </div>`,
    replacement: `                  <div className="mt-4 pt-4 border-t border-gray-800 flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400 text-xs sm:text-sm font-semibold">إجمالي المبلغ:</span>
                      <p className="text-yellow-400 font-extrabold text-lg sm:text-xl">{Number(order.total).toLocaleString()} د.ع</p>
                    </div>
                    <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 w-full">
                      {order.status === 'pending' && (
                        <>
                          <button
                            onClick={() => updateOrderStatus(order.id, 'completed')}
                            className="flex items-center justify-center gap-1 bg-green-500/10 hover:bg-green-500/20 text-green-400 py-2 px-3 rounded-xl border border-green-500/25 transition text-xs font-bold w-full sm:w-auto"
                          >
                            <CheckCircle className="w-3.5 h-3.5" /> إكمال
                          </button>
                          <button
                            onClick={() => updateOrderStatus(order.id, 'cancelled')}
                            className="flex items-center justify-center gap-1 bg-red-500/10 hover:bg-red-500/20 text-red-400 py-2 px-3 rounded-xl border border-red-500/25 transition text-xs font-bold w-full sm:w-auto"
                          >
                            <XCircle className="w-3.5 h-3.5" /> إلغاء
                          </button>
                        </>
                      )}
                      <button 
                        onClick={() => { 
                          setChatOrderId(null);
                          setSelectedUserChat(order.customerEmail); 
                          setShowChat(true); 
                        }} 
                        className="flex items-center justify-center gap-1 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 py-2 px-3 rounded-xl border border-blue-500/25 transition text-xs font-bold w-full sm:w-auto"
                      >
                        <MessageCircle className="w-3.5 h-3.5" /> مراسلة
                      </button>
                      <button 
                        onClick={() => { 
                          setChatOrderId(order.id);
                          setShowChat(true); 
                        }} 
                        className="flex items-center justify-center gap-1 bg-white/10 hover:bg-white/15 border border-white/20 text-white py-2 px-3 rounded-xl transition text-xs font-bold w-full sm:w-auto backdrop-blur-sm"
                      >
                        <MessageCircle className="w-3.5 h-3.5 text-slate-300" /> دردشة الطلب
                      </button>
                    </div>
                  </div>`
  }
]);

// 6. Update Products.jsx hero slider arrows
updateFile('src/pages/Products.jsx', [
  {
    target: `                    <button
                      onClick={() => setCurrentSlide(prev => (prev - 1 + gallery.length) % gallery.length)}
                      className="absolute top-1/2 left-3 sm:left-5 -translate-y-1/2 z-20 w-8 h-8 sm:w-11 sm:h-11 bg-black/40 hover:bg-black/70 text-white rounded-full flex items-center justify-center backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all duration-300 border border-white/10"
                    >
                      <ChevronLeft className="w-4 h-4 sm:w-5 h-5" />
                    </button>
                    <button
                      onClick={() => setCurrentSlide(prev => (prev + 1) % gallery.length)}
                      className="absolute top-1/2 right-3 sm:right-5 -translate-y-1/2 z-20 w-8 h-8 sm:w-11 sm:h-11 bg-black/40 hover:bg-black/70 text-white rounded-full flex items-center justify-center backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all duration-300 border border-white/10"
                    >
                      <ChevronRight className="w-4 h-4 sm:w-5 h-5" />
                    </button>`,
    replacement: `                    <button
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
                    </button>`
  }
]);

console.log('Responsive layouts and button optimization updates complete!');
