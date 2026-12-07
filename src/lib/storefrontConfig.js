// Single source of truth for FlowerHub Storefront themes, header layouts, motion styles, and config normalization.

export const STOREFRONT_THEMES = {
  'botanical-olive': {
    id: 'botanical-olive',
    name: 'Botanical Olive',
    nameAr: 'أوليف نباتي فاخر',
    isDark: false,
    vars: {
      '--sf-bg': '#F8F7F4',
      '--sf-surface': '#FFFFFF',
      '--sf-border': '#E6E3DC',
      '--sf-text': '#18221D',
      '--sf-muted': '#5B6861',
      '--sf-accent': '#233D32',
      '--sf-accent-text': '#FFFFFF',
      '--sf-badge-bg': '#E9F0EC',
      '--sf-badge-text': '#1D352B',
    },
  },
  'noir-gold': {
    id: 'noir-gold',
    name: 'Noir & Gold',
    nameAr: 'نوار وذهب فاخر',
    isDark: true,
    vars: {
      '--sf-bg': '#0E0E10',
      '--sf-surface': '#18181C',
      '--sf-border': '#2B2A2F',
      '--sf-text': '#F5F3EE',
      '--sf-muted': '#A39F96',
      '--sf-accent': '#D4AF37',
      '--sf-accent-text': '#111111',
      '--sf-badge-bg': '#292416',
      '--sf-badge-text': '#E6C766',
    },
  },
  'velvet-rose': {
    id: 'velvet-rose',
    name: 'Velvet Rose',
    nameAr: 'مخمل الروز والبورغندي',
    isDark: false,
    vars: {
      '--sf-bg': '#FDF6F7',
      '--sf-surface': '#FFFFFF',
      '--sf-border': '#F0DCE1',
      '--sf-text': '#2A161C',
      '--sf-muted': '#7A5B64',
      '--sf-accent': '#9E3B56',
      '--sf-accent-text': '#FFFFFF',
      '--sf-badge-bg': '#F9E6EB',
      '--sf-badge-text': '#832B44',
    },
  },
  'minimal-stone': {
    id: 'minimal-stone',
    name: 'Minimal Stone',
    nameAr: 'حجر نقي مينيمال',
    isDark: false,
    vars: {
      '--sf-bg': '#F4F3F1',
      '--sf-surface': '#FFFFFF',
      '--sf-border': '#E4E1DC',
      '--sf-text': '#171615',
      '--sf-muted': '#635F5A',
      '--sf-accent': '#2C2A29',
      '--sf-accent-text': '#FFFFFF',
      '--sf-badge-bg': '#EAE8E4',
      '--sf-badge-text': '#2C2A29',
    },
  },
};

export const STOREFRONT_THEME_LIST = [
  STOREFRONT_THEMES['botanical-olive'],
  STOREFRONT_THEMES['noir-gold'],
  STOREFRONT_THEMES['velvet-rose'],
  STOREFRONT_THEMES['minimal-stone'],
];

export const HEADER_LAYOUTS = [
  {
    id: 'compact-card',
    name: 'Compact Card',
    nameAr: 'بطاقة مدمجة',
    desc: 'Rounded card with logo badge & info row',
    descAr: 'بطاقة أنيقة مع شعار ومعلومات المتجر',
  },
  {
    id: 'full-cover',
    name: 'Full Cover Photo',
    nameAr: 'غلاف صورة كامل',
    desc: 'Edge-to-edge cover photo with title overlay',
    descAr: 'صورة غلاف عريضة مع العنوان فوقها',
  },
  {
    id: 'clean-centered',
    name: 'Clean & Centered',
    nameAr: 'تصميم مركزي بسيط',
    desc: 'Centered avatar, serif title & tagline',
    descAr: 'شعار واسم متجر متمركز ببساطة',
  },
];

export const MOTION_STYLES = [
  {
    id: 'smooth-scroll',
    name: 'Smooth Auto-Scroll',
    nameAr: 'تمرير انسيابي تلقائي',
    desc: 'Gentle continuous horizontal reel',
    descAr: 'شريط متحرك بانسيابية هادئة',
  },
  {
    id: 'center-focus',
    name: '3D Center Focus',
    nameAr: 'تركيز مركزي ثلاثي الأبعاد',
    desc: 'Centered bouquet scales up as you swipe',
    descAr: 'تكبير الباقة الوسطى أثناء التصفح',
  },
  {
    id: 'contrast-stage',
    name: 'Luxury Contrast Stage',
    nameAr: 'منصة عرض عالية التباين',
    desc: 'High-contrast spotlight framing',
    descAr: 'إطار عرض داكن يبرز الأسعار والشارات',
  },
  {
    id: 'full-editorial',
    name: 'Full-Width Editorial',
    nameAr: 'بطاقة عرض عريضة',
    desc: 'Single wide showcase card with arrows',
    descAr: 'بطاقة كبيرة واحدة مع أسهم تنقل',
  },
];

const THEME_ALIAS_MAP = {
  botanical: 'botanical-olive',
  'botanical-olive': 'botanical-olive',
  noir: 'noir-gold',
  'noir-gold': 'noir-gold',
  velvet: 'velvet-rose',
  'velvet-rose': 'velvet-rose',
  minimal: 'minimal-stone',
  stone: 'minimal-stone',
  'minimal-stone': 'minimal-stone',
};

const HERO_ALIAS_MAP = {
  qlub: 'compact-card',
  qlub_card: 'compact-card',
  'compact-card': 'compact-card',
  editorial: 'full-cover',
  'full-cover': 'full-cover',
  minimal: 'clean-centered',
  'clean-centered': 'clean-centered',
};

const MOTION_ALIAS_MAP = {
  marquee: 'smooth-scroll',
  'smooth-scroll': 'smooth-scroll',
  coverflow: 'center-focus',
  'center-focus': 'center-focus',
  spotlight: 'contrast-stage',
  'contrast-stage': 'contrast-stage',
  editorial_deck: 'full-editorial',
  'full-editorial': 'full-editorial',
};

export function normalizeThemeId(raw) {
  return THEME_ALIAS_MAP[raw] || 'botanical-olive';
}

export function normalizeHeroStyle(raw) {
  return HERO_ALIAS_MAP[raw] || 'compact-card';
}

export function normalizeMotionStyle(raw) {
  return MOTION_ALIAS_MAP[raw] || 'smooth-scroll';
}

export function getThemeDefinition(rawThemeId) {
  const id = normalizeThemeId(rawThemeId);
  return STOREFRONT_THEMES[id] || STOREFRONT_THEMES['botanical-olive'];
}

export function normalizeStorefrontConfig(raw) {
  const cfg = raw && typeof raw === 'object' ? raw : {};
  const validOrder = Array.isArray(cfg.section_order)
    ? cfg.section_order.filter((id) => id === 'ready_today' || id === 'menu')
    : [];
  const section_order =
    validOrder.length === 2 && validOrder[0] !== validOrder[1]
      ? validOrder
      : ['ready_today', 'menu'];

  const hidden_sections = Array.isArray(cfg.hidden_sections)
    ? Array.from(
        new Set(
          cfg.hidden_sections.filter((id) =>
            ['ready_today', 'menu', 'whatsapp_bar'].includes(id)
          )
        )
      )
    : [];

  return {
    cover_url: cfg.cover_url || null,
    section_order,
    hidden_sections,
    ready_today_title_ar: cfg.ready_today_title_ar || 'جاهز اليوم',
    ready_today_title_en: cfg.ready_today_title_en || 'Ready Today',
  };
}

export function sanitizeWhatsAppNumber(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('05') && digits.length === 10) {
    return `966${digits.slice(1)}`;
  }
  if (digits.startsWith('5') && digits.length === 9) {
    return `966${digits}`;
  }
  return digits;
}

export function buildBouquetWhatsAppMessage({ bouquet, shopName, lang = 'ar' }) {
  const isAr = lang === 'ar';
  const title = isAr
    ? bouquet?.titleAr || bouquet?.name_ar || ''
    : bouquet?.titleEn || bouquet?.name_en || bouquet?.titleAr || bouquet?.name_ar || '';
  const price = Number(bouquet?.price_sar ?? bouquet?.price ?? 0);

  if (isAr) {
    return `السلام عليكم، أرغب بطلب باقة "${title}" (${price} ر.س) من ${shopName || 'المتجر'}.`;
  }
  return `Hello ${shopName || 'there'}, I would like to order "${title}" (${price} SAR).`;
}
