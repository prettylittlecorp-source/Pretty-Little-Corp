import type {
  CartItem,
  CheckoutFormValues,
  CheckoutValidationErrors,
  JewelryCategory,
  JewelryProduct,
  MetalFinish,
  SortOption,
} from '../types/jewelry';

export const FREE_SHIPPING_THRESHOLD = 95;
export const STANDARD_SHIPPING_COST = 8;

export function formatCurrency(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

export function filterAndSortProducts(
  products: JewelryProduct[],
  options: {
    category: JewelryCategory;
    finish: 'All' | MetalFinish;
    searchQuery: string;
    sortBy: SortOption;
    wishlistIds?: string[];
    onlySaved?: boolean;
  }
): JewelryProduct[] {
  const normalizedQuery = options.searchQuery.trim().toLowerCase();

  const filtered = products.filter((product) => {
    if (options.onlySaved && options.wishlistIds && !options.wishlistIds.includes(product.id)) {
      return false;
    }

    if (options.category !== 'All' && product.category !== options.category) {
      return false;
    }

    if (options.finish !== 'All' && !product.finishes.includes(options.finish)) {
      return false;
    }

    if (normalizedQuery.length > 0) {
      const searchable = `${product.name} ${product.category} ${product.materialSummary} ${product.description}`.toLowerCase();
      if (!searchable.includes(normalizedQuery)) {
        return false;
      }
    }

    return true;
  });

  const sorted = [...filtered];
  if (options.sortBy === 'price-asc') {
    sorted.sort((a, b) => a.price - b.price);
  } else if (options.sortBy === 'price-desc') {
    sorted.sort((a, b) => b.price - a.price);
  } else {
    sorted.sort((a, b) => a.featuredRank - b.featuredRank);
  }

  return sorted;
}

export function getRuntimeBaseUrl(): string {
  const meta = import.meta as { env?: { BASE_URL?: string } };
  return meta.env?.BASE_URL ?? './';
}

export function resolveAssetUrl(
  assetPath: string,
  baseUrl: string = getRuntimeBaseUrl()
): string {
  const trimmed = assetPath.trim();
  if (
    !trimmed ||
    trimmed.startsWith('./') ||
    trimmed.startsWith('../') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:')
  ) {
    return trimmed;
  }

  const normalizedBase = baseUrl === './'
    ? './'
    : baseUrl.endsWith('/')
      ? baseUrl
      : `${baseUrl}/`;

  if (normalizedBase !== '/' && normalizedBase !== './' && trimmed.startsWith(normalizedBase)) {
    return trimmed;
  }

  const cleanPath = trimmed.startsWith('/') ? trimmed.slice(1) : trimmed;
  return `${normalizedBase}${cleanPath}`;
}

export function resolveProductMedia(
  product: Pick<JewelryProduct, 'image' | 'finishImages'>,
  finish: MetalFinish
): string | undefined {
  return product.finishImages?.[finish] ?? product.image;
}

export function buildCartItemKey(productId: string, finish: MetalFinish, size: string): string {
  return `${productId}__${finish}__${size}`;
}

export function upsertCartItem(
  items: CartItem[],
  product: JewelryProduct,
  finish: MetalFinish,
  size: string,
  quantityToAdd: number = 1
): CartItem[] {
  const safeQuantity = Math.max(1, Math.floor(quantityToAdd));
  const key = buildCartItemKey(product.id, finish, size);
  const existingIndex = items.findIndex((item) => item.key === key);

  if (existingIndex === -1) {
    return [
      ...items,
      {
        key,
        productId: product.id,
        name: product.name,
        category: product.category,
        price: product.price,
        finish,
        size,
        quantity: safeQuantity,
        image: resolveProductMedia(product, finish),
        illustrationType: product.illustrationType,
      },
    ];
  }

  return items.map((item, idx) =>
    idx === existingIndex
      ? { ...item, quantity: Math.min(20, item.quantity + safeQuantity) }
      : item
  );
}

export function updateCartItemQuantity(items: CartItem[], key: string, nextQuantity: number): CartItem[] {
  if (nextQuantity <= 0) {
    return items.filter((item) => item.key !== key);
  }
  const clamped = Math.min(20, Math.floor(nextQuantity));
  return items.map((item) => (item.key === key ? { ...item, quantity: clamped } : item));
}

export function calculateCartSummary(items: CartItem[]) {
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const qualifiesForFreeShipping = subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0;
  const shippingCost = subtotal === 0 ? 0 : qualifiesForFreeShipping ? 0 : STANDARD_SHIPPING_COST;
  const amountUntilFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const freeShippingProgress = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));
  const total = subtotal + shippingCost;

  return {
    itemCount,
    subtotal,
    shippingCost,
    total,
    qualifiesForFreeShipping,
    amountUntilFreeShipping,
    freeShippingProgress,
  };
}

export function validateCheckoutForm(values: CheckoutFormValues): CheckoutValidationErrors {
  const errors: CheckoutValidationErrors = {};

  if (values.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name.';
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  const phoneDigits = values.phone.replace(/\D/g, '');
  if (phoneDigits.length < 7) {
    errors.phone = 'Please enter a valid phone number.';
  }

  if (values.address.trim().length < 5) {
    errors.address = 'Please enter your street address.';
  }

  if (values.city.trim().length < 2) {
    errors.city = 'Please enter your city.';
  }

  if (values.postalCode.trim().length < 3) {
    errors.postalCode = 'Please enter a valid postal code.';
  }

  return errors;
}

export function generateOrderNumber(seedTimestamp: number = Date.now()): string {
  const code = 1000 + (seedTimestamp % 8999);
  return `PLC-${code}`;
}
