import React from 'react';
import { CHAT_BUBBLE_STYLES, ChatBubbleStyleId } from '../../data/tiktokHubStore';
import { CuteBubbleArtwork } from './CuteBubbleArtwork';

interface ChatBubbleFrameProps {
  bubbleId?: ChatBubbleStyleId | string;
  isMine: boolean;
  isAdminMsg?: boolean;
  isAiCard?: boolean;
  children: React.ReactNode;
}

/**
 * Reusable chat bubble container with separated scalable background/border layer.
 * Guarantees safe padding (px-4 py-2.5 min-w-[64px] max-w-[80%] break-words)
 * so cute bubble shapes never clip or collapse on short ("ok") or long messages.
 */
export const ChatBubbleFrame: React.FC<ChatBubbleFrameProps> = ({
  bubbleId,
  isMine,
  isAdminMsg = false,
  isAiCard = false,
  children,
}) => {
  const bubbleDef =
    CHAT_BUBBLE_STYLES.find((b) => b.id === bubbleId) || CHAT_BUBBLE_STYLES[0];

  const isCustomMine = isMine && !isAdminMsg && bubbleDef.id !== 'rounded';

  if (isAdminMsg) {
    return (
      <div className="relative min-w-[64px] max-w-[80%] px-4 py-2.5 text-sm leading-relaxed break-words rounded-2xl rounded-br-[6px] bg-gradient-to-br from-amber-50 via-yellow-50 to-orange-50 border-2 border-amber-400 text-amber-950 shadow-xs">
        {children}
      </div>
    );
  }

  if (isAiCard) {
    return (
      <div className="relative min-w-[64px] max-w-[80%] px-4 py-2.5 text-sm leading-relaxed break-words rounded-2xl rounded-bl-[6px] bg-emerald-50 border border-emerald-200 text-emerald-950 shadow-xs">
        {children}
      </div>
    );
  }

  if (!isMine) {
    return (
      <div className="relative min-w-[64px] max-w-[80%] px-4 py-2.5 text-sm leading-relaxed break-words rounded-2xl rounded-bl-[6px] bg-white border border-slate-200 text-slate-900 shadow-xs">
        {children}
      </div>
    );
  }

  return (
    <div
      data-bubble-id={bubbleDef.id}
      className="relative min-w-[64px] max-w-[80%] isolate"
    >
      {/* Separated scalable background/border layer */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 -z-10 pointer-events-none transition-none shadow-xs ${bubbleDef.previewClass} rounded-2xl rounded-br-[6px]`}
      />

      {/* Tiny cute crest peeking cleanly at top-right corner without squeezing text */}
      {isCustomMine && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-3.5 right-1 w-9 h-6 opacity-90 drop-shadow-xs select-none"
        >
          <CuteBubbleArtwork styleId={bubbleDef.id} className="w-full h-full" />
        </div>
      )}

      {/* Safe foreground content container */}
      <div
        className={`relative px-4 py-2.5 text-sm leading-relaxed break-words ${
          bubbleDef.id === 'rounded' ? 'text-white' : ''
        }`}
      >
        {children}
      </div>
    </div>
  );
};
