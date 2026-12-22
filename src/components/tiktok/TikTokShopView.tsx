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
  onNotify: (msg: string) => void;
}

const ACCENT_STYLES: Record<ShopItem['accent'], { ring: string; btn: string; icon: string }> = {
  emerald: {
    ring: 'hover:border-[#00f59b]/60',
    btn: 'bg-[#00f59b] text-[#050814] hover:brightness-110',
    icon: 'text-[#00f59b]',
  },
  cyan: {
    ring: 'hover:border-[#00f0ff]/60',
    btn: 'bg-[#00f0ff] text-[#050814] hover:brightness-110',
    icon: 'text-[#00f0ff]',
  },
  pink: {
    ring: 'hover:border-[#ff2e93]/60',
    btn: 'bg-[#ff2e93] text-white hover:brightness-110',
    icon: 'text-[#ff2e93]',
  },
  amber: {
    ring: 'hover:border-amber-400/70',
    btn: 'bg-gradient-to-r from-amber-400 to-yellow-300 text-[#050814] hover:brightness-105',
    icon: 'text-amber-300',
  },
  rose: {
    ring: 'hover:border-rose-400/60',
    btn: 'bg-gradient-to-r from-rose-500 to-orange-500 text-white hover:brightness-110',
    icon: 'text-rose-400',
  },
};

export const TikTokShopView: React.FC<TikTokShopViewProps> = ({
  totalXp,
  inventory,
  isDark = false,
  userPlan = 'free',
  isSupremeAdmin = false,
  onInventoryChange,
  onOpenSpin,
  onNotify,
}) => {
  const [category, setCategory] = useState<'all' | ShopItem['category']>('all');
  const [bubbleTierFilter, setBubbleTierFilter] = useState<'all' | BubbleTier>('all');

  const items = useMemo(() => {
    let base =
      category === 'all'
        ? TIKTOK_SHOP_ITEMS
        : TIKTOK_SHOP_ITEMS.filter((i) => i.category === category);
    if (category === 'bubble' && bubbleTierFilter !== 'all') {
      base = base.filter((i) => (i.bubbleTier || 'xp') === bubbleTierFilter);
    }
    return base;
  }, [category, bubbleTierFilter]);

  const handleBuy = (item: ShopItem) => {
    // Handle Pro/Premium exclusive bubbles distinctly from XP-purchasable bubbles
    if (item.category === 'bubble' && item.bubbleStyleId) {
      const styleDef = CHAT_BUBBLE_STYLES.find((b) => b.id === item.bubbleStyleId);
      if (styleDef && (styleDef.tier === 'pro' || styleDef.tier === 'premium')) {
        const unlocked = hasBubbleAccess(styleDef, inventory, userPlan, isSupremeAdmin);
        if (!unlocked) {
          setCategory('plan');
          onNotify(
            styleDef.tier === 'premium'
              ? `Mẫu "${styleDef.name}" là đặc quyền gói Max10 Premium. Hãy nâng cấp để mở khóa nhé!`
              : `Mẫu "${styleDef.name}" là đặc quyền gói Max10 Pro/VIP. Hãy nâng cấp để mở khóa nhé!`
          );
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
        <div className="h-24 flex items-center justify-center rounded-2xl bg-[#050814] border border-white/10 p-3">
          <div className={`px-4 py-2 text-xs font-bold ${styleDef?.previewClass || ''}`}>
            Xin chào Max10!
          </div>
        </div>
      );
    }
    if (item.category === 'frame') {
      const isGold = item.frameId === 'royal_gold';
      return (
        <div className="h-24 flex items-center justify-center rounded-2xl bg-[#050814] border border-white/10">
          <div
            className="w-16 h-16 rounded-full p-1 avatar-frame-spin"
            style={{
              background: isGold
                ? 'conic-gradient(from 0deg, #fde047, #d97706, #fef08a, #b45309, #fde047)'
                : 'conic-gradient(from 90deg, #00f0ff, #3b82f6, #ff2e93, #00f0ff)',
            }}
          >
            <div className="w-full h-full rounded-full bg-[#090d16] flex items-center justify-center">
              <Frame className={`w-6 h-6 ${isGold ? 'text-amber-300' : 'text-cyan-300'}`} />
            </div>
          </div>
        </div>
      );
    }
    if (item.consumableKey === 'recoveryCards') {
      return (
        <div className="h-24 flex items-center justify-center rounded-2xl bg-gradient-to-br from-rose-950/60 via-[#090d16] to-orange-950/50 border border-rose-400/25">
          <Flame className="w-11 h-11 text-orange-400 drop-shadow-[0_0_14px_rgba(251,146,60,0.65)]" />
        </div>
      );
    }
    if (item.consumableKey === 'freezeCards') {
      return (
        <div className="h-24 flex items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-950/60 via-[#090d16] to-sky-950/50 border border-cyan-400/25">
          <Snowflake className="w-11 h-11 text-cyan-300 drop-shadow-[0_0_14px_rgba(0,240,255,0.65)]" />
        </div>
      );
    }
    if (item.category === 'badge') {
      return (
        <div className="h-24 flex items-center justify-center rounded-2xl bg-gradient-to-br from-pink-950/60 via-[#090d16] to-amber-950/40 border border-pink-400/25">
          <Crown className="w-11 h-11 text-amber-300 drop-shadow-[0_0_14px_rgba(251,191,36,0.65)]" />
        </div>
      );
    }
    return (
      <div className="h-24 flex items-center justify-center rounded-2xl bg-gradient-to-br from-[#071826] via-[#090d16] to-[#1e1030] border border-amber-400/25">
        <Sparkles className={`w-11 h-11 ${item.planId === 'premium' ? 'text-amber-300' : 'text-[#00f0ff]'}`} />
      </div>
    );
  };

  return (
    <div
      className={`w-full h-full overflow-y-auto pb-24 transition-colors duration-200 ${
        isDark ? 'bg-[#05070e] text-slate-100' : 'bg-[#f6f8fc] text-slate-900'
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 space-y-6">
        {/* Hero Banner */}
        <div className="relative rounded-3xl overflow-hidden border border-white/10 min-h-[210px] flex flex-col justify-between p-6 sm:p-8 shadow-2xl">
          <img
            src="/assets/images/shop_vip_banner_1797862769925.jpg"
            alt="Cửa hàng Max10 VIP"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#05070e]/95 via-[#05070e]/75 to-[#05070e]/25" />

          <div className="relative z-10 flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-lg space-y-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#00f59b]">
                <ShoppingBag className="w-4 h-4" />
                <span>Cửa hàng vật phẩm · Dùng điểm XP thật</span>
              </div>
              <h1 className="font-display text-2xl sm:text-4xl font-bold text-white tracking-tight">
                Max10 Shop VIP &amp; Vật phẩm
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Đổi điểm XP tích lũy từ học bài và Quay XP để sở hữu gói VIP, bong bóng chat độc lạ, khung neon và thẻ bảo vệ chuỗi lửa.
              </p>
            </div>

            <div className="flex flex-col items-start sm:items-end gap-2">
              <div className="px-4 py-2.5 rounded-2xl bg-black/55 backdrop-blur-md border border-[#00f59b]/35">
                <div className="text-[11px] text-slate-300">Số dư XP hiện tại</div>
                <div className="font-mono text-2xl font-bold text-[#00f59b] tabular-nums">
                  {totalXp.toLocaleString('vi-VN')} XP
                </div>
              </div>
              <button
                type="button"
                onClick={onOpenSpin}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold text-white cursor-pointer"
              >
                <RotateCw className="w-3.5 h-3.5 text-[#00f0ff]" />
                <span>Quay XP miễn phí</span>
              </button>
            </div>
          </div>

          {/* Inventory strip */}
          <div className="relative z-10 mt-5 flex flex-wrap items-center gap-5 text-xs text-slate-200">
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Flame className="w-4 h-4 text-orange-400" />
              <span>Thẻ Khôi Phục: <strong className="text-white">{inventory.recoveryCards}</strong></span>
            </span>
            <span className="text-white/25">·</span>
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Snowflake className="w-4 h-4 text-cyan-300" />
              <span>Thẻ Đóng Băng: <strong className="text-white">{inventory.freezeCards}</strong></span>
            </span>
            <span className="text-white/25">·</span>
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <MessageSquare className="w-4 h-4 text-pink-400" />
              <span>Bong bóng đã mở: <strong className="text-white">{inventory.ownedBubbles.length}</strong></span>
            </span>
          </div>
        </div>

        {/* Interactive Category Tabs */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 tt-no-scrollbar">
            {[
              { id: 'all' as const, label: 'Tất cả' },
              { id: 'bubble' as const, label: '16 Bong bóng Chat' },
              { id: 'plan' as const, label: 'Gói VIP & Premium' },
              { id: 'streak' as const, label: 'Thẻ Chuỗi Lửa' },
              { id: 'frame' as const, label: 'Khung Avatar Neon' },
              { id: 'badge' as const, label: 'Huy hiệu' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setCategory(t.id)}
                className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer transition-all ${
                  category === t.id
                    ? 'bg-gradient-to-r from-[#00c982] to-[#0ea5e9] text-white shadow-xs'
                    : isDark
                    ? 'bg-white/[0.05] text-slate-300 hover:bg-white/[0.1] border border-white/10'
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
                { id: 'pro' as const, label: 'Đặc quyền Pro (3)' },
                { id: 'premium' as const, label: 'Đặc quyền Premium (2)' },
              ].map((ft) => (
                <button
                  key={ft.id}
                  type="button"
                  onClick={() => setBubbleTierFilter(ft.id)}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-bold cursor-pointer border transition-all ${
                    bubbleTierFilter === ft.id
                      ? ft.id === 'premium'
                        ? 'bg-amber-500/20 border-amber-400 text-amber-500'
                        : ft.id === 'pro'
                        ? 'bg-cyan-500/20 border-cyan-400 text-cyan-500'
                        : 'bg-emerald-500/20 border-emerald-400 text-emerald-600'
                      : isDark
                      ? 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {ft.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => {
            const accent = ACCENT_STYLES[item.accent];
            const bubbleDef = item.bubbleStyleId
              ? CHAT_BUBBLE_STYLES.find((b) => b.id === item.bubbleStyleId)
              : undefined;
            const isPlanExclusiveBubble = Boolean(
              bubbleDef && (bubbleDef.tier === 'pro' || bubbleDef.tier === 'premium')
            );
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
                (item.planId && inventory.ownedPlans.includes(item.planId))
            );
            const isEquippedBubble =
              Boolean(item.bubbleStyleId && inventory.activeBubbleStyle === item.bubbleStyleId);

            return (
              <article
                key={item.id}
                className={`rounded-2xl border p-4 flex flex-col justify-between gap-4 transition-all ${
                  isDark
                    ? 'bg-[#0b101d] border-white/10'
                    : 'bg-white border-slate-200 shadow-xs'
                } ${accent.ring}`}
              >
                <div className="space-y-3">
                  {renderItemVisual(item)}

                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className={`text-base font-bold truncate ${isDark ? 'text-white' : 'text-slate-900'}`}>
                        {item.name}
                      </h2>
                      {item.badgeText && (
                        <span
                          className={`text-[11px] font-bold shrink-0 ${
                            isDark ? 'text-amber-300' : 'text-amber-600'
                          }`}
                        >
                          {item.badgeText}
                        </span>
                      )}
                    </div>
                    <p className={`text-xs leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                      {item.description}
                    </p>
                  </div>
                </div>

                <div
                  className={`flex items-center justify-between gap-3 pt-2 border-t ${
                    isDark ? 'border-white/10' : 'border-slate-100'
                  }`}
                >
                  <div className={`font-mono text-sm font-bold tabular-nums ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    {isPlanExclusiveBubble
                      ? bubbleDef?.tier === 'premium'
                        ? 'Đặc quyền Premium'
                        : 'Đặc quyền Pro'
                      : item.priceXp === 0
                      ? 'Miễn phí'
                      : `${item.priceXp.toLocaleString('vi-VN')} XP`}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleBuy(item)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold cursor-pointer active:scale-95 transition-all whitespace-nowrap ${
                      isEquippedBubble
                        ? isDark
                          ? 'bg-white/15 text-emerald-300 border border-emerald-400/40'
                          : 'bg-emerald-50 text-emerald-700 border border-emerald-300'
                        : isOwned
                        ? isDark
                          ? 'bg-white/10 text-white hover:bg-white/20'
                          : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                        : isPlanExclusiveBubble
                        ? bubbleDef?.tier === 'premium'
                          ? 'bg-gradient-to-r from-amber-400 to-yellow-300 text-[#050814] hover:brightness-105'
                          : 'bg-gradient-to-r from-cyan-400 to-sky-400 text-[#050814] hover:brightness-105'
                        : accent.btn
                    }`}
                  >
                    {isOwned ? (
                      <>
                        {isEquippedBubble ? <Check className="w-3.5 h-3.5" /> : <Award className="w-3.5 h-3.5" />}
                        <span>{isEquippedBubble ? 'Đang dùng' : item.bubbleStyleId || item.frameId ? 'Trang bị' : 'Đã sở hữu'}</span>
                      </>
                    ) : isPlanExclusiveBubble ? (
                      <>
                        <Lock className="w-3.5 h-3.5" />
                        <span>{bubbleDef?.tier === 'premium' ? 'Mở khóa Premium' : 'Mở khóa Pro'}</span>
                      </>
                    ) : (
                      <span>{item.consumableKey ? 'Mua thêm' : 'Đổi bằng XP'}</span>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
};
