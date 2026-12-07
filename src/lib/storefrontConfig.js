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

export const DEFAULT_ORDER_OPTIONS = {
  fulfillment_modes: ['pickup', 'delivery', 'gift'],
  show_timing_picker: true,
  allow_prep_tweaks: true,
  allow_gift_note: true,
  request_photo_before_dispatch: true,
  enable_quick_addons: false,
};

export const DEFAULT_QUICK_ADDONS = [
  {
    id: 'topper',
    name_en: 'Gold Acrylic Topper',
    name_ar: 'تغريسة أكريليك ذهبية',
    price_sar: 15,
    enabled: true,
  },
  {
    id: 'balloon',
    name_en: 'Helium Balloon',
    name_ar: 'بالون هيليوم',
    price_sar: 10,
    enabled: true,
  },
  {
    id: 'chocolate',
    name_en: 'Mini Chocolate Box',
    name_ar: 'بوكس شوكولاتة ميني',
    price_sar: 45,
    enabled: true,
  },
];

const VALID_FULFILLMENT = ['pickup', 'delivery', 'gift'];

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

  const rawOpts = cfg.order_options && typeof cfg.order_options === 'object' ? cfg.order_options : {};
  const rawModes = Array.isArray(rawOpts.fulfillment_modes)
    ? rawOpts.fulfillment_modes.filter((m) => VALID_FULFILLMENT.includes(m))
    : [];
  const fulfillment_modes = rawModes.length > 0 ? rawModes : [...DEFAULT_ORDER_OPTIONS.fulfillment_modes];

  const order_options = {
    fulfillment_modes,
    show_timing_picker: rawOpts.show_timing_picker !== false,
    allow_prep_tweaks: rawOpts.allow_prep_tweaks !== false,
    allow_gift_note: rawOpts.allow_gift_note !== false,
    request_photo_before_dispatch: rawOpts.request_photo_before_dispatch !== false,
    enable_quick_addons: Boolean(rawOpts.enable_quick_addons),
  };

  const quick_addons =
    Array.isArray(cfg.quick_addons) && cfg.quick_addons.length > 0
      ? cfg.quick_addons.slice(0, 3).map((a, idx) => {
          const fallback = DEFAULT_QUICK_ADDONS[idx] || DEFAULT_QUICK_ADDONS[0];
          return {
            id: a.id || fallback.id,
            name_en: a.name_en ?? fallback.name_en,
            name_ar: a.name_ar ?? fallback.name_ar,
            price_sar: Number(a.price_sar ?? fallback.price_sar) || 0,
            enabled: a.enabled !== false,
          };
        })
      : DEFAULT_QUICK_ADDONS.map((a) => ({ ...a }));

  return {
    cover_url: cfg.cover_url || null,
    section_order,
    hidden_sections,
    ready_today_title_ar: cfg.ready_today_title_ar || 'جاهز اليوم',
    ready_today_title_en: cfg.ready_today_title_en || 'Ready Today',
    order_options,
    quick_addons,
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

export function generateOrderId() {
  return `FLW-${Math.floor(1000 + Math.random() * 9000)}`;
}

function formatPair(ar, en, format) {
  const a = String(ar || '').trim();
  const e = String(en || '').trim();
  if (format === 'ar') return a || e;
  if (format === 'en') return e || a;
  if (a && e && a.toLowerCase() !== e.toLowerCase()) return `${a} | ${e}`;
  return a || e;
}

const FULFILLMENT_LABELS = {
  pickup: { ar: 'استلام من الفرع', en: 'Store Pickup' },
  delivery: { ar: 'توصيل', en: 'Delivery' },
  gift: { ar: 'إهداء لشخص آخر', en: 'Gift Delivery' },
};

const TIMING_LABELS = {
  asap: { ar: 'أقرب وقت', en: 'ASAP' },
  today: { ar: 'اليوم', en: 'Today' },
  later: { ar: 'غداً / موعد آخر', en: 'Tomorrow / Later' },
};

const PREP_LABELS = {
  as_shown: { ar: 'مطابق للصورة', en: 'As Shown in Photo' },
  tweak: {
    ar: 'تعديل الألوان/التغليف (يُؤكد بالواتساب)',
    en: 'Tweak Colors / Wrap (confirm in chat)',
  },
};

export function buildWhatsAppOrderMessage(order, shop = {}, format = 'bilingual') {
  const shopName = formatPair(
    shop.name_ar || shop.shopNameAr,
    shop.name_en || shop.shopNameEn,
    format
  );
  const orderId = order?.orderId || generateOrderId();
  const timestamp =
    order?.createdAtLabel ||
    new Date().toLocaleString(format === 'ar' ? 'ar-SA' : 'en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

  const headerTitle =
    format === 'ar'
      ? `*طلب جديد* — ${shopName}`
      : format === 'en'
        ? `*NEW ORDER* — ${shopName}`
        : `*طلب جديد | NEW ORDER* — ${shopName}`;

  const lines = [headerTitle, `*#${orderId}* • ${timestamp}`, '━━━━━━━━━━━━━━━━━━', ''];

  const items = order?.items || [];
  let subtotal = 0;

  items.forEach((item) => {
    const qty = Number(item.quantity || 1);
    const unitPrice = Number(item.price_sar ?? item.price ?? 0);
    const addons = Array.isArray(item.addons) ? item.addons : [];
    const addonsTotal = addons.reduce((s, a) => s + Number(a.price_sar ?? a.price ?? 0), 0);
    subtotal += (unitPrice + addonsTotal) * qty;

    const itemTitle = formatPair(item.titleAr || item.name_ar, item.titleEn || item.name_en, format);
    lines.push(`*${qty}x* ${itemTitle}`);
    lines.push(`   • ${unitPrice} SAR`);

    if (item.prepMode && PREP_LABELS[item.prepMode]) {
      lines.push(`   • ${formatPair(PREP_LABELS[item.prepMode].ar, PREP_LABELS[item.prepMode].en, format)}`);
    }

    if (addons.length > 0) {
      lines.push(
        format === 'ar'
          ? '   • إضافات:'
          : format === 'en'
            ? '   • Add-ons:'
            : '   • إضافات | Add-ons:'
      );
      addons.forEach((addon) => {
        const addonName = formatPair(addon.name_ar || addon.nameAr, addon.name_en || addon.nameEn, format);
        lines.push(`     + ${addonName} (${Number(addon.price_sar ?? addon.price ?? 0)} SAR)`);
      });
    }

    if (item.giftNote && item.giftNote.trim()) {
      const cardPrefix =
        format === 'ar' ? 'بطاقة' : format === 'en' ? 'Card' : 'بطاقة | Card';
      lines.push(`   • ${cardPrefix}: "${item.giftNote.trim()}"`);
    }

    lines.push('');
  });

  const handover = order?.handover || {};
  const modeKey = FULFILLMENT_LABELS[handover.mode] ? handover.mode : 'delivery';
  const modeText = formatPair(FULFILLMENT_LABELS[modeKey].ar, FULFILLMENT_LABELS[modeKey].en, format);
  const timingText =
    handover.timing && TIMING_LABELS[handover.timing]
      ? ` • ${formatPair(TIMING_LABELS[handover.timing].ar, TIMING_LABELS[handover.timing].en, format)}`
      : '';

  lines.push('━━━━━━━━━━━━━━━━━━');
  lines.push(
    format === 'ar'
      ? '*الاستلام*'
      : format === 'en'
        ? '*HANDOVER*'
        : '*الاستلام | HANDOVER*'
  );
  lines.push(`• ${modeText}${timingText}`);

  const rName = String(handover.recipientName || '').trim();
  const rPhone = String(handover.recipientPhone || '').trim();
  if (rName || rPhone) {
    const recLabel =
      format === 'ar' ? 'المستلم' : format === 'en' ? 'Recipient' : 'المستلم | Recipient';
    const recVal = [rName, rPhone].filter(Boolean).join(' — ');
    lines.push(`• ${recLabel}: ${recVal}`);
  }

  const area = String(handover.area || '').trim();
  if (area) {
    const areaLabel =
      format === 'ar' ? 'المنطقة' : format === 'en' ? 'Area' : 'المنطقة | Area';
    lines.push(`• ${areaLabel}: ${area}`);
  }

  if (handover.requestPhoto) {
    const photoLine =
      format === 'ar'
        ? '• صورة قبل التوصيل ✓'
        : format === 'en'
          ? '• Photo before dispatch ✓'
          : '• صورة قبل التوصيل | Photo before dispatch ✓';
    lines.push(photoLine);
  }

  lines.push('');
  lines.push('━━━━━━━━━━━━━━━━━━');

  const finalTotal = Number(order?.totalSar ?? subtotal);
  lines.push(
    format === 'ar'
      ? `*المجموع: ${finalTotal} ر.س*`
      : format === 'en'
        ? `*SUBTOTAL: ${finalTotal} SAR*`
        : `*المجموع | SUBTOTAL: ${finalTotal} SAR*`
  );

  if (modeKey !== 'pickup') {
    lines.push(
      format === 'ar'
        ? 'التوصيل: يُحدد بالواتساب'
        : format === 'en'
          ? 'Delivery: Confirmed in chat'
          : 'التوصيل | Delivery: يُحدد بالواتساب | Confirmed in chat'
    );
  }

  lines.push(
    format === 'ar'
      ? `*الإجمالي: ${finalTotal} ر.س*`
      : format === 'en'
        ? `*TOTAL: ${finalTotal} SAR*`
        : `*الإجمالي | TOTAL: ${finalTotal} SAR*`
  );

  return lines.join('\n');
}
