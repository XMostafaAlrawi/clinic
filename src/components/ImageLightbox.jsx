import { useState, useRef, useEffect, useCallback } from 'react';
import { X, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';

export default function ImageLightbox({ src, alt, onClose }) {
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [lastTouchDist, setLastTouchDist] = useState(null);
  const imgRef = useRef();
  const containerRef = useRef();

  // إغلاق بـ Escape
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const clampPosition = useCallback((pos, currentScale) => {
    if (!imgRef.current || !containerRef.current) return pos;
    const img = imgRef.current.getBoundingClientRect();
    const container = containerRef.current.getBoundingClientRect();
    const maxX = Math.max(0, (img.width * currentScale - container.width) / 2);
    const maxY = Math.max(0, (img.height * currentScale - container.height) / 2);
    return {
      x: Math.min(maxX, Math.max(-maxX, pos.x)),
      y: Math.min(maxY, Math.max(-maxY, pos.y)),
    };
  }, []);

  const zoom = (delta) => {
    setScale(prev => {
      const next = Math.min(5, Math.max(1, prev + delta));
      if (next === 1) setPosition({ x: 0, y: 0 });
      return next;
    });
  };

  const reset = () => { setScale(1); setPosition({ x: 0, y: 0 }); };

  // Double click to zoom
  const handleDoubleClick = (e) => {
    e.preventDefault();
    if (scale > 1) { reset(); return; }
    const rect = containerRef.current.getBoundingClientRect();
    const offsetX = e.clientX - rect.left - rect.width / 2;
    const offsetY = e.clientY - rect.top - rect.height / 2;
    setScale(2.5);
    setPosition(clampPosition({ x: -offsetX, y: -offsetY }, 2.5));
  };

  // Mouse drag
  const handleMouseDown = (e) => {
    if (scale <= 1) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
  };
  const handleMouseMove = (e) => {
    if (!isDragging) return;
    const newPos = { x: e.clientX - dragStart.x, y: e.clientY - dragStart.y };
    setPosition(clampPosition(newPos, scale));
  };
  const handleMouseUp = () => setIsDragging(false);

  // Wheel zoom
  const handleWheel = (e) => {
    e.preventDefault();
    zoom(e.deltaY < 0 ? 0.3 : -0.3);
  };

  // Touch pinch zoom
  const getTouchDist = (touches) => {
    const dx = touches[0].clientX - touches[1].clientX;
    const dy = touches[0].clientY - touches[1].clientY;
    return Math.sqrt(dx * dx + dy * dy);
  };

  const handleTouchStart = (e) => {
    if (e.touches.length === 2) setLastTouchDist(getTouchDist(e.touches));
    else if (e.touches.length === 1 && scale > 1) {
      setIsDragging(true);
      setDragStart({ x: e.touches[0].clientX - position.x, y: e.touches[0].clientY - position.y });
    }
  };

  const handleTouchMove = (e) => {
    e.preventDefault();
    if (e.touches.length === 2 && lastTouchDist !== null) {
      const dist = getTouchDist(e.touches);
      const delta = (dist - lastTouchDist) * 0.01;
      setLastTouchDist(dist);
      setScale(prev => Math.min(5, Math.max(1, prev + delta)));
    } else if (e.touches.length === 1 && isDragging) {
      const newPos = { x: e.touches[0].clientX - dragStart.x, y: e.touches[0].clientY - dragStart.y };
      setPosition(clampPosition(newPos, scale));
    }
  };

  const handleTouchEnd = () => { setIsDragging(false); setLastTouchDist(null); };

  return (
    <div
      className="fixed inset-0 z-[999] bg-black/95 flex flex-col"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between px-4 py-3 bg-black/60 backdrop-blur-sm flex-shrink-0 z-10">
        <p className="text-white/70 text-sm truncate max-w-xs">{alt}</p>
        <div className="flex items-center gap-2">
          {/* Zoom Out */}
          <button
            onClick={() => zoom(-0.5)}
            disabled={scale <= 1}
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-30 text-white flex items-center justify-center transition"
          >
            <ZoomOut className="w-4 h-4" />
          </button>

          {/* Scale indicator */}
          <span className="text-white/60 text-xs w-12 text-center font-mono">
            {Math.round(scale * 100)}%
          </span>

          {/* Zoom In */}
          <button
            onClick={() => zoom(0.5)}
            disabled={scale >= 5}
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-30 text-white flex items-center justify-center transition"
          >
            <ZoomIn className="w-4 h-4" />
          </button>

          {/* Reset */}
          <button
            onClick={reset}
            disabled={scale === 1}
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-30 text-white flex items-center justify-center transition"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {/* Close */}
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-red-500/20 hover:bg-red-500/40 text-red-400 flex items-center justify-center transition mr-2"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Image Container */}
      <div
        ref={containerRef}
        className="flex-1 overflow-hidden flex items-center justify-center"
        onDoubleClick={handleDoubleClick}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        style={{ cursor: scale > 1 ? (isDragging ? 'grabbing' : 'grab') : 'zoom-in' }}
      >
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          draggable={false}
          className="max-w-full max-h-full object-contain select-none"
          style={{
            transform: `scale(${scale}) translate(${position.x / scale}px, ${position.y / scale}px)`,
            transition: isDragging ? 'none' : 'transform 0.2s ease',
          }}
        />
      </div>

      {/* Bottom hint */}
      <div className="text-center py-3 text-white/30 text-xs flex-shrink-0">
        دبل-كليك للزوم · سحب للتحريك · عجلة الماوس للتكبير · ESC للإغلاق
      </div>
    </div>
  );
}
