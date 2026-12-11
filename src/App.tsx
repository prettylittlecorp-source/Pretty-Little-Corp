import { Gem, Gift, Heart, RotateCcw, Search, ShieldCheck, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { BagDrawer } from './components/BagDrawer';
import { BrandLogo } from './components/BrandLogo';
import { Header } from './components/Header';
import { ProductCard } from './components/ProductCard';
import { ProductDetailModal } from './components/ProductDetailModal';
import { StorySection } from './components/StorySection';
import { HERO_CAMPAIGN_IMAGE, JEWELRY_CATALOG } from './data/catalog';
import type {
  CartItem,
  JewelryCategory,
  JewelryProduct,
  MetalFinish,
  OrderReceipt,
  SortOption,
} from './types/jewelry';
import {
  calculateCartSummary,
  filterAndSortProducts,
  resolveAssetUrl,
  updateCartItemQuantity,
  upsertCartItem,
} from './utils/storeLogic';

const BAG_STORAGE_KEY = 'plc_bag_v1';
const WISHLIST_STORAGE_KEY = 'plc_wishlist_v1';
const LAST_ORDER_STORAGE_KEY = 'plc_last_order_v1';

const CATEGORIES: JewelryCategory[] = [
  'All',
  'Necklaces',
  'Rings',
  'Earrings',
  'Bracelets',
  'Gift Sets',
];

const METAL_FILTERS: Array<'All' | MetalFinish> = [
  'All',
  '18k Gold Vermeil',
  'Sterling Silver',
  'Rose Gold',
];

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [promoDismissed, setPromoDismissed] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<JewelryCategory>('All');
  const [selectedFinish, setSelectedFinish] = useState<'All' | MetalFinish>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [onlySaved, setOnlySaved] = useState(false);

  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    readStorage<string[]>(WISHLIST_STORAGE_KEY, [])
  );
  const [bagItems, setBagItems] = useState<CartItem[]>(() =>
    readStorage<CartItem[]>(BAG_STORAGE_KEY, [])
  );
  const [lastOrder, setLastOrder] = useState<OrderReceipt | null>(() =>
    readStorage<OrderReceipt | null>(LAST_ORDER_STORAGE_KEY, null)
  );

  const [activeProduct, setActiveProduct] = useState<JewelryProduct | null>(null);
  const [activeModalFinish, setActiveModalFinish] = useState<MetalFinish | undefined>(undefined);
  const [bagOpen, setBagOpen] = useState(false);
  const [heroImgError, setHeroImgError] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(bagItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [bagItems]);

  useEffect(() => {
    try {
      window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [wishlistIds]);

  useEffect(() => {
    try {
      if (lastOrder) {
        window.localStorage.setItem(LAST_ORDER_STORAGE_KEY, JSON.stringify(lastOrder));
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [lastOrder]);

  const bagSummary = useMemo(() => calculateCartSummary(bagItems), [bagItems]);

  const visibleProducts = useMemo(
    () =>
      filterAndSortProducts(JEWELRY_CATALOG, {
        category: selectedCategory,
        finish: selectedFinish,
        searchQuery,
        sortBy,
        wishlistIds,
        onlySaved,
      }),
    [selectedCategory, selectedFinish, searchQuery, sortBy, wishlistIds, onlySaved]
  );

  const hasActiveFilters =
    selectedCategory !== 'All' ||
    selectedFinish !== 'All' ||
    searchQuery.trim().length > 0 ||
    onlySaved;

  const handleToggleWishlist = (productId: string) => {
    setWishlistIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const handleQuickAdd = (product: JewelryProduct, finish: MetalFinish) => {
    setBagItems((prev) => upsertCartItem(prev, product, finish, product.sizes[0], 1));
  };

  const handleAddFromModal = (
    product: JewelryProduct,
    finish: MetalFinish,
    size: string,
    quantity: number
  ) => {
    setBagItems((prev) => upsertCartItem(prev, product, finish, size, quantity));
  };

  const handleUpdateQuantity = (key: string, nextQty: number) => {
    setBagItems((prev) => updateCartItemQuantity(prev, key, nextQty));
  };

  const handleRemoveBagItem = (key: string) => {
    setBagItems((prev) => updateCartItemQuantity(prev, key, 0));
  };

  const handleCompleteOrder = (receipt: OrderReceipt) => {
    setLastOrder(receipt);
    setBagItems([]);
  };

  const handleResetFilters = () => {
    setSelectedCategory('All');
    setSelectedFinish('All');
    setSearchQuery('');
    setSortBy('featured');
    setOnlySaved(false);
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#FDF6F8] text-[#24141B]">
      {/* Slim Dismissible Blush Promo Strip (non-sticky, <= 36px) */}
      {!promoDismissed && (
        <div className="relative flex h-9 items-center justify-center border-b border-[#EAC8D5] bg-[#F7DCE6] px-10 text-xs font-medium text-[#5B1830]">
          <p className="truncate">
            Complimentary blush silk-ribbon wrapping &amp; free shipping on orders over $95
          </p>
          <button
            type="button"
            onClick={() => setPromoDismissed(true)}
            aria-label="Dismiss announcement"
            className="absolute right-3 inline-flex h-7 w-7 items-center justify-center rounded text-[#6E2640] hover:bg-[#EFCAD8] transition-colors"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <Header
        bagCount={bagSummary.itemCount}
        onOpenBag={() => setBagOpen(true)}
        onSelectCategory={(cat) => {
          setSelectedCategory(cat);
          setOnlySaved(false);
        }}
      />

      <main className="flex-1">
        {/* Hero Split Section */}
        <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-8 pb-10 sm:pt-12 sm:pb-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center py-2 lg:py-6">
              <p className="text-xs font-semibold tracking-wide text-[#B8325B]">
                Parisian Demi-Fine Boutique · Atelier Edit
              </p>
              <h1 className="mt-3 font-serif text-[clamp(2.25rem,4vw,3.5rem)] font-medium leading-[1.08] tracking-tight text-[#24141B] [text-wrap:balance]">
                Delicate pieces for everyday magic.
              </h1>
              <p className="mt-4 max-w-lg text-base leading-relaxed text-[#5F4550]">
                Cute, fashionable 18k gold vermeil jewelry crafted with luminous freshwater pearls, blush sapphires, and sculpted ribbons—made to stack, gift, and cherish every day.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href="#collection"
                  className="inline-flex h-11 items-center justify-center rounded-md bg-[#B8325B] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#982548] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8325B]"
                >
                  Shop the Collection
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('Gift Sets');
                    setOnlySaved(false);
                    document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="inline-flex h-11 items-center justify-center rounded-md border border-[#E5CBD5] bg-white px-5 py-2.5 text-sm font-medium text-[#24141B] hover:border-[#B8325B] hover:text-[#B8325B] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8325B]"
                >
                  Explore Keepsake Sets
                </button>
              </div>

              <p className="mt-5 text-xs text-[#6D505B]">
                Hand-finished in small batches · Blush velvet keepsake box with every order
              </p>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-full rounded-2xl bg-[#F8E5EC] p-3 border border-[#EBD2DC]">
                <div className="h-full min-h-[280px] sm:min-h-[360px] w-full overflow-hidden rounded-xl bg-[#F4DCE5]">
                  {!heroImgError ? (
                    <img
                      src={resolveAssetUrl(HERO_CAMPAIGN_IMAGE)}
                      alt="Pretty Little Corp. signature 18k gold bow pearl necklace, mother-of-pearl hoops, and blush heart ring on travertine"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgError(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center p-8 text-center">
                      <p className="font-serif text-xl text-[#5F4550]">Pretty Little Corp. Studio</p>
                    </div>
                  )}
                </div>

                {/* Official House Seal Stamp */}
                <div className="pointer-events-none absolute bottom-6 right-6 flex h-16 w-16 items-center justify-center rounded-full border border-[#E5C5D2] bg-[#FDF6F8]/95 shadow-md backdrop-blur-xs">
                  <BrandLogo
                    variant="crest"
                    alt="Pretty Little Corp. official atelier crest"
                    className="h-12 w-12 rounded-full"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 4-column craft guarantee strip below hero split */}
          <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 border border-[#EED7E0] divide-y lg:divide-y-0 lg:divide-x divide-[#EED7E0] bg-white rounded-xl">
            <div className="px-5 py-4">
              <div className="flex items-center gap-2">
                <Gem className="h-4 w-4 text-[#B8325B] shrink-0" aria-hidden="true" />
                <p className="text-xs font-semibold text-[#24141B]">18k Gold Vermeil</p>
              </div>
              <p className="mt-1 text-xs text-[#6D505B]">2.5-micron finish over recycled silver</p>
            </div>
            <div className="px-5 py-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#B8325B] shrink-0" aria-hidden="true" />
                <p className="text-xs font-semibold text-[#24141B]">Hypoallergenic</p>
              </div>
              <p className="mt-1 text-xs text-[#6D505B]">100% nickel-free &amp; safe for daily wear</p>
            </div>
            <div className="px-5 py-4">
              <div className="flex items-center gap-2">
                <Gift className="h-4 w-4 text-[#B8325B] shrink-0" aria-hidden="true" />
                <p className="text-xs font-semibold text-[#24141B]">Blush Gift Box</p>
              </div>
              <p className="mt-1 text-xs text-[#6D505B]">Velvet pouch &amp; silk ribbon included</p>
            </div>
            <div className="px-5 py-4">
              <div className="flex items-center gap-2">
                <RotateCcw className="h-4 w-4 text-[#B8325B] shrink-0" aria-hidden="true" />
                <p className="text-xs font-semibold text-[#24141B]">30-Day Returns</p>
              </div>
              <p className="mt-1 text-xs text-[#6D505B]">Complimentary exchanges &amp; sizing help</p>
            </div>
          </div>
        </section>

        {/* Featured Collection & Filterable Catalog */}
        <section id="collection" className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pb-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#EED7E0] pb-6">
            <div>
              <h2 className="font-serif text-3xl font-medium text-[#24141B]">
                Featured Collection
              </h2>
              <p className="mt-1 text-sm text-[#6D505B]">
                Curated ribbons, pearls, and blush stones crafted in small batches.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 sm:flex-initial">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C6A77]"
                  aria-hidden="true"
                />
                <label htmlFor="catalog-search" className="sr-only">
                  Search jewelry
                </label>
                <input
                  id="catalog-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search pearl, heart, bow..."
                  className="h-10 w-full sm:w-56 rounded-md border border-[#E5CBD5] bg-white pl-9 pr-3 text-sm text-[#24141B] placeholder:text-[#967883] focus:border-[#B8325B] focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={() => setOnlySaved((prev) => !prev)}
                aria-pressed={onlySaved}
                className={`inline-flex h-10 items-center gap-1.5 rounded-md border px-3.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8325B] ${
                  onlySaved
                    ? 'border-[#B8325B] bg-[#FCEEF3] text-[#8F2145]'
                    : 'border-[#E5CBD5] bg-white text-[#24141B] hover:border-[#B8325B]'
                }`}
              >
                <Heart
                  className={`h-3.5 w-3.5 ${onlySaved ? 'fill-[#B8325B] text-[#B8325B]' : 'text-[#B8325B]'}`}
                  aria-hidden="true"
                />
                <span className="tabular-nums">Saved ({wishlistIds.length})</span>
              </button>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="mt-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by category">
              {CATEGORIES.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    aria-pressed={active}
                    className={`min-h-10 rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8325B] ${
                      active
                        ? 'bg-[#B8325B] text-white'
                        : 'bg-[#F8E8EE] text-[#5F4550] hover:bg-[#F2D5E0] hover:text-[#24141B]'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs text-[#6D505B] tabular-nums">
                Showing {visibleProducts.length} of {JEWELRY_CATALOG.length} pieces
              </span>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="text-xs font-medium text-[#B8325B] underline underline-offset-4 hover:text-[#982548] whitespace-nowrap"
                >
                  Clear filters
                </button>
              )}

              <div className="flex items-center gap-2">
                <label htmlFor="finish-filter" className="text-xs text-[#6D505B] whitespace-nowrap">
                  Metal
                </label>
                <select
                  id="finish-filter"
                  value={selectedFinish}
                  onChange={(e) => setSelectedFinish(e.target.value as 'All' | MetalFinish)}
                  className="h-10 rounded-md border border-[#E5CBD5] bg-white px-3 text-xs font-medium text-[#24141B] focus:border-[#B8325B] focus:outline-none"
                >
                  {METAL_FILTERS.map((finish) => (
                    <option key={finish} value={finish}>
                      {finish === 'All' ? 'All Finishes' : finish}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <label htmlFor="sort-select" className="text-xs text-[#6D505B] whitespace-nowrap">
                  Sort
                </label>
                <select
                  id="sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="h-10 rounded-md border border-[#E5CBD5] bg-white px-3 text-xs font-medium text-[#24141B] focus:border-[#B8325B] focus:outline-none"
                >
                  <option value="featured">Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>
            </div>
          </div>

          {/* Product Grid */}
          {visibleProducts.length === 0 ? (
            <div className="mt-10 rounded-xl border border-[#EED7E0] bg-white px-6 py-14 text-center">
              <BrandLogo
                variant="crest"
                decorative
                className="mx-auto mb-3 h-14 w-14 rounded-full border border-[#EED7E0] bg-[#FCEEF3]"
              />
              <h3 className="font-serif text-xl font-medium text-[#24141B]">
                No matching pieces found
              </h3>
              <p className="mt-2 text-sm text-[#6D505B]">
                {onlySaved
                  ? 'You have not saved any jewelry to your wishlist yet.'
                  : 'Try clearing your search or choosing another category.'}
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-5 inline-flex h-10 items-center rounded-md bg-[#B8325B] px-5 py-2 text-xs font-medium text-white hover:bg-[#982548] transition-colors"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div
              data-testid="product-grid"
              className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8"
            >
              {visibleProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  preferredFinish={selectedFinish}
                  isWishlisted={wishlistIds.includes(product.id)}
                  onToggleWishlist={handleToggleWishlist}
                  onQuickAdd={handleQuickAdd}
                  onOpenDetail={(item, finish) => {
                    setActiveProduct(item);
                    setActiveModalFinish(finish);
                  }}
                />
              ))}
            </div>
          )}
        </section>

        <StorySection />
      </main>

      <ProductDetailModal
        product={activeProduct}
        initialFinish={activeModalFinish}
        isWishlisted={activeProduct ? wishlistIds.includes(activeProduct.id) : false}
        onClose={() => {
          setActiveProduct(null);
          setActiveModalFinish(undefined);
        }}
        onToggleWishlist={handleToggleWishlist}
        onAddToBag={handleAddFromModal}
      />

      <BagDrawer
        isOpen={bagOpen}
        items={bagItems}
        lastOrder={lastOrder}
        onClose={() => setBagOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveBagItem}
        onCompleteOrder={handleCompleteOrder}
        onStartNewShopping={() => setBagOpen(false)}
      />
    </div>
  );
}
