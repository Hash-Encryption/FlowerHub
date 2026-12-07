import React from 'react';
import { ArrowUp, ArrowDown, Eye, EyeOff, Pencil } from 'lucide-react';

export default function CanvasSelectionBar({
  label,
  isHidden = false,
  canMoveUp = false,
  canMoveDown = false,
  canReorder = false,
  canHide = false,
  onMoveUp,
  onMoveDown,
  onToggleHide,
  onEdit,
  lang = 'ar',
}) {
  const isAr = lang === 'ar';

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-stone-900/95 text-white shadow-lg border border-white/15 backdrop-blur-md text-[11px] font-semibold select-none"
    >
      <span className="px-1.5 text-white/80 font-bold truncate max-w-[110px]">
        {label}
      </span>

      {canReorder && (
        <>
          <button
            type="button"
            onClick={onMoveUp}
            disabled={!canMoveUp}
            aria-label={isAr ? 'تحريك للأعلى' : 'Move Up'}
            title={isAr ? 'تحريك للأعلى' : 'Move Up'}
            className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-white/15 disabled:opacity-30 disabled:pointer-events-none transition-colors"
          >
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onMoveDown}
            disabled={!canMoveDown}
            aria-label={isAr ? 'تحريك للأسفل' : 'Move Down'}
            title={isAr ? 'تحريك للأسفل' : 'Move Down'}
            className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-white/15 disabled:opacity-30 disabled:pointer-events-none transition-colors"
          >
            <ArrowDown className="w-3.5 h-3.5" />
          </button>
        </>
      )}

      {canHide && (
        <button
          type="button"
          onClick={onToggleHide}
          aria-label={isHidden ? (isAr ? 'إظهار' : 'Show') : isAr ? 'إخفاء' : 'Hide'}
          title={isHidden ? (isAr ? 'إظهار' : 'Show') : isAr ? 'إخفاء' : 'Hide'}
          className="h-7 px-2 rounded-full flex items-center gap-1 hover:bg-white/15 transition-colors"
        >
          {isHidden ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
          <span>{isHidden ? (isAr ? 'إظهار' : 'Show') : isAr ? 'إخفاء' : 'Hide'}</span>
        </button>
      )}

      <button
        type="button"
        onClick={onEdit}
        className="h-7 px-2.5 rounded-full bg-white text-stone-900 hover:bg-stone-100 flex items-center gap-1 font-bold transition-colors"
      >
        <Pencil className="w-3 h-3" />
        <span>{isAr ? 'تعديل' : 'Edit'}</span>
      </button>
    </div>
  );
}
