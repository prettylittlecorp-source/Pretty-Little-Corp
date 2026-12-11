import { resolveAssetUrl } from '../utils/storeLogic';

interface BrandLogoProps {
  variant?: 'crest' | 'full';
  className?: string;
  alt?: string;
  decorative?: boolean;
}

export const BRAND_LOGO_SRC = '/assets/aistudio/image_c84f1670.png';

/**
 * Displays Pretty Little Corp.'s rose-gold crown & pink diamond brand mark.
 * - `crest`: tightly zooms to the crown-diamond filigree crest (y: 26.5%–59.5%)
 *   so no tiny wordmark text bleeds into small circular badges.
 * - `full`: frames the complete crest + "PRETTY LITTLE CORP." lockup.
 */
export function BrandLogo({
  variant = 'crest',
  className = '',
  alt = 'Pretty Little Corp. rose-gold crown and blush diamond crest',
  decorative = false,
}: BrandLogoProps) {
  return (
    <span
      className={`inline-flex items-center justify-center overflow-hidden select-none ${className}`}
      aria-hidden={decorative || undefined}
    >
      <img
        src={resolveAssetUrl(BRAND_LOGO_SRC)}
        alt={decorative ? '' : alt}
        className="h-full w-full object-contain mix-blend-multiply pointer-events-none"
        style={{
          transform:
            variant === 'crest'
              ? 'translateY(18.5%) scale(2.65)'
              : 'translateY(-0.5%) scale(1.72)',
        }}
      />
    </span>
  );
}
