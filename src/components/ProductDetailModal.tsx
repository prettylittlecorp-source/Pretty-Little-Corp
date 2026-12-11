import { Check, Heart, Minus, Plus, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { JewelryProduct, MetalFinish } from '../types/jewelry';
import { formatCurrency, resolveProductMedia } from '../utils/storeLogic';
import { BrandLogo } from './BrandLogo';
import { ProductMedia } from './ProductMedia';

interface ProductDetailModalProps {
  product: JewelryProduct | null;
  initialFinish?: MetalFinish;
  isWishlisted: boolean;
  onClose: () => void;
  onToggleWishlist: (productId: string) => void;
  onAddToBag: (product: JewelryProduct, finish: MetalFinish, size: string, quantity: number) => void;
}

const FINISH_DOT_STYLES: Record<MetalFinish, string> = {
  '18k Gold Vermeil': 'bg-gradient-to-br from-[#F1D58B] via-[#D8AD4C] to-[#B6882B]',
  'Rose Gold': 'bg-gradient-to-br from-[#F3C6BA] via-[#DF9B8C] to-[#C27668]',
  'Sterling Silver': 'bg-gradient-to-br from-[#F1F3F6] via-[#D0D5DD] to-[#9EA5B1]',
};

export function ProductDetailModal({
  product,
  initialFinish,
  isWishlisted,
  onClose,
  onToggleWishlist,
  onAddToBag,
}: ProductDetailModalProps) {
  const [selectedFinish, setSelectedFinish] = useState<MetalFinish>('18k Gold Vermeil');
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    if (!product) return;
    const nextFinish =
      initialFinish && product.finishes.includes(initialFinish)
        ? initialFinish
        : product.finishes[0];
    setSelectedFinish(nextFinish);
    setSelectedSize(product.sizes[0]);
    setQuantity(1);
    setAddedFeedback(false);
  }, [product, initialFinish]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const handleAdd = () => {
    onAddToBag(product, selectedFinish, selectedSize, quantity);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1400);
  };

  const resolvedMedia = resolveProductMedia(product, selectedFinish);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#24141B]/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-product-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-5xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white border border-[#EED7E0] shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute top-4 right-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-[#24141B] border border-[#EED7E0] hover:bg-[#FCEEF3] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8325B]"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 items-stretch">
          <div className="bg-[#F9EAF0] flex items-center justify-center p-5 md:p-7">
            <div className="w-full aspect-[4/3] rounded-xl overflow-hidden border border-[#E9CED8]">
              <ProductMedia
                name={`${product.name} in ${selectedFinish}`}
                image={resolvedMedia}
                className="h-full w-full"
                priority
              />
            </div>
          </div>

          <div className="p-5 sm:p-7 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs text-[#6D505B]">
                <span>{product.category}</span>
                <span aria-hidden="true">·</span>
                <span>{product.inStock ? 'In Stock' : 'Made to Order'}</span>
                {product.tag && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-[#B8325B]">{product.tag}</span>
                  </>
                )}
              </div>

              <h2
                id="pdp-product-title"
                className="mt-2 font-serif text-2xl sm:text-3xl font-medium text-[#24141B] [text-wrap:balance]"
              >
                {product.name}
              </h2>

              <p className="mt-2 text-xl font-semibold text-[#24141B] tabular-nums">
                {formatCurrency(product.price)}
              </p>

              <p className="mt-3 text-[13.5px] leading-relaxed text-[#5F4550]">{product.description}</p>

              {/* Metal Finish selector */}
              <div className="mt-4">
                <p className="text-xs font-semibold text-[#5F4550]">
                  Finish: <span className="text-[#24141B] font-medium">{selectedFinish}</span>
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {product.finishes.map((finish) => {
                    const active = selectedFinish === finish;
                    return (
                      <button
                        key={finish}
                        type="button"
                        onClick={() => setSelectedFinish(finish)}
                        aria-pressed={active}
                        className={`min-h-10 inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8325B] ${
                          active
                            ? 'border-[#24141B] bg-[#24141B] text-white'
                            : 'border-[#E5CBD5] bg-white text-[#24141B] hover:border-[#B8325B]'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`h-3 w-3 rounded-full ring-1 ring-black/15 ${FINISH_DOT_STYLES[finish]}`}
                        />
                        <span>{finish}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Size selector */}
              <div className="mt-3.5">
                <p className="text-xs font-semibold text-[#5F4550]">
                  Size: <span className="text-[#24141B] font-medium">{selectedSize}</span>
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {product.sizes.map((size) => {
                    const active = selectedSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        aria-pressed={active}
                        className={`min-h-10 rounded-md px-3.5 py-2 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8325B] ${
                          active
                            ? 'border-[#B8325B] bg-[#FCEEF3] text-[#8F2145]'
                            : 'border-[#E5CBD5] bg-white text-[#24141B] hover:border-[#B8325B]'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>

              <ul className="mt-4 space-y-1 border-t border-[#F4E4EA] pt-3 text-xs text-[#5F4550]">
                {product.details.map((detail) => (
                  <li key={detail} className="flex items-start gap-2">
                    <span aria-hidden="true" className="text-[#B8325B]">
                      —
                    </span>
                    <span>{detail}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-3 flex items-center gap-3 rounded-lg bg-[#FDF6F8] border border-[#EED7E0] px-3 py-2 text-xs text-[#5F4550]">
                <BrandLogo
                  variant="crest"
                  decorative
                  className="h-8 w-8 rounded-full border border-[#E9CED8] bg-[#FCEEF3] shrink-0"
                />
                <span>Arrives sealed in our blush velvet pouch, linen keepsake box &amp; silk ribbon.</span>
              </div>
            </div>

            {/* Contiguous Purchase Module */}
            <div className="flex flex-wrap items-center gap-3 pt-3.5 border-t border-[#F4E4EA]">
              <div className="inline-flex h-11 items-center rounded-md border border-[#E5CBD5] bg-[#FDF6F8]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="inline-flex h-full w-10 items-center justify-center text-[#24141B] hover:bg-[#F7E6EC] rounded-l-md"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-8 text-center text-sm font-medium tabular-nums text-[#24141B]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                  aria-label="Increase quantity"
                  className="inline-flex h-full w-10 items-center justify-center text-[#24141B] hover:bg-[#F7E6EC] rounded-r-md"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                className={`flex-1 min-h-11 inline-flex items-center justify-center gap-2 rounded-md px-6 py-2.5 text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8325B] ${
                  addedFeedback
                    ? 'bg-[#2E5D46] text-white'
                    : 'bg-[#B8325B] text-white hover:bg-[#982548]'
                }`}
              >
                {addedFeedback ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Added to Bag</span>
                  </>
                ) : (
                  <span className="tabular-nums">
                    Add to Bag · {formatCurrency(product.price * quantity)}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                aria-label={isWishlisted ? `Remove ${product.name} from saved` : `Save ${product.name}`}
                aria-pressed={isWishlisted}
                className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-[#E5CBD5] text-[#24141B] hover:border-[#B8325B] transition-colors"
              >
                <Heart
                  className={`h-4 w-4 ${isWishlisted ? 'fill-[#B8325B] text-[#B8325B]' : ''}`}
                />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
