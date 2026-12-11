import { Check, Heart } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { JewelryProduct, MetalFinish } from '../types/jewelry';
import { formatCurrency, resolveProductMedia } from '../utils/storeLogic';
import { ProductMedia } from './ProductMedia';

interface ProductCardProps {
  product: JewelryProduct;
  preferredFinish?: 'All' | MetalFinish;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
  onQuickAdd: (product: JewelryProduct, finish: MetalFinish) => void;
  onOpenDetail: (product: JewelryProduct, finish: MetalFinish) => void;
}

const FINISH_SWATCH_STYLES: Record<MetalFinish, string> = {
  '18k Gold Vermeil': 'bg-gradient-to-br from-[#F1D58B] via-[#D8AD4C] to-[#B6882B]',
  'Rose Gold': 'bg-gradient-to-br from-[#F3C6BA] via-[#DF9B8C] to-[#C27668]',
  'Sterling Silver': 'bg-gradient-to-br from-[#F1F3F6] via-[#D0D5DD] to-[#9EA5B1]',
};

export function ProductCard({
  product,
  preferredFinish = 'All',
  isWishlisted,
  onToggleWishlist,
  onQuickAdd,
  onOpenDetail,
}: ProductCardProps) {
  const [selectedFinish, setSelectedFinish] = useState<MetalFinish>(() =>
    preferredFinish !== 'All' && product.finishes.includes(preferredFinish)
      ? preferredFinish
      : product.finishes[0]
  );
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    if (preferredFinish !== 'All' && product.finishes.includes(preferredFinish)) {
      setSelectedFinish(preferredFinish);
    } else if (preferredFinish === 'All') {
      setSelectedFinish(product.finishes[0]);
    }
  }, [preferredFinish, product.finishes]);

  useEffect(() => {
    if (!justAdded) return;
    const timer = window.setTimeout(() => setJustAdded(false), 1200);
    return () => window.clearTimeout(timer);
  }, [justAdded]);

  const handleQuickAdd = () => {
    onQuickAdd(product, selectedFinish);
    setJustAdded(true);
  };

  const resolvedMedia = resolveProductMedia(product, selectedFinish);

  return (
    <article className="group flex flex-col bg-white border border-[#EED7E0] rounded-xl overflow-hidden transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-14px_rgba(184,50,91,0.22)]">
      <div className="relative aspect-[4/3] w-full overflow-hidden">
        <button
          type="button"
          onClick={() => onOpenDetail(product, selectedFinish)}
          aria-label={`View details for ${product.name}`}
          className="block h-full w-full text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#B8325B]"
        >
          <ProductMedia
            name={`${product.name} in ${selectedFinish}`}
            image={resolvedMedia}
            className="h-full w-full"
          />
        </button>

        <button
          type="button"
          onClick={() => onToggleWishlist(product.id)}
          aria-label={
            isWishlisted
              ? `Remove ${product.name} from wishlist`
              : `Save ${product.name} to wishlist`
          }
          aria-pressed={isWishlisted}
          className="absolute top-3 right-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-[#24141B] shadow-xs hover:bg-[#FDF2F6] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8325B]"
        >
          <Heart
            className={`h-4 w-4 transition-colors ${
              isWishlisted ? 'fill-[#B8325B] text-[#B8325B]' : 'text-[#664A56]'
            }`}
            aria-hidden="true"
          />
        </button>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-center justify-between gap-3 text-xs text-[#6D505B]">
            <span className="truncate">{product.category}</span>
            {product.tag && (
              <span className="font-medium text-[#B8325B] whitespace-nowrap shrink-0">
                {product.tag}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => onOpenDetail(product, selectedFinish)}
            className="mt-1.5 block text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8325B]"
          >
            <h3 className="font-serif text-lg font-medium leading-snug text-[#24141B] group-hover:text-[#B8325B] transition-colors">
              {product.name}
            </h3>
          </button>

          <p className="mt-1 text-xs text-[#6D505B] truncate">
            {selectedFinish} · {product.materialSummary}
          </p>

          {/* Interactive metal finish swatches */}
          <div className="mt-3 flex items-center gap-2">
            {product.finishes.map((finish) => {
              const active = selectedFinish === finish;
              return (
                <button
                  key={finish}
                  type="button"
                  onClick={() => setSelectedFinish(finish)}
                  aria-label={`Select ${finish} finish for ${product.name}`}
                  aria-pressed={active}
                  title={finish}
                  className={`h-5 w-5 rounded-full transition-transform ${FINISH_SWATCH_STYLES[finish]} ${
                    active
                      ? 'ring-2 ring-[#B8325B] ring-offset-2 scale-105'
                      : 'ring-1 ring-[#D9C2CB] hover:scale-105'
                  }`}
                />
              );
            })}
            <span className="ml-1 text-[11px] text-[#7D616C] tabular-nums">
              {product.sizes.length > 1 ? `${product.sizes.length} sizes` : product.sizes[0]}
            </span>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 pt-3 border-t border-[#F4E4EA]">
          <span className="text-[15px] font-semibold text-[#24141B] tabular-nums">
            {formatCurrency(product.price)}
          </span>

          <button
            type="button"
            onClick={handleQuickAdd}
            className={`inline-flex h-10 items-center gap-1.5 rounded-md px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8325B] ${
              justAdded
                ? 'bg-[#2E5D46] text-white'
                : 'bg-[#FCEEF3] text-[#8F2145] hover:bg-[#B8325B] hover:text-white'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Added</span>
              </>
            ) : (
              <span>Add to Bag</span>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
