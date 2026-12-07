import React, { useState, useMemo } from 'react';
import {
  MapPin,
  Phone,
  MessageCircle,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Clock,
  Eye,
  PauseCircle,
  Globe,
  ShoppingBag,
} from 'lucide-react';
import {
  getThemeDefinition,
  normalizeHeroStyle,
  normalizeMotionStyle,
  normalizeStorefrontConfig,
  sanitizeWhatsAppNumber,
  buildWhatsAppOrderMessage,
  generateOrderId,
} from '../lib/storefrontConfig';
import CanvasSelectionBar from './CanvasSelectionBar';
import CustomizeArrangementSheet from './CustomizeArrangementSheet';
import BagDrawer from './BagDrawer';
import PostOrderReceiptModal from './PostOrderReceiptModal';
import WhatsAppOrderPreviewModal from './WhatsAppOrderPreviewModal';
import FloristOrderSlipModal from './FloristOrderSlipModal';

const FALLBACK_BOUQUET_IMG =
  'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?auto=format&fit=crop&w=800&q=80';
const FALLBACK_COVER_IMG =
  'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=1200&q=80';

function InstagramIcon({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

export default function StorefrontView({
  config = {},
  bouquets = [],
  categories = [],
  lang = 'ar',
  mode = 'public', // 'public' | 'editor'
  isPreview = false,
  selectedSection = null,
  onSelectSection,
  onSectionAction,
  onOrderClick,
  onOrderLogged,
  onEditWhatsApp,
  onToggleLang,
  dockHeight = 340,
  sectionRefs,
}) {
  const isAr = lang === 'ar';
  const isEditorInteractive = mode === 'editor' && !isPreview;

  const themeDef = useMemo(() => getThemeDefinition(config.theme), [config.theme]);
  const heroStyle = useMemo(
    () => normalizeHeroStyle(config.hero_style ?? config.heroStyle),
    [config.hero_style, config.heroStyle]
  );
  const motionStyle = useMemo(
    () => normalizeMotionStyle(config.motion_style ?? config.specialsStyle),
    [config.motion_style, config.specialsStyle]
  );
  const sfConfig = useMemo(
    () => normalizeStorefrontConfig(config.storefront_config),
    [config.storefront_config]
  );

  const [selectedCategory, setSelectedCategory] = useState('all');
  const [carouselIdx, setCarouselIdx] = useState(0);

  // Ordering, Bag & Receipt state
  const [activeBouquet, setActiveBouquet] = useState(null);
  const [bagItems, setBagItems] = useState([]);
  const [bagHandover, setBagHandover] = useState(null);
  const [bagOpen, setBagOpen] = useState(false);
  const [completedOrder, setCompletedOrder] = useState(null);
  const [receiptOpen, setReceiptOpen] = useState(false);
  const [editorTicketOpen, setEditorTicketOpen] = useState(false);
  const [slipOpen, setSlipOpen] = useState(false);

  const shopName = isAr
    ? config.name_ar || config.shopNameAr || 'متجر الزهور'
    : config.name_en || config.shopNameEn || config.name_ar || config.shopNameAr || 'Flower Boutique';

  const tagline = isAr
    ? config.tagline_ar || config.taglineAr || ''
    : config.tagline_en || config.taglineEn || config.tagline_ar || config.taglineAr || '';

  const cleanPhone = sanitizeWhatsAppNumber(
    config.whatsapp_number ?? config.whatsapp ?? config.phone ?? ''
  );

  const logoUrl = config.logo_url || config.logoUrl || '';
  const coverUrl = sfConfig.cover_url || FALLBACK_COVER_IMG;
  const city = config.city || '';
  const deliveryNote = config.delivery_note || config.deliveryNote || '';
  const prepTimeText = config.prep_time_text || config.prepTimeText || '';
  const workingHours = config.working_hours || '';
  const mapsUrl = config.maps_url || config.mapsUrl || '';
  const instagramUrl = config.instagram_url || config.instagramUrl || '';
  const isPaused = Boolean(config.is_paused);

  const locationLine = [city, deliveryNote].filter(Boolean).join(' • ');
  const monogram = (shopName || 'F').trim().charAt(0).toUpperCase();

  // Normalize bouquets
  const normalizedBouquets = useMemo(
    () =>
      (bouquets || []).map((b) => ({
        id: b.id,
        categoryId: b.category_id ?? b.category ?? null,
        titleAr: b.name_ar ?? b.titleAr ?? '',
        titleEn: b.name_en || b.titleEn || b.name_ar || b.titleAr || '',
        descAr: b.description_ar ?? b.descAr ?? '',
        descEn: b.description_en || b.descEn || b.description_ar || b.descAr || '',
        price: Number(b.price_sar ?? b.price ?? 0),
        image: b.image_url || b.image || FALLBACK_BOUQUET_IMG,
        isReadyNow: Boolean(b.is_ready_now ?? b.isReadyNow),
        isAvailable: b.is_available !== false && !b.isSoldOut,
      })),
    [bouquets]
  );

  const availableBouquets = useMemo(
    () => normalizedBouquets.filter((b) => b.isAvailable),
    [normalizedBouquets]
  );

  const readyTodayBouquets = useMemo(
    () => availableBouquets.filter((b) => b.isReadyNow),
    [availableBouquets]
  );

  const filteredMenuBouquets = useMemo(() => {
    if (selectedCategory === 'all') return availableBouquets;
    return availableBouquets.filter((b) => b.categoryId === selectedCategory);
  }, [availableBouquets, selectedCategory]);

  const hiddenSet = useMemo(
    () => new Set(sfConfig.hidden_sections),
    [sfConfig.hidden_sections]
  );

  const handleOrderBouquet = (bouquet) => {
    setActiveBouquet(bouquet);
  };

  const finalizeOrder = (items, handover, { clearBag = false } = {}) => {
    const totalSar = items.reduce((sum, item) => {
      const unit = Number(item.price_sar ?? item.price ?? 0);
      const addons = (item.addons || []).reduce((s, a) => s + Number(a.price_sar || 0), 0);
      return sum + (unit + addons) * Number(item.quantity || 1);
    }, 0);

    const order = {
      orderId: generateOrderId(),
      createdAtLabel: new Date().toLocaleString(isAr ? 'ar-SA' : 'en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
      items,
      handover,
      totalSar,
    };

    setCompletedOrder(order);
    setActiveBouquet(null);
    setBagOpen(false);
    if (clearBag) setBagItems([]);

    if (mode === 'public') {
      onOrderLogged?.(order);
      const message = buildWhatsAppOrderMessage(order, config, 'bilingual');
      const url = cleanPhone
        ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`
        : `https://wa.me/?text=${encodeURIComponent(message)}`;
      window.open(url, '_blank', 'noopener,noreferrer');
      setReceiptOpen(true);
    } else {
      setEditorTicketOpen(true);
    }
  };

  const handleAddToBag = (item, handover) => {
    setBagItems((prev) => [...prev, item]);
    setBagHandover(handover);
  };

  const handleUpdateBagQty = (itemId, nextQty) => {
    if (nextQty <= 0) {
      setBagItems((prev) => prev.filter((i) => i.id !== itemId));
    } else {
      setBagItems((prev) =>
        prev.map((i) => (i.id === itemId ? { ...i, quantity: nextQty } : i))
      );
    }
  };

  const handleRemoveBagItem = (itemId) => {
    setBagItems((prev) => prev.filter((i) => i.id !== itemId));
  };

  const bagCount = bagItems.reduce((s, i) => s + Number(i.quantity || 1), 0);
  const bagTotal = bagItems.reduce((sum, item) => {
    const unit = Number(item.price_sar ?? item.price ?? 0);
    const addons = (item.addons || []).reduce((s, a) => s + Number(a.price_sar || 0), 0);
    return sum + (unit + addons) * Number(item.quantity || 1);
  }, 0);

  const handleGeneralWhatsApp = () => {
    if (onOrderClick) {
      onOrderClick(null);
      return;
    }
    const msg = isAr
      ? `السلام عليكم، أرغب بالاستفسار والطلب من ${shopName}.`
      : `Hello ${shopName}, I would like to place an order.`;
    const url = cleanPhone
      ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`
      : `https://wa.me/?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const registerRef = (id) => (el) => {
    if (sectionRefs?.current) {
      sectionRefs.current[id] = el;
    }
  };

  const sectionWrapperClass = (sectionId) => {
    if (!isEditorInteractive) return 'relative';
    const isSelected = selectedSection === sectionId;
    return `relative transition-all cursor-pointer rounded-2xl ${
      isSelected
        ? 'ring-2 ring-[var(--sf-accent)] ring-offset-2 ring-offset-[var(--sf-bg)]'
        : 'hover:ring-1 hover:ring-[var(--sf-accent)]/40'
    }`;
  };

  const renderSelectionOverlay = (sectionId, label, { canReorder = false, canHide = false, index = 0, total = 0 } = {}) => {
    if (!isEditorInteractive || selectedSection !== sectionId) return null;
    return (
      <div className="sticky top-14 z-20 flex justify-center -mb-4 pt-1 pointer-events-none">
        <div className="pointer-events-auto">
          <CanvasSelectionBar
            sectionId={sectionId}
            label={label}
            isHidden={hiddenSet.has(sectionId)}
            canReorder={canReorder}
            canHide={canHide}
            canMoveUp={canReorder && index > 0}
            canMoveDown={canReorder && index < total - 1}
            onMoveUp={() => onSectionAction?.('move_up', sectionId)}
            onMoveDown={() => onSectionAction?.('move_down', sectionId)}
            onToggleHide={() => onSectionAction?.('toggle_hide', sectionId)}
            onEdit={() => onSectionAction?.('edit', sectionId)}
            lang={lang}
          />
        </div>
      </div>
    );
  };

  const renderHiddenPill = (sectionId, label) => (
    <div
      ref={registerRef(sectionId)}
      onClick={() => onSelectSection?.(sectionId)}
      className={`mx-4 my-2 px-4 py-3 rounded-2xl border border-dashed flex items-center justify-between gap-2 cursor-pointer transition-all ${
        selectedSection === sectionId ? 'ring-2 ring-[var(--sf-accent)]' : ''
      }`}
      style={{
        backgroundColor: 'var(--sf-surface)',
        borderColor: 'var(--sf-border)',
        color: 'var(--sf-muted)',
      }}
    >
      <span className="text-xs font-semibold flex items-center gap-2">
        <Eye className="w-3.5 h-3.5" />
        <span>
          {label} — {isAr ? 'مخفي (اضغط للإظهار)' : 'Hidden — Tap to Show'}
        </span>
      </span>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onSectionAction?.('toggle_hide', sectionId);
        }}
        className="px-3 py-1 rounded-full text-[11px] font-bold"
        style={{
          backgroundColor: 'var(--sf-badge-bg)',
          color: 'var(--sf-badge-text)',
        }}
      >
        {isAr ? 'إظهار' : 'Show'}
      </button>
    </div>
  );

  // =========================================================
  // HEADER RENDERER (3 Layouts)
  // =========================================================
  const renderHeader = () => {
    const statusLabel = isPaused
      ? isAr
        ? 'مشغول حالياً'
        : 'Busy right now'
      : prepTimeText
        ? `${isAr ? 'مفتوح' : 'Open'} • ${prepTimeText}`
        : isAr
          ? 'مفتوح الآن'
          : 'Open Now';

    const avatar = logoUrl ? (
      <img
        src={logoUrl}
        alt={shopName}
        className="w-full h-full object-cover"
      />
    ) : (
      <div
        className="w-full h-full flex items-center justify-center font-serif font-bold text-xl"
        style={{
          backgroundColor: 'var(--sf-accent)',
          color: 'var(--sf-accent-text)',
        }}
      >
        {monogram}
      </div>
    );

    const actionPills = (onDark = false) => {
      if (!mapsUrl && !instagramUrl && !cleanPhone && !workingHours) return null;
      const pillStyle = onDark
        ? {
            backgroundColor: 'rgba(255,255,255,0.18)',
            color: '#FFFFFF',
            borderColor: 'rgba(255,255,255,0.25)',
          }
        : {
            backgroundColor: 'var(--sf-badge-bg)',
            color: 'var(--sf-badge-text)',
            borderColor: 'var(--sf-border)',
          };

      return (
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {workingHours && (
            <span
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium border"
              style={pillStyle}
            >
              <Clock className="w-3 h-3" />
              <span>{workingHours}</span>
            </span>
          )}
          {mapsUrl && (
            <a
              href={isEditorInteractive ? undefined : mapsUrl}
              onClick={isEditorInteractive ? (e) => e.preventDefault() : undefined}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border hover:opacity-85 transition-opacity"
              style={pillStyle}
            >
              <MapPin className="w-3 h-3" />
              <span>{isAr ? 'الموقع' : 'Map'}</span>
            </a>
          )}
          {instagramUrl && (
            <a
              href={isEditorInteractive ? undefined : instagramUrl}
              onClick={isEditorInteractive ? (e) => e.preventDefault() : undefined}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border hover:opacity-85 transition-opacity"
              style={pillStyle}
            >
              <InstagramIcon className="w-3 h-3" />
              <span>Instagram</span>
            </a>
          )}
          {cleanPhone && (
            <a
              href={isEditorInteractive ? undefined : `tel:+${cleanPhone}`}
              onClick={isEditorInteractive ? (e) => e.preventDefault() : undefined}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border hover:opacity-85 transition-opacity"
              style={pillStyle}
            >
              <Phone className="w-3 h-3" />
              <span>{isAr ? 'اتصال' : 'Call'}</span>
            </a>
          )}
        </div>
      );
    };

    return (
      <div
        ref={registerRef('header')}
        onClick={() => isEditorInteractive && onSelectSection?.('header')}
        className={sectionWrapperClass('header')}
      >
        {renderSelectionOverlay('header', isAr ? 'ترويسة المتجر' : 'Store Header')}

        {heroStyle === 'full-cover' ? (
          <header className="relative w-full overflow-hidden">
            <div className="relative h-64 w-full bg-stone-900">
              <img
                src={coverUrl}
                alt={shopName}
                className="w-full h-full object-cover brightness-[0.78]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
              <div className="absolute inset-0 px-5 pb-5 flex flex-col justify-end text-white">
                <div className="flex items-center gap-2 mb-2">
                  {logoUrl && (
                    <div className="w-10 h-10 rounded-xl overflow-hidden border border-white/30 shrink-0">
                      {avatar}
                    </div>
                  )}
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/15 backdrop-blur-md border border-white/20">
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isPaused ? 'bg-amber-400' : 'bg-emerald-400'
                      }`}
                    />
                    <span>{statusLabel}</span>
                  </span>
                </div>
                <h1
                  className={`text-2xl sm:text-3xl font-bold tracking-tight ${
                    isAr ? '' : 'font-serif'
                  }`}
                >
                  {shopName}
                </h1>
                {tagline && (
                  <p className="text-xs text-white/85 mt-1 line-clamp-2">{tagline}</p>
                )}
                {locationLine && (
                  <p className="text-[11px] text-white/75 mt-1 flex items-center gap-1">
                    <MapPin className="w-3 h-3 shrink-0" />
                    <span className="truncate">{locationLine}</span>
                  </p>
                )}
                <div className="mt-2">{actionPills(true)}</div>
              </div>
            </div>
          </header>
        ) : heroStyle === 'clean-centered' ? (
          <header className="px-5 pt-6 pb-4 text-center flex flex-col items-center">
            <div
              className="w-16 h-16 rounded-full p-1 border mb-2.5 overflow-hidden"
              style={{ borderColor: 'var(--sf-border)' }}
            >
              <div className="w-full h-full rounded-full overflow-hidden">{avatar}</div>
            </div>
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold mb-2"
              style={{
                backgroundColor: 'var(--sf-badge-bg)',
                color: 'var(--sf-badge-text)',
              }}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isPaused ? 'bg-amber-500' : 'bg-emerald-500'
                }`}
              />
              <span>{statusLabel}</span>
            </span>
            <h1
              className={`text-2xl sm:text-3xl font-bold tracking-tight ${
                isAr ? '' : 'font-serif'
              }`}
              style={{ color: 'var(--sf-text)' }}
            >
              {shopName}
            </h1>
            {tagline && (
              <p
                className="text-xs max-w-xs mx-auto mt-1"
                style={{ color: 'var(--sf-muted)' }}
              >
                {tagline}
              </p>
            )}
            {locationLine && (
              <p className="text-[11px] mt-1" style={{ color: 'var(--sf-muted)' }}>
                {locationLine}
              </p>
            )}
            <div
              className="w-12 h-px my-3"
              style={{ backgroundColor: 'var(--sf-border)' }}
            />
            <div className="flex justify-center">{actionPills(false)}</div>
          </header>
        ) : (
          // COMPACT CARD (Default)
          <header className="px-4 pt-4 pb-2">
            <div
              className="rounded-2xl border overflow-hidden shadow-xs"
              style={{
                backgroundColor: 'var(--sf-surface)',
                borderColor: 'var(--sf-border)',
              }}
            >
              {sfConfig.cover_url && (
                <div className="h-24 w-full overflow-hidden">
                  <img
                    src={sfConfig.cover_url}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <div className={`p-4 ${sfConfig.cover_url ? '-mt-7 relative' : ''}`}>
                <div className="flex items-start gap-3.5">
                  <div
                    className="w-14 h-14 rounded-2xl overflow-hidden shrink-0 border-2 shadow-xs"
                    style={{ borderColor: 'var(--sf-surface)' }}
                  >
                    {avatar}
                  </div>
                  <div className={`flex-1 min-w-0 ${sfConfig.cover_url ? 'pt-5' : ''}`}>
                    <span
                      className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold mb-1"
                      style={{
                        backgroundColor: 'var(--sf-badge-bg)',
                        color: 'var(--sf-badge-text)',
                      }}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isPaused ? 'bg-amber-500' : 'bg-emerald-500'
                        }`}
                      />
                      <span>{statusLabel}</span>
                    </span>
                    <h1
                      className={`text-lg sm:text-xl font-bold tracking-tight truncate ${
                        isAr ? '' : 'font-serif'
                      }`}
                      style={{ color: 'var(--sf-text)' }}
                    >
                      {shopName}
                    </h1>
                    {tagline && (
                      <p
                        className="text-xs mt-0.5 line-clamp-2"
                        style={{ color: 'var(--sf-muted)' }}
                      >
                        {tagline}
                      </p>
                    )}
                    {locationLine && (
                      <div
                        className="flex items-center gap-1 text-[11px] mt-1"
                        style={{ color: 'var(--sf-muted)' }}
                      >
                        <MapPin className="w-3 h-3 shrink-0" />
                        <span className="truncate">{locationLine}</span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="mt-2.5">{actionPills(false)}</div>
              </div>
            </div>
          </header>
        )}
      </div>
    );
  };

  // =========================================================
  // READY TODAY SECTION (4 Display Modes)
  // =========================================================
  const renderReadyToday = (orderIdx, totalMiddle) => {
    const label = isAr ? sfConfig.ready_today_title_ar : sfConfig.ready_today_title_en;
    const isHidden = hiddenSet.has('ready_today');

    if (isHidden) {
      return isEditorInteractive ? renderHiddenPill('ready_today', label) : null;
    }

    if (readyTodayBouquets.length === 0 && !isEditorInteractive) {
      return null;
    }

    const safeIdx =
      readyTodayBouquets.length > 0 ? carouselIdx % readyTodayBouquets.length : 0;
    const currentItem = readyTodayBouquets[safeIdx];

    const PrevArrow = isAr ? ChevronRight : ChevronLeft;
    const NextArrow = isAr ? ChevronLeft : ChevronRight;

    const renderBouquetCard = (item, key, extraClass = '') => (
      <div
        key={key}
        onClick={(e) => {
          if (isEditorInteractive) return;
          e.stopPropagation();
          handleOrderBouquet(item);
        }}
        className={`rounded-2xl border overflow-hidden flex flex-col justify-between transition-all cursor-pointer ${extraClass}`}
        style={{
          backgroundColor: 'var(--sf-surface)',
          borderColor: 'var(--sf-border)',
        }}
      >
        <div className="relative aspect-[4/5] w-full overflow-hidden bg-stone-100">
          <img
            src={item.image}
            alt={isAr ? item.titleAr : item.titleEn}
            className="w-full h-full object-cover"
            loading="lazy"
          />
          <span
            className="absolute top-2 end-2 text-[10px] font-bold px-2 py-0.5 rounded-full shadow-xs"
            style={{
              backgroundColor: 'var(--sf-badge-bg)',
              color: 'var(--sf-badge-text)',
            }}
          >
            {isAr ? 'جاهز اليوم' : 'Ready Today'}
          </span>
        </div>
        <div className="p-3 space-y-2">
          <h3
            className="text-xs sm:text-sm font-semibold line-clamp-1"
            style={{ color: 'var(--sf-text)' }}
          >
            {isAr ? item.titleAr : item.titleEn}
          </h3>
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-bold" style={{ color: 'var(--sf-text)' }}>
              {item.price}{' '}
              <span className="text-[10px] font-normal" style={{ color: 'var(--sf-muted)' }}>
                {isAr ? 'ر.س' : 'SAR'}
              </span>
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleOrderBouquet(item);
              }}
              className="px-2.5 py-1 rounded-full text-[11px] font-bold transition-transform active:scale-95"
              style={{
                backgroundColor: 'var(--sf-accent)',
                color: 'var(--sf-accent-text)',
              }}
            >
              {isAr ? 'اطلب' : 'Order'}
            </button>
          </div>
        </div>
      </div>
    );

    return (
      <section
        key="ready_today"
        ref={registerRef('ready_today')}
        onClick={() => isEditorInteractive && onSelectSection?.('ready_today')}
        className={`py-3 px-4 ${sectionWrapperClass('ready_today')}`}
      >
        {renderSelectionOverlay('ready_today', label, {
          canReorder: true,
          canHide: true,
          index: orderIdx,
          total: totalMiddle,
        })}

        <div className="flex items-center justify-between mb-2.5">
          <h2
            className={`text-base sm:text-lg font-bold tracking-tight ${
              isAr ? '' : 'font-serif'
            }`}
            style={{ color: 'var(--sf-text)' }}
          >
            {label}
          </h2>
          {readyTodayBouquets.length > 0 && (
            <span
              className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full"
              style={{
                backgroundColor: 'var(--sf-badge-bg)',
                color: 'var(--sf-badge-text)',
              }}
            >
              {readyTodayBouquets.length} {isAr ? 'باقة' : 'items'}
            </span>
          )}
        </div>

        {readyTodayBouquets.length === 0 ? (
          <div
            className="rounded-2xl border border-dashed p-5 text-center text-xs"
            style={{
              backgroundColor: 'var(--sf-surface)',
              borderColor: 'var(--sf-border)',
              color: 'var(--sf-muted)',
            }}
          >
            {isAr
              ? 'لا توجد باقات محددة كـ "جاهز اليوم" بعد — يمكنك تفعيلها من تبويب جاهز اليوم.'
              : 'No bouquets marked as "Ready Today" yet — toggle them in the Ready Today tab.'}
          </div>
        ) : motionStyle === 'smooth-scroll' ? (
          readyTodayBouquets.length >= 3 ? (
            <div className="relative w-full overflow-hidden py-1">
              <div
                className={`${
                  isAr ? 'animate-marquee-rtl' : 'animate-marquee-ltr'
                } flex items-stretch gap-3`}
              >
                {[...readyTodayBouquets, ...readyTodayBouquets].map((item, i) =>
                  renderBouquetCard(item, `${item.id}-${i}`, 'flex-none w-44 sm:w-48')
                )}
              </div>
            </div>
          ) : (
            <div className="flex items-stretch gap-3 overflow-x-auto no-scrollbar py-1">
              {readyTodayBouquets.map((item) =>
                renderBouquetCard(item, item.id, 'flex-none w-44 sm:w-48')
              )}
            </div>
          )
        ) : motionStyle === 'center-focus' ? (
          <div>
            <div className="flex items-center justify-end gap-1.5 mb-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setCarouselIdx((i) =>
                    i > 0 ? i - 1 : readyTodayBouquets.length - 1
                  );
                }}
                className="w-8 h-8 rounded-full border flex items-center justify-center"
                style={{
                  backgroundColor: 'var(--sf-surface)',
                  borderColor: 'var(--sf-border)',
                  color: 'var(--sf-text)',
                }}
                aria-label="Previous"
              >
                <PrevArrow className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setCarouselIdx((i) =>
                    i < readyTodayBouquets.length - 1 ? i + 1 : 0
                  );
                }}
                className="w-8 h-8 rounded-full border flex items-center justify-center"
                style={{
                  backgroundColor: 'var(--sf-surface)',
                  borderColor: 'var(--sf-border)',
                  color: 'var(--sf-text)',
                }}
                aria-label="Next"
              >
                <NextArrow className="w-4 h-4" />
              </button>
            </div>
            <div className="flex items-center gap-3 overflow-x-auto no-scrollbar py-2 px-1 snap-x snap-mandatory">
              {readyTodayBouquets.map((item, idx) =>
                renderBouquetCard(
                  item,
                  item.id,
                  `snap-center flex-none w-52 ${
                    idx === safeIdx
                      ? 'scale-[1.04] shadow-lg z-10'
                      : 'scale-[0.92] opacity-75'
                  }`
                )
              )}
            </div>
          </div>
        ) : motionStyle === 'contrast-stage' ? (
          <div
            className="rounded-3xl p-4 border shadow-md"
            style={{
              backgroundColor: themeDef.isDark ? '#18181C' : 'var(--sf-accent)',
              borderColor: 'var(--sf-border)',
            }}
          >
            <div className="flex items-center gap-1.5 text-[11px] font-bold mb-3 text-white/90">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{isAr ? 'تشكيلة اليوم الفاخرة' : 'Featured Ready Selection'}</span>
            </div>
            <div className="flex items-stretch gap-3 overflow-x-auto no-scrollbar pb-1">
              {readyTodayBouquets.map((item) =>
                renderBouquetCard(item, item.id, 'flex-none w-48 shadow-md')
              )}
            </div>
          </div>
        ) : (
          // FULL-WIDTH EDITORIAL
          <div>
            <div className="flex items-center justify-between mb-2">
              <span
                className="text-xs font-mono font-semibold"
                style={{ color: 'var(--sf-muted)' }}
              >
                {String(safeIdx + 1).padStart(2, '0')} /{' '}
                {String(readyTodayBouquets.length).padStart(2, '0')}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setCarouselIdx((i) =>
                      i > 0 ? i - 1 : readyTodayBouquets.length - 1
                    );
                  }}
                  className="w-8 h-8 rounded-full border flex items-center justify-center"
                  style={{
                    backgroundColor: 'var(--sf-surface)',
                    borderColor: 'var(--sf-border)',
                    color: 'var(--sf-text)',
                  }}
                  aria-label="Previous"
                >
                  <PrevArrow className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setCarouselIdx((i) =>
                      i < readyTodayBouquets.length - 1 ? i + 1 : 0
                    );
                  }}
                  className="w-8 h-8 rounded-full border flex items-center justify-center"
                  style={{
                    backgroundColor: 'var(--sf-surface)',
                    borderColor: 'var(--sf-border)',
                    color: 'var(--sf-text)',
                  }}
                  aria-label="Next"
                >
                  <NextArrow className="w-4 h-4" />
                </button>
              </div>
            </div>
            {currentItem && (
              <div
                onClick={(e) => {
                  if (isEditorInteractive) return;
                  e.stopPropagation();
                  handleOrderBouquet(currentItem);
                }}
                className="rounded-2xl border overflow-hidden flex flex-row items-stretch shadow-sm cursor-pointer"
                style={{
                  backgroundColor: 'var(--sf-surface)',
                  borderColor: 'var(--sf-border)',
                }}
              >
                <div className="w-[44%] min-h-[175px] bg-stone-100 shrink-0 relative">
                  <img
                    src={currentItem.image}
                    alt={isAr ? currentItem.titleAr : currentItem.titleEn}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <span
                      className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full mb-1.5"
                      style={{
                        backgroundColor: 'var(--sf-badge-bg)',
                        color: 'var(--sf-badge-text)',
                      }}
                    >
                      {isAr ? 'جاهز اليوم' : 'Ready Today'}
                    </span>
                    <h3
                      className="text-sm sm:text-base font-bold line-clamp-2"
                      style={{ color: 'var(--sf-text)' }}
                    >
                      {isAr ? currentItem.titleAr : currentItem.titleEn}
                    </h3>
                    {(isAr ? currentItem.descAr : currentItem.descEn) && (
                      <p
                        className="text-[11px] line-clamp-2 mt-1"
                        style={{ color: 'var(--sf-muted)' }}
                      >
                        {isAr ? currentItem.descAr : currentItem.descEn}
                      </p>
                    )}
                  </div>
                  <div className="pt-3 flex items-center justify-between gap-2">
                    <span className="text-base font-bold" style={{ color: 'var(--sf-text)' }}>
                      {currentItem.price}{' '}
                      <span className="text-xs font-normal" style={{ color: 'var(--sf-muted)' }}>
                        {isAr ? 'ر.س' : 'SAR'}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOrderBouquet(currentItem);
                      }}
                      className="px-3.5 py-1.5 rounded-full text-xs font-bold"
                      style={{
                        backgroundColor: 'var(--sf-accent)',
                        color: 'var(--sf-accent-text)',
                      }}
                    >
                      {isAr ? 'اطلب الآن' : 'Order'}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    );
  };

  // =========================================================
  // BOUQUET MENU SECTION
  // =========================================================
  const renderMenu = (orderIdx, totalMiddle) => {
    const label = isAr ? 'قائمة الباقات' : 'Bouquet Menu';
    const isHidden = hiddenSet.has('menu');

    if (isHidden) {
      return isEditorInteractive ? renderHiddenPill('menu', label) : null;
    }

    return (
      <section
        key="menu"
        ref={registerRef('menu')}
        onClick={() => isEditorInteractive && onSelectSection?.('menu')}
        className={`py-3 px-4 flex-1 ${sectionWrapperClass('menu')}`}
      >
        {renderSelectionOverlay('menu', label, {
          canReorder: true,
          canHide: true,
          index: orderIdx,
          total: totalMiddle,
        })}

        <div className="flex items-center justify-between mb-2.5">
          <h2
            className={`text-base sm:text-lg font-bold tracking-tight ${
              isAr ? '' : 'font-serif'
            }`}
            style={{ color: 'var(--sf-text)' }}
          >
            {label}
          </h2>
          <span className="text-[11px] font-medium" style={{ color: 'var(--sf-muted)' }}>
            {filteredMenuBouquets.length} {isAr ? 'باقة' : 'bouquets'}
          </span>
        </div>

        {categories && categories.length > 0 && (
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-3">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedCategory('all');
              }}
              className="flex-none px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors"
              style={
                selectedCategory === 'all'
                  ? {
                      backgroundColor: 'var(--sf-accent)',
                      color: 'var(--sf-accent-text)',
                      borderColor: 'var(--sf-accent)',
                    }
                  : {
                      backgroundColor: 'var(--sf-surface)',
                      color: 'var(--sf-muted)',
                      borderColor: 'var(--sf-border)',
                    }
              }
            >
              {isAr ? 'الكل' : 'All'}
            </button>
            {categories.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedCategory(cat.id);
                  }}
                  className="flex-none px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors"
                  style={
                    active
                      ? {
                          backgroundColor: 'var(--sf-accent)',
                          color: 'var(--sf-accent-text)',
                          borderColor: 'var(--sf-accent)',
                        }
                      : {
                          backgroundColor: 'var(--sf-surface)',
                          color: 'var(--sf-muted)',
                          borderColor: 'var(--sf-border)',
                        }
                  }
                >
                  {isAr ? cat.name_ar : cat.name_en || cat.name_ar}
                </button>
              );
            })}
          </div>
        )}

        {filteredMenuBouquets.length === 0 ? (
          <div
            className="rounded-2xl border p-6 text-center space-y-2"
            style={{
              backgroundColor: 'var(--sf-surface)',
              borderColor: 'var(--sf-border)',
            }}
          >
            <p className="text-sm font-semibold" style={{ color: 'var(--sf-text)' }}>
              {isAr
                ? 'لا توجد باقات مضافة حتى الآن'
                : 'No bouquets added yet'}
            </p>
            <p className="text-xs" style={{ color: 'var(--sf-muted)' }}>
              {isAr
                ? 'أضف باقاتك من تبويب القائمة ليتمكن العملاء من الطلب عبر واتساب.'
                : 'Add bouquets from the Menu tab so customers can order via WhatsApp.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {filteredMenuBouquets.map((item) => (
              <div
                key={item.id}
                onClick={(e) => {
                  if (isEditorInteractive) return;
                  e.stopPropagation();
                  handleOrderBouquet(item);
                }}
                className="rounded-2xl border overflow-hidden flex flex-col justify-between shadow-xs hover:shadow-md transition-all cursor-pointer"
                style={{
                  backgroundColor: 'var(--sf-surface)',
                  borderColor: 'var(--sf-border)',
                }}
              >
                <div className="relative aspect-[4/5] w-full overflow-hidden bg-stone-100">
                  <img
                    src={item.image}
                    alt={isAr ? item.titleAr : item.titleEn}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                  {item.isReadyNow && (
                    <span
                      className="absolute top-2 end-2 text-[10px] font-bold px-2 py-0.5 rounded-full shadow-xs"
                      style={{
                        backgroundColor: 'var(--sf-badge-bg)',
                        color: 'var(--sf-badge-text)',
                      }}
                    >
                      {isAr ? 'جاهز اليوم' : 'Ready Today'}
                    </span>
                  )}
                </div>

                <div className="p-3 flex flex-col justify-between flex-1 gap-2.5">
                  <div>
                    <h3
                      className="text-xs sm:text-sm font-semibold line-clamp-1"
                      style={{ color: 'var(--sf-text)' }}
                    >
                      {isAr ? item.titleAr : item.titleEn}
                    </h3>
                    {(isAr ? item.descAr : item.descEn || item.descAr) && (
                      <p
                        className="text-[11px] line-clamp-2 mt-0.5 leading-snug"
                        style={{ color: 'var(--sf-muted)' }}
                      >
                        {isAr ? item.descAr : item.descEn || item.descAr}
                      </p>
                    )}
                    <div className="mt-1 flex items-baseline gap-1">
                      <span
                        className="text-sm sm:text-base font-bold"
                        style={{ color: 'var(--sf-text)' }}
                      >
                        {item.price}
                      </span>
                      <span
                        className="text-[10px] font-medium"
                        style={{ color: 'var(--sf-muted)' }}
                      >
                        {isAr ? 'ر.س' : 'SAR'}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOrderBouquet(item);
                    }}
                    className="w-full min-h-[36px] px-2.5 py-1.5 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1.5 transition-transform active:scale-95"
                    style={{
                      backgroundColor: 'var(--sf-accent)',
                      color: 'var(--sf-accent-text)',
                    }}
                  >
                    <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">
                      {isAr ? 'اطلب عبر واتساب' : 'Order via WhatsApp'}
                    </span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    );
  };

  // =========================================================
  // STICKY WHATSAPP BAR (Fixed Bottom Section)
  // =========================================================
  const renderWhatsAppBar = () => {
    const label = isAr ? 'شريط واتساب المثبت' : 'Sticky WhatsApp Bar';
    const isHidden = hiddenSet.has('whatsapp_bar');

    if (isHidden) {
      return isEditorInteractive ? renderHiddenPill('whatsapp_bar', label) : null;
    }

    const barContent = (
      <button
        type="button"
        onClick={(e) => {
          if (isEditorInteractive) {
            e.stopPropagation();
            onSelectSection?.('whatsapp_bar');
            return;
          }
          handleGeneralWhatsApp();
        }}
        className="w-full min-h-[48px] px-5 py-3 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg transition-transform active:scale-98"
        style={{
          backgroundColor: 'var(--sf-accent)',
          color: 'var(--sf-accent-text)',
        }}
      >
        <MessageCircle className="w-4 h-4 shrink-0" />
        <span>
          {isAr ? 'تواصل واطلب عبر واتساب' : 'Order via WhatsApp'}
        </span>
      </button>
    );

    if (isEditorInteractive) {
      return (
        <div
          ref={registerRef('whatsapp_bar')}
          onClick={() => onSelectSection?.('whatsapp_bar')}
          className={`px-4 pt-3 pb-2 ${sectionWrapperClass('whatsapp_bar')}`}
        >
          {renderSelectionOverlay('whatsapp_bar', label, {
            canReorder: false,
            canHide: true,
          })}
          {barContent}
        </div>
      );
    }

    return (
      <div
        className="fixed bottom-4 inset-x-0 z-20 px-4 pointer-events-none"
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        <div className="max-w-[488px] mx-auto pointer-events-auto">
          {barContent}
        </div>
      </div>
    );
  };

  const bottomPaddingStyle =
    mode === 'editor'
      ? {
          '--dock-height': `${dockHeight}px`,
          paddingBottom: isPreview
            ? 'calc(env(safe-area-inset-bottom, 0px) + 96px)'
            : 'calc(var(--dock-height) + 40px)',
        }
      : {
          paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 96px)',
        };

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      style={{
        ...themeDef.vars,
        ...bottomPaddingStyle,
        backgroundColor: 'var(--sf-bg)',
        color: 'var(--sf-text)',
      }}
      className="min-h-[100dvh] w-full transition-colors duration-300"
    >
      <div className="max-w-[520px] mx-auto w-full min-h-[100dvh] flex flex-col relative">
        {mode === 'public' && onToggleLang && (
          <button
            type="button"
            onClick={onToggleLang}
            className="absolute top-3 end-3 z-30 px-2.5 py-1 rounded-full text-[11px] font-bold flex items-center gap-1 border backdrop-blur-md"
            style={{
              backgroundColor: 'var(--sf-surface)',
              color: 'var(--sf-text)',
              borderColor: 'var(--sf-border)',
            }}
          >
            <Globe className="w-3 h-3" />
            <span>{isAr ? 'EN' : 'عربي'}</span>
          </button>
        )}

        {isPaused && (
          <div className="bg-amber-50 border-b border-amber-200 px-4 py-2.5 flex items-center justify-center gap-2 text-amber-900 text-xs font-bold">
            <PauseCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              {isAr
                ? 'المتجر مشغول حالياً • قد يستغرق التجهيز وقتاً إضافياً'
                : 'Store is currently busy • Prep times may be longer'}
            </span>
          </div>
        )}

        {renderHeader()}

        {sfConfig.section_order.map((sectionId, idx) =>
          sectionId === 'ready_today'
            ? renderReadyToday(idx, sfConfig.section_order.length)
            : renderMenu(idx, sfConfig.section_order.length)
        )}

        {renderWhatsAppBar()}

        <footer className="mt-8 pt-6 pb-4 text-center space-y-1 px-4">
          <div
            className={`font-bold text-sm ${isAr ? '' : 'font-serif'}`}
            style={{ color: 'var(--sf-text)' }}
          >
            {shopName}
          </div>
          {tagline && (
            <p className="text-xs" style={{ color: 'var(--sf-muted)' }}>
              {tagline}
            </p>
          )}
        </footer>
      </div>

      {/* FLOATING VIEW BAG BAR (above Sticky WhatsApp Bar / clear of Calm Canvas Dock) */}
      {bagItems.length > 0 && (
        <div
          className="fixed inset-x-0 z-25 px-4 pointer-events-none"
          style={{
            bottom: isEditorInteractive
              ? `${dockHeight + 14}px`
              : hiddenSet.has('whatsapp_bar')
                ? 'calc(env(safe-area-inset-bottom, 0px) + 16px)'
                : 'calc(env(safe-area-inset-bottom, 0px) + 74px)',
          }}
        >
          <div className="max-w-[488px] mx-auto pointer-events-auto">
            <button
              type="button"
              onClick={() => setBagOpen(true)}
              className="w-full min-h-[46px] px-4 rounded-2xl border shadow-xl font-bold text-xs sm:text-sm flex items-center justify-between gap-2 transition-transform active:scale-98"
              style={{
                backgroundColor: 'var(--sf-surface)',
                color: 'var(--sf-text)',
                borderColor: 'var(--sf-accent)',
              }}
            >
              <span className="flex items-center gap-2">
                <ShoppingBag className="w-4 h-4" style={{ color: 'var(--sf-accent)' }} />
                <span>
                  {isAr ? `عرض السلة (${bagCount})` : `View Bag (${bagCount})`}
                </span>
              </span>
              <span
                className="px-2.5 py-1 rounded-full text-xs font-extrabold"
                style={{
                  backgroundColor: 'var(--sf-accent)',
                  color: 'var(--sf-accent-text)',
                }}
              >
                {bagTotal} {isAr ? 'ر.س' : 'SAR'}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* CUSTOMIZE ARRANGEMENT SHEET */}
      <CustomizeArrangementSheet
        key={activeBouquet?.id || 'closed'}
        bouquet={activeBouquet}
        isOpen={Boolean(activeBouquet)}
        onClose={() => setActiveBouquet(null)}
        orderOptions={sfConfig.order_options}
        quickAddons={sfConfig.quick_addons}
        onInstantWhatsApp={(item, handover) => finalizeOrder([item], handover)}
        onAddToBag={handleAddToBag}
        lang={lang}
      />

      {/* MULTI-ITEM BAG DRAWER */}
      <BagDrawer
        key={bagOpen ? 'bag-open' : 'bag-closed'}
        items={bagItems}
        initialHandover={bagHandover}
        isOpen={bagOpen}
        onClose={() => setBagOpen(false)}
        orderOptions={sfConfig.order_options}
        onUpdateQty={handleUpdateBagQty}
        onRemoveItem={handleRemoveBagItem}
        onCheckoutAll={(items, handover) =>
          finalizeOrder(items, handover, { clearBag: true })
        }
        lang={lang}
      />

      {/* POST-ORDER CUSTOMER RECEIPT (Public Storefront) */}
      <PostOrderReceiptModal
        isOpen={receiptOpen}
        onClose={() => setReceiptOpen(false)}
        order={completedOrder}
        shop={config}
        onOpenSlip={() => {
          setReceiptOpen(false);
          setSlipOpen(true);
        }}
        lang={lang}
      />

      {/* IN-APP WHATSAPP TICKET PREVIEW (Editor Mode) */}
      <WhatsAppOrderPreviewModal
        isOpen={editorTicketOpen}
        onClose={() => setEditorTicketOpen(false)}
        order={completedOrder}
        shop={config}
        onOpenSlip={() => setSlipOpen(true)}
        onEditWhatsApp={onEditWhatsApp}
        lang={lang}
      />

      {/* STANDALONE SWAPPABLE FLORIST ORDER SLIP & A6 CARD */}
      <FloristOrderSlipModal
        isOpen={slipOpen}
        onClose={() => setSlipOpen(false)}
        order={completedOrder}
        shop={config}
        lang={lang}
      />
    </div>
  );
}
