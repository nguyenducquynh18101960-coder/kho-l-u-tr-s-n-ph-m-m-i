import React, { useMemo, useState } from 'react';
import { Check, Crown, Lock, Sparkles } from 'lucide-react';
import {
  CHAT_BUBBLE_STYLES,
  ChatBubbleStyleId,
  UserShopInventory,
  hasBubbleAccess,
  saveShopInventory,
  spendXp,
} from '../../data/tiktokHubStore';
import { soundEffects } from '../../utils/soundEffects';
import { CuteBubbleArtwork } from './CuteBubbleArtwork';

interface BubblePickerModalProps {
  isOpen: boolean;
  totalXp: number;
  inventory: UserShopInventory;
  activeBubbleId: ChatBubbleStyleId;
  userPlan?: 'free' | 'plus' | 'premium';
  isSupremeAdmin?: boolean;
  peerName?: string;
  onClose: () => void;
  onSaveBubble: (styleId: ChatBubbleStyleId) => void;
  onInventoryChange: (inv: UserShopInventory) => void;
  onOpenUpgrade: (plan: 'pro' | 'premium') => void;
  onNotify: (msg: string) => void;
}

export const BubblePickerModal: React.FC<BubblePickerModalProps> = ({
  isOpen,
  totalXp,
  inventory,
  activeBubbleId,
  userPlan = 'free',
  isSupremeAdmin = false,
  peerName = 'Bạn học Max10',
  onClose,
  onSaveBubble,
  onInventoryChange,
  onOpenUpgrade,
  onNotify,
}) => {
  const [selectedId, setSelectedId] = useState<ChatBubbleStyleId>(activeBubbleId);

  React.useEffect(() => {
    if (isOpen) {
      setSelectedId(activeBubbleId);
    }
  }, [isOpen, activeBubbleId]);

  const selectedStyle = useMemo(
    () => CHAT_BUBBLE_STYLES.find((s) => s.id === selectedId) || CHAT_BUBBLE_STYLES[0],
    [selectedId]
  );

  if (!isOpen) return null;

  const isSelectedUnlocked = hasBubbleAccess(selectedStyle, inventory, userPlan, isSupremeAdmin);

  const handleTileClick = (styleId: ChatBubbleStyleId) => {
    setSelectedId(styleId);
  };

  const handleSave = () => {
    const def = CHAT_BUBBLE_STYLES.find((b) => b.id === selectedId);
    if (!def) return;

    const unlocked = hasBubbleAccess(def, inventory, userPlan, isSupremeAdmin);

    // 2. PRO / PREMIUM exclusive bubbles NEVER use XP — require real money VNĐ via ZaloPay VietQR!
    if (!unlocked && (def.tier === 'pro' || def.tier === 'premium')) {
      onNotify(
        def.tier === 'premium'
          ? `Mẫu "${def.name}" chỉ mở khóa bằng gói PREMIUM (500.000đ qua VietQR ZaloPay) — không dùng XP.`
          : `Mẫu "${def.name}" chỉ mở khóa bằng gói PRO (100.000đ qua VietQR ZaloPay) — không dùng XP.`
      );
      onOpenUpgrade(def.tier === 'premium' ? 'premium' : 'pro');
      return;
    }

    // 1. Standard XP bubbles: deduct directly from user's XP balance
    if (!unlocked && def.priceXp > 0) {
      const debit = spendXp(def.priceXp);
      if (!debit.ok) {
        onNotify(
          `Cần ${def.priceXp.toLocaleString('vi-VN')} XP để mở khóa "${def.name}" (hiện có ${debit.remainingXp.toLocaleString('vi-VN')} XP).`
        );
        return;
      }
      const nextInv: UserShopInventory = {
        ...inventory,
        ownedBubbles: Array.from(new Set([...inventory.ownedBubbles, def.id])),
        activeBubbleStyle: def.id,
      };
      saveShopInventory(nextInv);
      onInventoryChange(nextInv);
      try {
        soundEffects.playMissionComplete();
      } catch {}
      onNotify(`Đã mở khóa & lưu bong bóng "${def.name}" (-${def.priceXp} XP)!`);
      onSaveBubble(def.id);
      onClose();
      return;
    }

    onSaveBubble(def.id);
    onNotify(`Đã áp dụng kiểu bong bóng "${def.name}"!`);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[10070] bg-slate-900/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-lg h-[90vh] sm:h-[84vh] bg-white text-slate-900 rounded-t-3xl sm:rounded-3xl border border-slate-200 shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Top Bar: Hủy | Chọn kiểu bong bóng | Lưu */}
        <header className="shrink-0 h-14 px-4 border-b border-slate-200 bg-white flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-2 py-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900 cursor-pointer whitespace-nowrap"
          >
            Hủy
          </button>

          <h2 className="font-display text-base font-extrabold text-slate-900 truncate">
            Chọn kiểu bong bóng
          </h2>

          <button
            type="button"
            onClick={handleSave}
            className="px-3 py-1.5 rounded-full text-sm font-extrabold text-blue-600 hover:bg-blue-50 cursor-pointer whitespace-nowrap transition-colors"
          >
            {isSelectedUnlocked
              ? 'Lưu'
              : selectedStyle.tier === 'premium'
              ? 'Nâng cấp'
              : selectedStyle.tier === 'pro'
              ? 'Nâng cấp'
              : 'Mở & Lưu'}
          </button>
        </header>

        {/* Top Half: Live Preview Stage */}
        <div className="shrink-0 px-5 py-5 bg-gradient-to-b from-sky-50 via-slate-50 to-white border-b border-slate-200 space-y-3">
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <span>{selectedStyle.name}</span>
              {selectedStyle.tier === 'premium' && (
                <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[9px] font-extrabold">
                  PREMIUM
                </span>
              )}
              {selectedStyle.tier === 'pro' && (
                <span className="px-1.5 py-0.5 rounded bg-sky-100 text-sky-800 text-[9px] font-extrabold">
                  PRO
                </span>
              )}
              {isSupremeAdmin && (
                <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[9px] font-extrabold">
                  ADMIN FREE
                </span>
              )}
            </span>
            <span className="font-mono text-emerald-700 tabular-nums">
              XP: {totalXp.toLocaleString('vi-VN')}
            </span>
          </div>

          <div className="space-y-2.5 max-w-sm mx-auto">
            <div className="flex items-end gap-2">
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-sky-500 to-emerald-500 text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                {peerName.trim().slice(0, 1).toUpperCase()}
              </div>
              <div className="px-3.5 py-2 rounded-2xl rounded-bl-sm bg-white border border-slate-200 text-xs text-slate-800 shadow-2xs">
                Cậu làm xong bài chưa nè?
              </div>
            </div>

            <div className="flex items-end justify-end gap-2">
              <div className="w-16 h-10 shrink-0">
                <CuteBubbleArtwork styleId={selectedStyle.id} className="w-full h-full" />
              </div>
              <div
                className={`px-3.5 py-2 text-xs font-semibold max-w-[75%] transition-all duration-200 ${selectedStyle.previewClass}`}
              >
                Xong rồi nè! Siêu dễ hiểu luôn ✨
              </div>
            </div>
          </div>

          <p className="text-center text-[11px] text-slate-500">
            {isSelectedUnlocked
              ? selectedStyle.description
              : selectedStyle.tier === 'premium'
              ? 'Yêu cầu gói PREMIUM (500.000đ · VietQR ZaloPay) — không dùng XP'
              : selectedStyle.tier === 'pro'
              ? 'Yêu cầu gói PRO (100.000đ · VietQR ZaloPay) — không dùng XP'
              : `Mở khóa bằng ${selectedStyle.priceXp} XP học tập`}
          </p>
        </div>

        {/* Bottom Half: Clean 3-Column Cute Character Bubble Grid (NO bottom text under bubbles!) */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 bg-white">
          <div className="grid grid-cols-3 gap-2.5">
            {CHAT_BUBBLE_STYLES.map((style) => {
              const unlocked = hasBubbleAccess(style, inventory, userPlan, isSupremeAdmin);
              const isSelected = selectedId === style.id;
              const isActive = activeBubbleId === style.id;
              const isPro = style.tier === 'pro';
              const isPremium = style.tier === 'premium';

              return (
                <button
                  key={style.id}
                  type="button"
                  title={style.name}
                  aria-label={style.name}
                  onClick={() => handleTileClick(style.id)}
                  className={`relative rounded-2xl p-2 border-2 flex items-center justify-center min-h-[86px] cursor-pointer transition-all ${
                    isSelected
                      ? 'border-slate-900 bg-sky-50/40 shadow-sm'
                      : 'border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300'
                  }`}
                >
                  {/* Tiny Top-Right Status / Tier Badge ONLY (zero bottom text!) */}
                  {isActive ? (
                    <span className="absolute top-1.5 right-1.5 z-10 w-4.5 h-4.5 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-xs">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </span>
                  ) : isPremium ? (
                    <span className="absolute top-1 right-1 z-10 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-100 border border-amber-300 text-amber-800 text-[8px] font-black leading-none">
                      {!unlocked && <Crown className="w-2.5 h-2.5" />}
                      PREMIUM
                    </span>
                  ) : isPro ? (
                    <span className="absolute top-1 right-1 z-10 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-sky-100 border border-sky-300 text-sky-800 text-[8px] font-black leading-none">
                      {!unlocked && <Sparkles className="w-2.5 h-2.5" />}
                      PRO
                    </span>
                  ) : !unlocked && style.priceXp > 0 ? (
                    <span className="absolute top-1 right-1 z-10 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 text-slate-600 text-[8.5px] font-extrabold leading-none tabular-nums">
                      <Lock className="w-2.5 h-2.5" />
                      {style.priceXp}
                    </span>
                  ) : null}

                  {/* Pure Cute Cartoon Bubble Artwork — NO bottom captions */}
                  <div className="w-full h-14 flex items-center justify-center pt-1.5">
                    <CuteBubbleArtwork styleId={style.id} className="w-full h-full object-contain" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
