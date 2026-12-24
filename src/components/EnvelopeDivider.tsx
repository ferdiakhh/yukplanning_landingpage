import React, { useId } from 'react';

export type WaxSealVariant = 'burgundy' | 'sage' | 'gold';

interface EnvelopeDividerProps {
  /** Exact background hex of the section directly above this divider */
  topFill: string;
  /** Subtle outer paper edge highlight/foil color */
  foilColor?: string;
  /** Soft paper shadow opacity under the Euro-flap */
  shadowOpacity?: number;
  /** Sculpted 3D PBR melted wax seal PNG variant */
  waxVariant?: WaxSealVariant;
}

const WAX_SEAL_IMAGES: Record<WaxSealVariant, string> = {
  burgundy: '/images/wax_seal_burgundy.webp',
  sage: '/images/wax_seal_sage.webp',
  gold: '/images/wax_seal_gold.webp',
};

/**
 * Luxury Euro-Flap Wedding Envelope Divider featuring a realistic layered paper
 * cast shadow and a 3D PBR-rendered melted wax seal stamped with the official
 * YukPlanning diamond-ring 'g' emblem.
 */
export const EnvelopeDivider: React.FC<EnvelopeDividerProps> = ({
  topFill,
  foilColor = 'rgba(200, 155, 84, 0.35)',
  shadowOpacity = 0.16,
  waxVariant = 'burgundy',
}) => {
  const uid = useId().replace(/:/g, '');

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute top-0 inset-x-0 z-20 -mt-px"
    >
      <div className="relative w-full h-[54px] sm:h-[68px] lg:h-[82px]">
        {/* Graceful Curved Luxury Euro-Flap Paper Silhouette + Realistic Paper Depth Shadow */}
        <svg
          viewBox="0 0 1440 88"
          preserveAspectRatio="none"
          className="w-full h-full block overflow-visible"
        >
          <defs>
            <filter id={`flap-shadow-${uid}`} x="-4%" y="-10%" width="108%" height="165%">
              <feDropShadow
                dx="0"
                dy="6"
                stdDeviation="6"
                floodColor="#240B12"
                floodOpacity={shadowOpacity}
              />
            </filter>
          </defs>

          {/* Soft Euro-Flap Paper Envelope Cut */}
          <path
            d="M0,0 L1440,0 L1440,12 C1190,14 940,36 785,68 C744,77 732,80 720,80 C708,80 696,77 655,68 C500,36 250,14 0,12 Z"
            fill={topFill}
            filter={`url(#flap-shadow-${uid})`}
          />

          {/* Subtle Cotton Paper Edge Bevel / Whisper Foil Line */}
          <path
            d="M0,12 C250,14 500,36 655,68 C696,77 708,80 720,80 C732,80 744,77 785,68 C940,36 1190,14 1440,12"
            fill="none"
            stroke={foilColor}
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        {/* Realistic 3D PBR Melted Wax Seal Resting Directly on the Envelope Fold Apex */}
        <div className="absolute left-1/2 -translate-x-1/2 bottom-0 translate-y-[44%] flex items-center justify-center">
          <img
            src={WAX_SEAL_IMAGES[waxVariant]}
            alt=""
            width={88}
            height={88}
            loading="lazy"
            decoding="async"
            draggable={false}
            className="w-[70px] h-[70px] sm:w-[80px] sm:h-[80px] lg:w-[88px] lg:h-[88px] object-contain drop-shadow-[0_10px_16px_rgba(28,8,14,0.36)]"
          />
        </div>
      </div>
    </div>
  );
};
