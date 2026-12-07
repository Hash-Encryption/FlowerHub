import React, { useState, useEffect, useRef, useCallback } from 'react';

const PEEK_PX = 116;

function getDetentHeights(vh) {
  return {
    peek: PEEK_PX,
    half: Math.max(260, Math.round(vh * 0.46)),
    tall: Math.max(380, Math.round(vh * 0.76)),
  };
}

export default function CalmCanvasDock({
  detent = 'half',
  onDetentChange,
  onHeightChange,
  headerContent,
  children,
  lang = 'ar',
}) {
  const isAr = lang === 'ar';
  const [vh, setVh] = useState(() =>
    typeof window !== 'undefined' ? window.innerHeight : 800
  );
  const [dragHeight, setDragHeight] = useState(null);
  const dragRef = useRef({
    active: false,
    startY: 0,
    startHeight: 0,
    moved: false,
  });

  useEffect(() => {
    const onResize = () => setVh(window.innerHeight);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const heights = getDetentHeights(vh);
  const resolvedHeight = dragHeight ?? heights[detent] ?? heights.half;

  useEffect(() => {
    onHeightChange?.(resolvedHeight);
  }, [resolvedHeight, onHeightChange]);

  const cycleDetent = useCallback(() => {
    const next = detent === 'half' ? 'tall' : detent === 'tall' ? 'peek' : 'half';
    onDetentChange?.(next);
  }, [detent, onDetentChange]);

  const handlePointerDown = (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    dragRef.current = {
      active: true,
      startY: e.clientY,
      startHeight: heights[detent] ?? heights.half,
      moved: false,
    };
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current.active) return;
    const deltaY = dragRef.current.startY - e.clientY;
    if (Math.abs(deltaY) > 6) {
      dragRef.current.moved = true;
    }
    const nextH = Math.min(
      Math.round(vh * 0.86),
      Math.max(96, dragRef.current.startHeight + deltaY)
    );
    setDragHeight(nextH);
  };

  const handlePointerUp = () => {
    if (!dragRef.current.active) return;
    const { moved } = dragRef.current;
    dragRef.current.active = false;

    if (!moved) {
      setDragHeight(null);
      cycleDetent();
      return;
    }

    const current = dragHeight ?? heights[detent];
    const entries = [
      ['peek', heights.peek],
      ['half', heights.half],
      ['tall', heights.tall],
    ];
    let nearest = detent;
    let bestDist = Infinity;
    for (const [key, h] of entries) {
      const dist = Math.abs(current - h);
      if (dist < bestDist) {
        bestDist = dist;
        nearest = key;
      }
    }
    setDragHeight(null);
    onDetentChange?.(nearest);
  };

  const handleFocusCapture = (e) => {
    const tag = e.target?.tagName;
    if ((tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') && detent === 'peek') {
      onDetentChange?.('half');
    }
  };

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className="fixed bottom-0 inset-x-0 z-30 flex justify-center pointer-events-none px-0 sm:px-3"
    >
      <div
        style={{
          height: `${resolvedHeight}px`,
          paddingBottom: 'env(safe-area-inset-bottom, 0px)',
        }}
        className={`pointer-events-auto w-full max-w-2xl bg-white/98 backdrop-blur-xl rounded-t-3xl border-t border-x border-stone-200/90 shadow-[0_-12px_40px_rgba(0,0,0,0.12)] flex flex-col overflow-hidden ${
          dragHeight === null ? 'transition-[height] duration-300 ease-out' : ''
        }`}
      >
        {/* Drag Handle Header ONLY has touch-action: none */}
        <div
          style={{ touchAction: 'none' }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="shrink-0 pt-2.5 pb-2 px-4 cursor-grab active:cursor-grabbing select-none border-b border-stone-100"
        >
          <div className="flex justify-center mb-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                cycleDetent();
              }}
              aria-label={isAr ? 'تغيير ارتفاع اللوحة' : 'Toggle dock height'}
              className="w-11 h-1.5 rounded-full bg-stone-300 hover:bg-stone-400 transition-colors"
            />
          </div>
          {headerContent}
        </div>

        {/* Scrollable Inner Content Area with overscroll-behavior: contain */}
        <div
          onFocusCapture={handleFocusCapture}
          className="flex-1 overflow-y-auto overscroll-contain px-4 py-3.5"
        >
          {children}
        </div>
      </div>
    </div>
  );
}
