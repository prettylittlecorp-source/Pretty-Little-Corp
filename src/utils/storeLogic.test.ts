import test from 'node:test';
import assert from 'node:assert/strict';
import { JEWELRY_CATALOG } from '../data/catalog';
import {
  calculateCartSummary,
  filterAndSortProducts,
  FREE_SHIPPING_THRESHOLD,
  resolveAssetUrl,
  resolveProductMedia,
  STANDARD_SHIPPING_COST,
  updateCartItemQuantity,
  upsertCartItem,
  validateCheckoutForm,
} from './storeLogic';

test('filterAndSortProducts filters by category, finish, search query, and wishlist', () => {
  const rings = filterAndSortProducts(JEWELRY_CATALOG, {
    category: 'Rings',
    finish: 'All',
    searchQuery: '',
    sortBy: 'featured',
  });
  assert.equal(rings.length, 2);
  assert.ok(rings.every((item) => item.category === 'Rings'));

  const heartSearch = filterAndSortProducts(JEWELRY_CATALOG, {
    category: 'All',
    finish: 'All',
    searchQuery: 'heart',
    sortBy: 'featured',
  });
  assert.ok(heartSearch.some((item) => item.id === 'petite-blush-heart-signet'));

  const silverItems = filterAndSortProducts(JEWELRY_CATALOG, {
    category: 'All',
    finish: 'Sterling Silver',
    searchQuery: '',
    sortBy: 'price-asc',
  });
  assert.ok(silverItems.length > 0);
  for (let i = 1; i < silverItems.length; i++) {
    assert.ok(silverItems[i].price >= silverItems[i - 1].price);
  }

  const savedOnly = filterAndSortProducts(JEWELRY_CATALOG, {
    category: 'All',
    finish: 'All',
    searchQuery: '',
    sortBy: 'featured',
    wishlistIds: ['flora-mother-of-pearl-hoops'],
    onlySaved: true,
  });
  assert.equal(savedOnly.length, 1);
  assert.equal(savedOnly[0].id, 'flora-mother-of-pearl-hoops');
});

test('upsertCartItem, updateCartItemQuantity, and calculateCartSummary compute totals and free shipping accurately', () => {
  const hoops = JEWELRY_CATALOG.find((p) => p.id === 'flora-mother-of-pearl-hoops')!;
  const pendant = JEWELRY_CATALOG.find((p) => p.id === 'coquette-bow-pearl-pendant')!;

  let bag = upsertCartItem([], hoops, '18k Gold Vermeil', '12mm Huggie', 1);
  assert.equal(bag.length, 1);

  const summaryBelow = calculateCartSummary(bag);
  assert.equal(summaryBelow.itemCount, 1);
  assert.equal(summaryBelow.subtotal, 68);
  assert.equal(summaryBelow.shippingCost, STANDARD_SHIPPING_COST);
  assert.equal(summaryBelow.qualifiesForFreeShipping, false);
  assert.equal(summaryBelow.amountUntilFreeShipping, FREE_SHIPPING_THRESHOLD - 68);

  bag = upsertCartItem(bag, pendant, '18k Gold Vermeil', '16 in', 1);
  const summaryAbove = calculateCartSummary(bag);
  assert.equal(summaryAbove.itemCount, 2);
  assert.equal(summaryAbove.subtotal, 146);
  assert.equal(summaryAbove.shippingCost, 0);
  assert.equal(summaryAbove.qualifiesForFreeShipping, true);
  assert.equal(summaryAbove.total, 146);

  // Adding same variant increments quantity instead of duplicating line
  bag = upsertCartItem(bag, hoops, '18k Gold Vermeil', '12mm Huggie', 1);
  assert.equal(bag.length, 2);
  assert.equal(bag[0].quantity, 2);

  // Removing item when quantity hits 0
  bag = updateCartItemQuantity(bag, bag[0].key, 0);
  assert.equal(bag.length, 1);
});

test('validateCheckoutForm rejects empty/invalid fields and accepts complete shipping info', () => {
  const invalidErrors = validateCheckoutForm({
    fullName: '',
    email: 'not-an-email',
    phone: '12',
    address: '',
    city: '',
    postalCode: '',
    paymentMethod: 'card',
    giftNote: '',
  });
  assert.ok(invalidErrors.fullName);
  assert.ok(invalidErrors.email);
  assert.ok(invalidErrors.phone);
  assert.ok(invalidErrors.address);
  assert.ok(invalidErrors.city);
  assert.ok(invalidErrors.postalCode);

  const validErrors = validateCheckoutForm({
    fullName: 'Claire Moreau',
    email: 'claire@example.com',
    phone: '415-555-0192',
    address: '240 Rue Saint-Honoré',
    city: 'San Francisco',
    postalCode: '94108',
    paymentMethod: 'cod',
    giftNote: 'Happy Birthday!',
  });
  assert.deepEqual(validErrors, {});
});

test('every offered finish on every catalog item maps to a dedicated studio photograph', () => {
  for (const product of JEWELRY_CATALOG) {
    for (const finish of product.finishes) {
      const resolved = resolveProductMedia(product, finish);
      assert.ok(resolved, `Missing image for ${product.id} in ${finish}`);
      assert.equal(resolved, product.finishImages?.[finish]);
    }
  }

  const pendant = JEWELRY_CATALOG.find((p) => p.id === 'coquette-bow-pearl-pendant')!;
  const bag = upsertCartItem([], pendant, 'Sterling Silver', '16 in', 1);
  assert.equal(bag[0].image, resolveProductMedia(pendant, 'Sterling Silver'));
});

test('resolveAssetUrl handles root, relative, and GitHub Pages subpath bases cleanly', () => {
  assert.equal(
    resolveAssetUrl('/src/assets/images/hero.jpg', './'),
    './src/assets/images/hero.jpg'
  );
  assert.equal(
    resolveAssetUrl('/assets/aistudio/image_c84f1670.png', '/Pretty-Little-Corp/'),
    '/Pretty-Little-Corp/assets/aistudio/image_c84f1670.png'
  );
  assert.equal(
    resolveAssetUrl('/assets/aistudio/image_c84f1670.png', '/Pretty-Little-Corp'),
    '/Pretty-Little-Corp/assets/aistudio/image_c84f1670.png'
  );
  assert.equal(
    resolveAssetUrl('/Pretty-Little-Corp/assets/aistudio/image_c84f1670.png', '/Pretty-Little-Corp/'),
    '/Pretty-Little-Corp/assets/aistudio/image_c84f1670.png'
  );
  assert.equal(
    resolveAssetUrl('/src/assets/images/hero.jpg', '/'),
    '/src/assets/images/hero.jpg'
  );
  assert.equal(
    resolveAssetUrl('https://cdn.example.com/ring.jpg', '/Pretty-Little-Corp/'),
    'https://cdn.example.com/ring.jpg'
  );
});
