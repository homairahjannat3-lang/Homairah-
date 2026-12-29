import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { AffiliateNetwork } from '@/src/types';

interface ProductVisualProps {
  imageUrl?: string;
  title: string;
  network: AffiliateNetwork;
  category: string;
  aspectClass?: string;
}

const FALLBACK_PALETTE: Record<AffiliateNetwork, string> = {
  Amazon: 'bg-[#F4F4F5] text-[#111827]',
  JVZoo: 'bg-[#ECFDF3] text-[#0F5132]',
  AdCombo: 'bg-[#F1F5F9] text-[#0F172A]',
  WarriorPlus: 'bg-[#0F5132] text-[#F8FAFC]',
  Other: 'bg-[#18181B] text-[#FAFAFA]',
};

export function ProductVisual({
  imageUrl,
  title,
  network,
  category,
  aspectClass = 'aspect-[4/3]',
}: ProductVisualProps) {
  const [failed, setFailed] = useState(false);

  const showImage = Boolean(imageUrl && imageUrl.trim().length > 0 && !failed);

  if (showImage) {
    return (
      <div className={`relative w-full overflow-hidden bg-[#F4F4F5] ${aspectClass}`}>
        <img
          src={imageUrl}
          alt={title}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  const palette = FALLBACK_PALETTE[network] ?? FALLBACK_PALETTE.Other;

  return (
    <div
      className={`relative flex w-full flex-col justify-between overflow-hidden p-6 ${palette} ${aspectClass}`}
    >
      <div className="flex items-center justify-between text-xs opacity-80">
        <span>{network}</span>
        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
      </div>
      <div className="space-y-2">
        <p className="text-xs opacity-75">{category}</p>
        <p className="font-display text-lg leading-snug line-clamp-3">
          {title}
        </p>
      </div>
      <div className="h-px w-full bg-current opacity-15" aria-hidden="true" />
    </div>
  );
}
