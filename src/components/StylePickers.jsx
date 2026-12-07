import React from 'react';
import { Check } from 'lucide-react';
import {
  STOREFRONT_THEME_LIST,
  HEADER_LAYOUTS,
  MOTION_STYLES,
} from '../lib/storefrontConfig';

export function ThemePicker({ value, onChange, lang = 'ar' }) {
  const isAr = lang === 'ar';
  return (
    <div className="grid grid-cols-2 gap-2.5">
      {STOREFRONT_THEME_LIST.map((theme) => {
        const active = value === theme.id;
        return (
          <button
            key={theme.id}
            type="button"
            onClick={() => onChange(theme.id)}
            className={`relative p-3 rounded-2xl border text-start transition-all min-h-[74px] flex flex-col justify-between gap-2 ${
              active
                ? 'border-stone-900 ring-2 ring-stone-900/15 bg-stone-50/70'
                : 'border-stone-200 bg-white hover:border-stone-300'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              {/* 3-color mini palette: --sf-bg, --sf-accent, --sf-text */}
              <div className="flex items-center -space-x-1 rtl:space-x-reverse">
                <span
                  className="w-6 h-6 rounded-full border border-black/15 shadow-xs"
                  style={{ backgroundColor: theme.vars['--sf-bg'] }}
                  title="Background"
                />
                <span
                  className="w-6 h-6 rounded-full border border-black/15 shadow-xs"
                  style={{ backgroundColor: theme.vars['--sf-accent'] }}
                  title="Accent"
                />
                <span
                  className="w-6 h-6 rounded-full border border-black/15 shadow-xs"
                  style={{ backgroundColor: theme.vars['--sf-text'] }}
                  title="Text"
                />
              </div>

              {active && (
                <span className="w-5 h-5 rounded-full bg-stone-900 text-white flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3 stroke-[3]" />
                </span>
              )}
            </div>

            <div className="text-xs font-bold text-stone-900 truncate">
              {isAr ? theme.nameAr : theme.name}
            </div>
          </button>
        );
      })}
    </div>
  );
}

function HeaderWireframe({ id, active }) {
  const stroke = active ? '#18181B' : '#78716C';
  const fillSoft = active ? '#E7E5E4' : '#F5F5F4';
  const accent = active ? '#18181B' : '#A8A29E';

  if (id === 'full-cover') {
    return (
      <svg viewBox="0 0 120 68" className="w-full h-14 rounded-lg border border-stone-200/80 bg-white">
        <rect x="0" y="0" width="120" height="48" fill={accent} opacity="0.22" />
        <rect x="0" y="28" width="120" height="20" fill={accent} opacity="0.45" />
        <rect x="10" y="34" width="52" height="5" rx="2.5" fill="#FFFFFF" />
        <rect x="10" y="42" width="34" height="3" rx="1.5" fill="#FFFFFF" opacity="0.8" />
        <rect x="10" y="54" width="28" height="7" rx="3.5" fill={fillSoft} />
        <rect x="42" y="54" width="28" height="7" rx="3.5" fill={fillSoft} />
      </svg>
    );
  }

  if (id === 'clean-centered') {
    return (
      <svg viewBox="0 0 120 68" className="w-full h-14 rounded-lg border border-stone-200/80 bg-white">
        <circle cx="60" cy="18" r="10" fill={accent} opacity="0.25" stroke={stroke} strokeWidth="1.2" />
        <rect x="36" y="34" width="48" height="5" rx="2.5" fill={stroke} />
        <rect x="44" y="43" width="32" height="3" rx="1.5" fill={accent} opacity="0.55" />
        <line x1="48" y1="52" x2="72" y2="52" stroke={stroke} strokeWidth="1" opacity="0.35" />
        <rect x="38" y="56" width="20" height="6" rx="3" fill={fillSoft} />
        <rect x="62" y="56" width="20" height="6" rx="3" fill={fillSoft} />
      </svg>
    );
  }

  // compact-card
  return (
    <svg viewBox="0 0 120 68" className="w-full h-14 rounded-lg border border-stone-200/80 bg-stone-50">
      <rect x="8" y="8" width="104" height="52" rx="8" fill="#FFFFFF" stroke={stroke} strokeWidth="1" opacity="0.85" />
      <rect x="15" y="16" width="18" height="18" rx="5" fill={accent} opacity="0.3" />
      <rect x="39" y="18" width="46" height="5" rx="2.5" fill={stroke} />
      <rect x="39" y="27" width="32" height="3" rx="1.5" fill={accent} opacity="0.55" />
      <rect x="15" y="43" width="28" height="9" rx="4.5" fill={fillSoft} />
      <rect x="47" y="43" width="28" height="9" rx="4.5" fill={fillSoft} />
      <rect x="79" y="43" width="26" height="9" rx="4.5" fill={fillSoft} />
    </svg>
  );
}

export function HeaderLayoutPicker({ value, onChange, lang = 'ar' }) {
  const isAr = lang === 'ar';
  return (
    <div className="grid grid-cols-3 gap-2">
      {HEADER_LAYOUTS.map((layout) => {
        const active = value === layout.id;
        return (
          <button
            key={layout.id}
            type="button"
            onClick={() => onChange(layout.id)}
            className={`p-2 rounded-2xl border text-start flex flex-col gap-2 transition-all ${
              active
                ? 'border-stone-900 ring-2 ring-stone-900/15 bg-stone-50/80'
                : 'border-stone-200 bg-white hover:border-stone-300'
            }`}
          >
            <HeaderWireframe id={layout.id} active={active} />
            <div className="px-0.5">
              <div className="text-[11px] font-bold text-stone-900 leading-tight">
                {isAr ? layout.nameAr : layout.name}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}

export function MotionStylePicker({ value, onChange, lang = 'ar' }) {
  const isAr = lang === 'ar';
  return (
    <div className="grid grid-cols-2 gap-2">
      {MOTION_STYLES.map((style) => {
        const active = value === style.id;
        return (
          <button
            key={style.id}
            type="button"
            onClick={() => onChange(style.id)}
            className={`p-3 rounded-2xl border text-start transition-all min-h-[60px] flex flex-col justify-between gap-1 ${
              active
                ? 'border-stone-900 ring-2 ring-stone-900/15 bg-stone-900 text-white'
                : 'border-stone-200 bg-white text-stone-900 hover:border-stone-300'
            }`}
          >
            <div className="text-xs font-bold leading-snug">
              {isAr ? style.nameAr : style.name}
            </div>
            <div className={`text-[10px] leading-snug ${active ? 'text-white/75' : 'text-stone-500'}`}>
              {isAr ? style.descAr : style.desc}
            </div>
          </button>
        );
      })}
    </div>
  );
}
