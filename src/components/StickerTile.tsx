"use client";

import { useCallback, useRef } from "react";
import { useCollection } from "@/context/CollectionContext";
import { cn } from "@/lib/cn";
import type { Sticker } from "@/types/collection";

type Props = {
  sticker: Sticker;
  color: string;
};

export function StickerTile({ sticker, color }: Props) {
  const { state, toggleHave, incSwap, decSwap } = useCollection();
  const have = state.have.has(sticker.id);
  const swapCount = state.swap.get(sticker.id) ?? 0;

  const longPressTimer = useRef<number | null>(null);
  const longPressFired = useRef(false);

  const onPointerDown = useCallback(() => {
    longPressFired.current = false;
    longPressTimer.current = window.setTimeout(() => {
      longPressFired.current = true;
      incSwap(sticker.id);
    }, 450);
  }, [incSwap, sticker.id]);

  const cancelLongPress = useCallback(() => {
    if (longPressTimer.current !== null) {
      window.clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  }, []);

  const onClick = useCallback(() => {
    cancelLongPress();
    if (longPressFired.current) return;
    toggleHave(sticker.id);
  }, [cancelLongPress, sticker.id, toggleHave]);

  const handleSwapInc = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      incSwap(sticker.id);
    },
    [incSwap, sticker.id],
  );

  const handleSwapDec = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      decSwap(sticker.id);
    },
    [decSwap, sticker.id],
  );

  return (
    <div
      className={cn(
        "group relative aspect-[3/4] select-none rounded-xl border text-left transition-all",
        have
          ? "border-transparent text-white shadow-soft"
          : "border-dashed border-ink-200 bg-white text-ink-400 hover:border-ink-300",
      )}
      style={have ? { backgroundColor: color } : undefined}
    >
      <button
        type="button"
        onPointerDown={onPointerDown}
        onPointerUp={cancelLongPress}
        onPointerLeave={cancelLongPress}
        onPointerCancel={cancelLongPress}
        onClick={onClick}
        className="absolute inset-0 flex flex-col items-center justify-center rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400"
        aria-label={`${sticker.code}${have ? `, owned${swapCount > 0 ? `, ${swapCount} for swap` : ""}` : ", missing"}`}
        aria-pressed={have}
      >
        <span className={cn("text-[10px] font-semibold uppercase tracking-wider", have ? "opacity-80" : "")}>
          {sticker.code}
        </span>
        <span className="text-lg font-bold tabular-nums">{sticker.position}</span>
      </button>

      {swapCount > 0 && (
        <span className="pointer-events-none absolute -right-1 -top-1 rounded-full bg-gold-400 px-1.5 py-0.5 text-[10px] font-bold text-ink-900 shadow-soft">
          ×{swapCount}
        </span>
      )}

      {have && (
        <div className="absolute bottom-1 left-1 right-1 flex items-center justify-between gap-1 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
          <button
            type="button"
            onClick={handleSwapDec}
            disabled={swapCount === 0}
            className="flex h-6 w-6 items-center justify-center rounded-full bg-white/90 text-ink-700 shadow-soft hover:bg-white disabled:opacity-30"
            aria-label="Decrease swap count"
          >
            −
          </button>
          <button
            type="button"
            onClick={handleSwapInc}
            className="flex h-6 w-6 items-center justify-center rounded-full bg-white/90 text-ink-700 shadow-soft hover:bg-white"
            aria-label="Increase swap count"
          >
            +
          </button>
        </div>
      )}
    </div>
  );
}
