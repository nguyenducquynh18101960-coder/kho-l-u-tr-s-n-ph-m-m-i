import React, { useMemo, useState } from 'react';
import {
  ShoppingBag,
  Crown,
  Flame,
  Snowflake,
  MessageSquare,
  Sparkles,
  Check,
  RotateCw,
  Award,
  Frame,
  Lock,
  Paintbrush,
  Search,
  X,
} from 'lucide-react';
import {
  BubbleTier,
  CHAT_BUBBLE_STYLES,
  ShopItem,
  TIKTOK_SHOP_ITEMS,
  UserShopInventory,
  hasBubbleAccess,
  purchaseShopItem,
  saveShopInventory,
} from '../../data/tiktokHubStore';
import { soundEffects } from '../../utils/soundEffects';

interface TikTokShopViewProps {
  totalXp: number;
  inventory: UserShopInventory;
  isDark?: boolean;
  userPlan?: 'free' | 'plus' | 'premium';
  isSupremeAdmin?: boolean;
  onInventoryChange: (inv: UserShopInventory) => void;
  onOpenSpin: () => void;
  onOpenUpgrade: (plan: 'pro' | 'premium') => void;
  onOpenBubblePicker: () => void;
  onNotify: (msg: string) => void;
}

const ACCENT_STYLES: Record<ShopItem['accent'], { ring: string; btn: string }> = {
  emerald: {
    ring: 'hover:border-emerald-400',
    btn: 'bg-emerald-600 text-white hover:bg-emerald-700',
  },
  cyan: {
    ring: 'hover:border-sky-400',
    btn: 'bg-sky-600 text-white hover:bg-sky-700',
  },
  pink: {
    ring: 'hover:border-pink-400',
    btn: 'bg-pink-600 text-white hover:bg-pink-700',
  },
  amber: {
    ring: 'hover:border-amber-400',
    btn: 'bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:brightness-105',
  },
  rose: {
    ring: 'hover:border-rose-400',
    btn: 'bg-gradient-to-r from-rose-500 to-orange-500 text-white hover:brightness-105',
  },
};

export const TikTokShopView: React.FC<TikTokShopViewProps> = ({
  totalXp,
  inventory,
  userPlan = 'free',
  isSupremeAdmin = false,
  onInventoryChange,
  onOpenSpin,
  onOpenUpgrade,
  onOpenBubblePicker,
  onNotify,
}) => {
  const [category, setCategory] = useState<'all' | ShopItem['category']>('all');
  const [bubbleTierFilter, setBubbleTierFilter] = useState<'all' | BubbleTier>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const items = useMemo(() => {
    let base =
      category === 'all'
        ? TIKTOK_SHOP_ITEMS
        : TIKTOK_SHOP_ITEMS.filter((i) => i.category === category);
    if (category === 'bubble' && bubbleTierFilter !== 'all') {
      base = base.filter((i) => (i.bubbleTier || 'xp') === bubbleTierFilter);
    }
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      base = base.filter(
        (i) =>
          i.name.toLowerCase().includes(q) ||
          i.description.toLowerCase().includes(q) ||
          (i.badgeText || '').toLowerCase().includes(q)
      );
    }
    return base;
  }, [category, bubbleTierFilter, searchQuery]);

  const handleBuy = (item: ShopItem) => {
    // 1. Real-money plans: NEVER deduct XP — open ZaloPay upgrade modal!
    if (item.category === 'plan' && item.planId) {
      const target: 'pro' | 'premium' = item.planId === 'premium' ? 'premium' : 'pro';
      onOpenUpgrade(target);
      return;
    }

    // 2. PRO / PREMIUM exclusive bubbles: NEVER deduct XP — open ZaloPay upgrade modal!
    if (item.category === 'bubble' && item.bubbleStyleId) {
      const styleDef = CHAT_BUBBLE_STYLES.find((b) => b.id === item.bubbleStyleId);
      if (styleDef && (styleDef.tier === 'pro' || styleDef.tier === 'premium')) {
        const unlocked = hasBubbleAccess(styleDef, inventory, userPlan, isSupremeAdmin);
        if (!unlocked) {
          onNotify(
            styleDef.tier === 'premium'
              ? `Mẫu "${styleDef.name}" chỉ mở khóa khi nâng cấp PREMIUM (500.000đ) — không dùng XP.`
              : `Mẫu "${styleDef.name}" chỉ mở khóa khi nâng cấp PRO (100.000đ) — không dùng XP.`
          );
          onOpenUpgrade(styleDef.tier === 'premium' ? 'premium' : 'pro');
          return;
        }
        const nextInv: UserShopInventory = {
          ...inventory,
          ownedBubbles: Array.from(new Set([...inventory.ownedBubbles, styleDef.id])),
          activeBubbleStyle: styleDef.id,
        };
        saveShopInventory(nextInv);
        onInventoryChange(nextInv);
        try {
          soundEffects.playMissionComplete();
        } catch {}
        onNotify(`Đã trang bị đặc quyền ${styleDef.name}!`);
        return;
      }
    }

    // 3. Standard XP items: deduct directly from user's learning XP fund
    const res = purchaseShopItem(item);
    onInventoryChange(res.inventory);
    if (res.ok) {
      try {
        soundEffects.playMissionComplete();
      } catch {}
    }
    onNotify(res.message);
  };

  const renderItemVisual = (item: ShopItem) => {
    if (item.category === 'bubble' && item.bubbleStyleId) {
      const styleDef = CHAT_BUBBLE_STYLES.find((b) => b.id === item.bubbleStyleId);
      return (
        <div className="h-24 flex items-center justify-center rounded-2xl bg-slate-50 border border-slate-200 p-3">
          <div className={`px-4 py-2 text-xs font-bold ${styleDef?.previewClass || ''}`}>
            Xin chào Max10!
          </div>
        </div>
      );
    }
    if (item.category === 'frame') {
      const isGold = item.frameId === 'royal_gold';
      return (
        <div className="h-24 flex items-center justify-center rounded-2xl bg-slate-50 border border-slate-200">
          <div
            className="w-16 h-16 rounded-full p-1 avatar-frame-spin"
            style={{
              background: isGold
                ? 'conic-gradient(from 0deg, #fde047, #d97706, #fef08a, #b45309, #fde047)'
                : 'conic-gradient(from 90deg, #0ea5e9, #3b82f6, #ec4899, #0ea5e9)',
            }}
          >
            <div className="w-full h-full rounded-full bg-white flex items-center justify-center">
              <Frame className={`w-6 h-6 ${isGold ? 'text-amber-500' : 'text-sky-600'}`} />
            </div>
          </div>
        </div>
      );
    }
    if (item.consumableKey === 'recoveryCards') {
      return (
        <div className="h-24 flex items-center justify-center rounded-2xl bg-gradient-to-br from-rose-50 via-white to-orange-50 border border-rose-200">
          <Flame className="w-11 h-11 text-orange-500" />
        </div>
      );
    }
    if (item.consumableKey === 'freezeCards') {
      return (
        <div className="h-24 flex items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-50 via-white to-sky-50 border border-sky-200">
          <Snowflake className="w-11 h-11 text-sky-500" />
        </div>
      );
    }
    if (item.category === 'badge') {
      return (
        <div className="h-24 flex items-center justify-center rounded-2xl bg-gradient-to-br from-pink-50 via-white to-amber-50 border border-amber-200">
          <Crown className="w-11 h-11 text-amber-500" />
        </div>
      );
    }
    return (
      <div
        className={`h-24 flex items-center justify-center rounded-2xl border ${
          item.planId === 'premium'
            ? 'bg-gradient-to-br from-amber-50 via-yellow-50 to-orange-50 border-amber-200'
            : 'bg-gradient-to-br from-sky-50 via-white to-blue-50 border-sky-200'
        }`}
      >
        <Sparkles className={`w-11 h-11 ${item.planId === 'premium' ? 'text-amber-500' : 'text-sky-600'}`} />
      </div>
    );
  };

  return (
    <div className="w-full h-full overflow-y-auto pb-24 bg-[#f6f8fc] text-slate-900">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 space-y-6">
        {/* Bright White Hero Header */}
        <div className="rounded-3xl bg-white border border-slate-200 shadow-sm p-6 sm:p-8 flex flex-col gap-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-xl space-y-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                <ShoppingBag className="w-4 h-4" />
                <span>Cửa hàng Max10 · Tách biệt rõ XP &amp; Tiền thật (VNĐ)</span>
              </div>
              <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                Cửa hàng Bong bóng &amp; Gói PRO / PREMIUM
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Mẫu phổ thông đổi trực tiếp bằng <strong>điểm XP học tập</strong>. Gói <strong>PRO (100.000đ)</strong>, <strong>PREMIUM (500.000đ)</strong> và các mẫu bong bóng độc quyền thanh toán bằng tiền thật qua <strong>Ví ZaloPay</strong> (AI tự xác minh hóa đơn).
              </p>
            </div>

            <div className="flex flex-col items-start sm:items-end gap-2">
              <div className="px-4 py-2.5 rounded-2xl bg-emerald-50 border border-emerald-200">
                <div className="text-[11px] font-semibold text-emerald-700">Quỹ XP học tập</div>
                <div className="font-mono text-2xl font-extrabold text-emerald-700 tabular-nums">
                  {totalXp.toLocaleString('vi-VN')} XP
                </div>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={onOpenBubblePicker}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer transition-colors"
                >
                  <Paintbrush className="w-3.5 h-3.5" />
                  <span>Chọn kiểu bong bóng</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenSpin}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer transition-colors"
                >
                  <RotateCw className="w-3.5 h-3.5 text-sky-600" />
                  <span>Quay XP</span>
                </button>
              </div>
            </div>
          </div>

          {/* Inventory & Plan Strip */}
          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-600">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Flame className="w-4 h-4 text-orange-500" />
                <span>Thẻ Khôi Phục: <strong className="text-slate-900">{inventory.recoveryCards}</strong></span>
              </span>
              <span className="text-slate-300">·</span>
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Snowflake className="w-4 h-4 text-sky-500" />
                <span>Thẻ Đóng Băng: <strong className="text-slate-900">{inventory.freezeCards}</strong></span>
              </span>
              <span className="text-slate-300">·</span>
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <MessageSquare className="w-4 h-4 text-pink-500" />
                <span>Bong bóng đã mở: <strong className="text-slate-900">{inventory.ownedBubbles.length}</strong></span>
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onOpenUpgrade('pro')}
                className="px-3 py-1.5 rounded-full bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-700 font-bold cursor-pointer"
              >
                Nâng PRO · 100.000đ
              </button>
              <button
                type="button"
                onClick={() => onOpenUpgrade('premium')}
                className="px-3 py-1.5 rounded-full bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 font-bold cursor-pointer"
              >
                Nâng PREMIUM · 500.000đ
              </button>
            </div>
          </div>
        </div>

        {/* Search Bar + Category Filter Tabs */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white border border-slate-200 shadow-2xs focus-within:border-slate-900 transition-colors">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm gói PRO (100k), PREMIUM (500k), bong bóng chat, thẻ chuỗi XP..."
              className="flex-1 min-w-0 bg-transparent text-sm text-slate-900 placeholder-slate-400 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="w-6 h-6 rounded-full hover:bg-slate-100 text-slate-500 flex items-center justify-center cursor-pointer shrink-0"
                aria-label="Xóa tìm kiếm"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 tt-no-scrollbar">
            {[
              { id: 'all' as const, label: 'Tất cả' },
              { id: 'plan' as const, label: 'Gói VIP (VNĐ)' },
              { id: 'bubble' as const, label: 'Bong bóng chat' },
              { id: 'streak' as const, label: 'Thẻ Chuỗi (XP)' },
              { id: 'frame' as const, label: 'Khung Avatar (XP)' },
              { id: 'badge' as const, label: 'Huy hiệu (XP)' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setCategory(t.id)}
                className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer transition-all ${
                  category === t.id
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {category === 'bubble' && (
            <div className="flex items-center gap-2 flex-wrap">
              {[
                { id: 'all' as const, label: 'Tất cả (16)' },
                { id: 'xp' as const, label: 'Mua bằng XP (11)' },
                { id: 'pro' as const, label: 'Đặc quyền PRO · 100k (3)' },
                { id: 'premium' as const, label: 'Đặc quyền PREMIUM · 500k (2)' },
              ].map((ft) => (
                <button
                  key={ft.id}
                  type="button"
                  onClick={() => setBubbleTierFilter(ft.id)}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-bold cursor-pointer border transition-all ${
                    bubbleTierFilter === ft.id
                      ? ft.id === 'premium'
                        ? 'bg-amber-100 border-amber-400 text-amber-900'
                        : ft.id === 'pro'
                        ? 'bg-sky-100 border-sky-400 text-sky-900'
                        : 'bg-emerald-100 border-emerald-400 text-emerald-900'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {ft.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Grid (2 columns mobile, 3 columns desktop) */}
        {items.length === 0 ? (
          <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center space-y-2">
            <p className="text-sm font-bold text-slate-800">Không tìm thấy sản phẩm phù hợp</p>
            <p className="text-xs text-slate-500">Thử từ khóa khác hoặc bấm xóa bộ lọc tìm kiếm.</p>
          </div>
        ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {items.map((item) => {
            const accent = ACCENT_STYLES[item.accent];
            const bubbleDef = item.bubbleStyleId
              ? CHAT_BUBBLE_STYLES.find((b) => b.id === item.bubbleStyleId)
              : undefined;
            const isPlanCard = item.category === 'plan';
            const isPlanExclusiveBubble = Boolean(
              bubbleDef && (bubbleDef.tier === 'pro' || bubbleDef.tier === 'premium')
            );
            const isRealMoneyItem = isPlanCard || isPlanExclusiveBubble;
            const hasExclusiveAccess = Boolean(
              bubbleDef && hasBubbleAccess(bubbleDef, inventory, userPlan, isSupremeAdmin)
            );
            const isOwned = Boolean(
              (item.bubbleStyleId &&
                (isPlanExclusiveBubble
                  ? hasExclusiveAccess
                  : inventory.ownedBubbles.includes(item.bubbleStyleId))) ||
                (item.frameId && inventory.ownedFrames.includes(item.frameId)) ||
                (item.category === 'badge' && inventory.ownedBadges.includes(item.id)) ||
                (item.planId === 'plus' && (userPlan === 'plus' || userPlan === 'premium' || inventory.ownedPlans.includes('plus'))) ||
                (item.planId === 'premium' && (userPlan === 'premium' || inventory.ownedPlans.includes('premium')))
            );
            const isEquippedBubble =
              Boolean(item.bubbleStyleId && inventory.activeBubbleStyle === item.bubbleStyleId);

            const priceLabel = isPlanCard
              ? `${(item.priceVnd || 0).toLocaleString('vi-VN')}đ`
              : isPlanExclusiveBubble
              ? bubbleDef?.tier === 'premium'
                ? '500.000đ · PREMIUM'
                : '100.000đ · PRO'
              : item.priceXp === 0
              ? 'Miễn phí'
              : `${item.priceXp.toLocaleString('vi-VN')} XP`;

            return (
              <article
                key={item.id}
                className={`rounded-2xl border border-slate-200 bg-white p-4 shadow-xs flex flex-col justify-between gap-4 transition-all ${accent.ring}`}
              >
                <div className="space-y-3">
                  {renderItemVisual(item)}

                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-base font-bold text-slate-900 truncate">
                        {item.name}
                      </h2>
                      {item.badgeText && (
                        <span
                          className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full shrink-0 ${
                            isRealMoneyItem
                              ? bubbleDef?.tier === 'premium' || item.planId === 'premium'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-sky-100 text-sky-800'
                              : 'bg-emerald-50 text-emerald-700'
                          }`}
                        >
                          {item.badgeText}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-100">
                  <div
                    className={`font-mono text-sm font-extrabold tabular-nums ${
                      isRealMoneyItem
                        ? bubbleDef?.tier === 'premium' || item.planId === 'premium'
                          ? 'text-amber-700'
                          : 'text-sky-700'
                        : 'text-emerald-700'
                    }`}
                  >
                    {priceLabel}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleBuy(item)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold cursor-pointer active:scale-95 transition-all whitespace-nowrap ${
                      isEquippedBubble
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-300'
                        : isOwned
                        ? 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                        : isRealMoneyItem
                        ? bubbleDef?.tier === 'premium' || item.planId === 'premium'
                          ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:brightness-105'
                          : 'bg-gradient-to-r from-sky-600 to-blue-600 text-white hover:brightness-105'
                        : accent.btn
                    }`}
                  >
                    {isOwned ? (
                      <>
                        {isEquippedBubble ? <Check className="w-3.5 h-3.5" /> : <Award className="w-3.5 h-3.5" />}
                        <span>
                          {isEquippedBubble
                            ? 'Đang dùng'
                            : item.bubbleStyleId || item.frameId
                            ? 'Trang bị'
                            : 'Đã sở hữu'}
                        </span>
                      </>
                    ) : isRealMoneyItem ? (
                      <>
                        <Lock className="w-3.5 h-3.5" />
                        <span>
                          {isPlanCard
                            ? 'Thanh toán ZaloPay'
                            : bubbleDef?.tier === 'premium'
                            ? 'Nâng PREMIUM'
                            : 'Nâng PRO'}
                        </span>
                      </>
                    ) : (
                      <span>{item.consumableKey ? 'Mua bằng XP' : 'Đổi bằng XP'}</span>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
        )}
      </div>
    </div>
  );
};
