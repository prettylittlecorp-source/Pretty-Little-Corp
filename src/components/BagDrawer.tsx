import { ArrowLeft, CheckCircle2, Minus, Plus, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { JEWELRY_CATALOG } from '../data/catalog';
import type {
  CartItem,
  CheckoutFormValues,
  CheckoutValidationErrors,
  OrderReceipt,
} from '../types/jewelry';
import {
  calculateCartSummary,
  formatCurrency,
  FREE_SHIPPING_THRESHOLD,
  generateOrderNumber,
  resolveProductMedia,
  validateCheckoutForm,
} from '../utils/storeLogic';
import { BrandLogo } from './BrandLogo';
import { ProductMedia } from './ProductMedia';

interface BagDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  lastOrder: OrderReceipt | null;
  onClose: () => void;
  onUpdateQuantity: (key: string, nextQuantity: number) => void;
  onRemoveItem: (key: string) => void;
  onCompleteOrder: (receipt: OrderReceipt) => void;
  onStartNewShopping: () => void;
}

const INITIAL_CHECKOUT_FORM: CheckoutFormValues = {
  fullName: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  postalCode: '',
  paymentMethod: 'card',
  giftNote: '',
};

export function BagDrawer({
  isOpen,
  items,
  lastOrder,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onCompleteOrder,
  onStartNewShopping,
}: BagDrawerProps) {
  const [step, setStep] = useState<'bag' | 'checkout' | 'confirmed'>('bag');
  const [form, setForm] = useState<CheckoutFormValues>(INITIAL_CHECKOUT_FORM);
  const [errors, setErrors] = useState<CheckoutValidationErrors>({});

  const summary = calculateCartSummary(items);

  useEffect(() => {
    if (!isOpen) return;
    if (items.length > 0 && step === 'confirmed') {
      setStep('bag');
    }
  }, [isOpen, items.length, step]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleFieldChange = (field: keyof CheckoutFormValues, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (field in errors) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateCheckoutForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const receipt: OrderReceipt = {
      orderNumber: generateOrderNumber(),
      createdAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      customerName: form.fullName.trim(),
      email: form.email.trim(),
      shippingSummary: `${form.address.trim()}, ${form.city.trim()} ${form.postalCode.trim()}`,
      paymentMethod: form.paymentMethod,
      giftNote: form.giftNote.trim() || undefined,
      items: [...items],
      subtotal: summary.subtotal,
      shippingCost: summary.shippingCost,
      total: summary.total,
    };

    onCompleteOrder(receipt);
    setForm(INITIAL_CHECKOUT_FORM);
    setErrors({});
    setStep('confirmed');
  };

  const activeReceipt = step === 'confirmed' ? lastOrder : null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#24141B]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex h-full w-full max-w-md flex-col bg-[#FDF6F8] border-l border-[#EED7E0] shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-[#EED7E0] bg-white px-6 py-4">
          <div className="flex items-center gap-2">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('bag')}
                aria-label="Back to shopping bag"
                className="inline-flex h-9 w-9 items-center justify-center rounded-md text-[#24141B] hover:bg-[#FCEEF3] transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}
            <h2 className="font-serif text-xl font-medium text-[#24141B]">
              {step === 'bag' && `Your Bag (${summary.itemCount})`}
              {step === 'checkout' && 'Checkout Details'}
              {step === 'confirmed' && 'Order Confirmed'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping bag"
            className="inline-flex h-10 w-10 items-center justify-center rounded-md text-[#24141B] hover:bg-[#FCEEF3] transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Step 1: Bag Items */}
        {step === 'bag' && (
          <>
            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
                <BrandLogo
                  variant="full"
                  alt="Pretty Little Corp. keepsake crest"
                  className="h-24 w-28 rounded-2xl border border-[#EED7E0] bg-[#FCEEF3] p-1 shadow-xs"
                />
                <h3 className="mt-4 font-serif text-xl font-medium text-[#24141B]">
                  Your bag is currently empty
                </h3>
                <p className="mt-2 text-sm text-[#6D505B]">
                  Explore our 18k gold vermeil necklaces, pearl hoops, and blush signets to start your keepsake box.
                </p>
                {lastOrder && (
                  <button
                    type="button"
                    onClick={() => setStep('confirmed')}
                    className="mt-4 text-xs font-medium text-[#B8325B] underline underline-offset-4 hover:text-[#982548]"
                  >
                    View recent order #{lastOrder.orderNumber}
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-6 inline-flex h-11 items-center rounded-md bg-[#B8325B] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#982548] transition-colors"
                >
                  Browse Jewelry
                </button>
              </div>
            ) : (
              <>
                {/* Free shipping progress */}
                <div className="border-b border-[#EED7E0] bg-white px-6 py-3">
                  <p className="text-xs text-[#5F4550]">
                    {summary.qualifiesForFreeShipping ? (
                      <span className="font-medium text-[#2E5D46]">
                        You unlocked complimentary gift wrapping &amp; free shipping.
                      </span>
                    ) : (
                      <span>
                        Add{' '}
                        <strong className="font-semibold text-[#24141B] tabular-nums">
                          {formatCurrency(summary.amountUntilFreeShipping)}
                        </strong>{' '}
                        more for free shipping (orders over ${FREE_SHIPPING_THRESHOLD}).
                      </span>
                    )}
                  </p>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#F6E2E9]">
                    <div
                      className="h-full bg-[#B8325B] transition-all duration-300"
                      style={{ width: `${summary.freeShippingProgress}%` }}
                    />
                  </div>
                </div>

                {/* Item list */}
                <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-[#EED7E0]">
                  {items.map((item) => {
                    const catalogProduct = JEWELRY_CATALOG.find((p) => p.id === item.productId);
                    const resolvedImage = catalogProduct
                      ? resolveProductMedia(catalogProduct, item.finish)
                      : item.image;
                    return (
                    <div key={item.key} className="flex gap-4 py-4 first:pt-1">
                      <div className="h-20 w-24 shrink-0 overflow-hidden rounded-md border border-[#EED7E0]">
                        <ProductMedia
                          name={`${item.name} in ${item.finish}`}
                          image={resolvedImage ?? item.image}
                          className="h-full w-full"
                        />
                      </div>

                      <div className="flex flex-1 flex-col justify-between min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h3 className="font-serif text-base font-medium text-[#1C1618] truncate">
                              {item.name}
                            </h3>
                            <p className="mt-0.5 text-xs text-[#6E5D63] truncate">
                              {item.finish} · {item.size}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.key)}
                            aria-label={`Remove ${item.name} from bag`}
                            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded text-[#6E5D63] hover:bg-[#EFE8E5] hover:text-[#1C1618] transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex h-8 items-center rounded border border-[#DDD2CC] bg-white">
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(item.key, item.quantity - 1)}
                              aria-label={`Decrease quantity of ${item.name}`}
                              className="inline-flex h-full w-8 items-center justify-center text-[#1C1618] hover:bg-[#F3ECEA]"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="w-7 text-center text-xs font-medium tabular-nums text-[#1C1618]">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(item.key, item.quantity + 1)}
                              aria-label={`Increase quantity of ${item.name}`}
                              className="inline-flex h-full w-8 items-center justify-center text-[#1C1618] hover:bg-[#F3ECEA]"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>

                          <span className="text-sm font-semibold text-[#1C1618] tabular-nums">
                            {formatCurrency(item.price * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                    );
                  })}
                </div>

                {/* Bag Footer */}
                <div className="border-t border-[#EED7E0] bg-white px-6 py-5 space-y-4">
                  <div className="space-y-1.5 text-sm">
                    <div className="flex justify-between text-[#5F4550]">
                      <span>Subtotal</span>
                      <span className="tabular-nums font-medium text-[#24141B]">
                        {formatCurrency(summary.subtotal)}
                      </span>
                    </div>
                    <div className="flex justify-between text-[#5F4550]">
                      <span>Shipping</span>
                      <span className="tabular-nums font-medium text-[#24141B]">
                        {summary.shippingCost === 0 ? 'Free' : formatCurrency(summary.shippingCost)}
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-[#F4E4EA] pt-2 text-base font-semibold text-[#24141B]">
                      <span>Estimated Total</span>
                      <span className="tabular-nums">{formatCurrency(summary.total)}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setStep('checkout')}
                    className="w-full min-h-11 rounded-md bg-[#B8325B] px-6 py-3 text-sm font-medium text-white hover:bg-[#982548] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8325B]"
                  >
                    Proceed to Checkout
                  </button>
                </div>
              </>
            )}
          </>
        )}

        {/* Step 2: Checkout Form */}
        {step === 'checkout' && (
          <form onSubmit={handlePlaceOrder} noValidate className="flex flex-1 flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              <div>
                <label htmlFor="checkout-name" className="block text-xs font-medium text-[#1C1618]">
                  Full Name
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  value={form.fullName}
                  onChange={(e) => handleFieldChange('fullName', e.target.value)}
                  placeholder="Claire Moreau"
                  className="mt-1 w-full h-10 rounded-md border border-[#DDD2CC] bg-white px-3 text-sm text-[#1C1618] focus:border-[#A8334E] focus:outline-none"
                />
                {errors.fullName && (
                  <p className="mt-1 text-xs text-[#B3261E]" role="alert">
                    {errors.fullName}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="checkout-email" className="block text-xs font-medium text-[#1C1618]">
                    Email
                  </label>
                  <input
                    id="checkout-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => handleFieldChange('email', e.target.value)}
                    placeholder="claire@example.com"
                    className="mt-1 w-full h-10 rounded-md border border-[#DDD2CC] bg-white px-3 text-sm text-[#1C1618] focus:border-[#A8334E] focus:outline-none"
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs text-[#B3261E]" role="alert">
                      {errors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="checkout-phone" className="block text-xs font-medium text-[#1C1618]">
                    Phone
                  </label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    value={form.phone}
                    onChange={(e) => handleFieldChange('phone', e.target.value)}
                    placeholder="(415) 555-0192"
                    className="mt-1 w-full h-10 rounded-md border border-[#DDD2CC] bg-white px-3 text-sm text-[#1C1618] focus:border-[#A8334E] focus:outline-none"
                  />
                  {errors.phone && (
                    <p className="mt-1 text-xs text-[#B3261E]" role="alert">
                      {errors.phone}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="checkout-address" className="block text-xs font-medium text-[#1C1618]">
                  Street Address
                </label>
                <input
                  id="checkout-address"
                  type="text"
                  value={form.address}
                  onChange={(e) => handleFieldChange('address', e.target.value)}
                  placeholder="240 Maiden Lane, Apt 4B"
                  className="mt-1 w-full h-10 rounded-md border border-[#DDD2CC] bg-white px-3 text-sm text-[#1C1618] focus:border-[#A8334E] focus:outline-none"
                />
                {errors.address && (
                  <p className="mt-1 text-xs text-[#B3261E]" role="alert">
                    {errors.address}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="checkout-city" className="block text-xs font-medium text-[#1C1618]">
                    City
                  </label>
                  <input
                    id="checkout-city"
                    type="text"
                    value={form.city}
                    onChange={(e) => handleFieldChange('city', e.target.value)}
                    placeholder="San Francisco"
                    className="mt-1 w-full h-10 rounded-md border border-[#DDD2CC] bg-white px-3 text-sm text-[#1C1618] focus:border-[#A8334E] focus:outline-none"
                  />
                  {errors.city && (
                    <p className="mt-1 text-xs text-[#B3261E]" role="alert">
                      {errors.city}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="checkout-postal" className="block text-xs font-medium text-[#1C1618]">
                    Postal Code
                  </label>
                  <input
                    id="checkout-postal"
                    type="text"
                    value={form.postalCode}
                    onChange={(e) => handleFieldChange('postalCode', e.target.value)}
                    placeholder="94108"
                    className="mt-1 w-full h-10 rounded-md border border-[#DDD2CC] bg-white px-3 text-sm text-[#1C1618] focus:border-[#A8334E] focus:outline-none"
                  />
                  {errors.postalCode && (
                    <p className="mt-1 text-xs text-[#B3261E]" role="alert">
                      {errors.postalCode}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <p className="block text-xs font-medium text-[#1C1618]">Payment Preference</p>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleFieldChange('paymentMethod', 'card')}
                    aria-pressed={form.paymentMethod === 'card'}
                    className={`min-h-10 rounded-md border px-3 py-2 text-xs font-medium transition-colors ${
                      form.paymentMethod === 'card'
                        ? 'border-[#1C1618] bg-[#1C1618] text-white'
                        : 'border-[#DDD2CC] bg-white text-[#1C1618] hover:border-[#1C1618]'
                    }`}
                  >
                    Pay by Card
                  </button>
                  <button
                    type="button"
                    onClick={() => handleFieldChange('paymentMethod', 'cod')}
                    aria-pressed={form.paymentMethod === 'cod'}
                    className={`min-h-10 rounded-md border px-3 py-2 text-xs font-medium transition-colors ${
                      form.paymentMethod === 'cod'
                        ? 'border-[#1C1618] bg-[#1C1618] text-white'
                        : 'border-[#DDD2CC] bg-white text-[#1C1618] hover:border-[#1C1618]'
                    }`}
                  >
                    Cash on Delivery
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="checkout-gift-note" className="block text-xs font-medium text-[#1C1618]">
                  Complimentary Gift Note (Optional)
                </label>
                <textarea
                  id="checkout-gift-note"
                  rows={2}
                  value={form.giftNote}
                  onChange={(e) => handleFieldChange('giftNote', e.target.value)}
                  placeholder="Write a personal note for our silk-ribbon gift card..."
                  className="mt-1 w-full rounded-md border border-[#DDD2CC] bg-white p-3 text-sm text-[#1C1618] focus:border-[#A8334E] focus:outline-none"
                />
              </div>
            </div>

            <div className="border-t border-[#EED7E0] bg-white px-6 py-5 space-y-3">
              <div className="flex justify-between text-sm font-semibold text-[#24141B]">
                <span>Order Total ({summary.itemCount} items)</span>
                <span className="tabular-nums">{formatCurrency(summary.total)}</span>
              </div>
              <p className="text-xs text-[#6D505B]">
                {form.paymentMethod === 'cod'
                  ? `Cash on Delivery selected — pay ${formatCurrency(summary.total)} upon courier arrival.`
                  : 'Complimentary blush linen gift box and insured courier delivery included.'}
              </p>
              <button
                type="submit"
                className="w-full min-h-11 rounded-md bg-[#B8325B] px-6 py-3 text-sm font-medium text-white hover:bg-[#982548] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8325B]"
              >
                Place Order · {formatCurrency(summary.total)}
              </button>
            </div>
          </form>
        )}

        {/* Step 3: Order Confirmed */}
        {step === 'confirmed' && activeReceipt && (
          <div className="flex flex-1 flex-col justify-between overflow-y-auto px-6 py-6">
            <div className="space-y-5">
              <div className="rounded-xl border border-[#D4E2D8] bg-white p-5">
                <div className="mb-4 flex justify-center border-b border-[#F4E4EA] pb-4">
                  <BrandLogo
                    variant="full"
                    alt="Pretty Little Corp. official seal"
                    className="h-20 w-24 rounded-xl border border-[#EED7E0] bg-[#FCEEF3] p-1"
                  />
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-[#2E5D46] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-medium text-[#2E5D46]">
                      Order #{activeReceipt.orderNumber} Confirmed
                    </p>
                    <h3 className="mt-1 font-serif text-xl font-medium text-[#24141B]">
                      Preparing Keepsake Box
                    </h3>
                    <p className="mt-1 text-xs text-[#5F4550]">
                      Thank you, {activeReceipt.customerName}. Your confirmation receipt has been prepared for{' '}
                      {activeReceipt.email}.
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-[#EED7E0] bg-white p-5 space-y-3 text-xs">
                <div className="flex justify-between text-[#5F4550]">
                  <span>Ship to</span>
                  <span className="text-right font-medium text-[#24141B] max-w-[60%]">
                    {activeReceipt.shippingSummary}
                  </span>
                </div>
                <div className="flex justify-between text-[#5F4550]">
                  <span>Payment</span>
                  <span className="font-medium text-[#24141B]">
                    {activeReceipt.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Card'}
                  </span>
                </div>
                {activeReceipt.giftNote && (
                  <div className="flex justify-between text-[#5F4550]">
                    <span>Gift Note</span>
                    <span className="text-right italic text-[#24141B] max-w-[60%]">
                      &ldquo;{activeReceipt.giftNote}&rdquo;
                    </span>
                  </div>
                )}

                <div className="border-t border-[#F4E4EA] pt-3 space-y-2">
                  {activeReceipt.items.map((item) => (
                    <div key={item.key} className="flex justify-between text-[#24141B]">
                      <span>
                        {item.quantity}x {item.name} ({item.finish})
                      </span>
                      <span className="tabular-nums font-medium">
                        {formatCurrency(item.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-[#F4E4EA] pt-3 flex justify-between text-sm font-semibold text-[#24141B]">
                  <span>Total Paid / Due</span>
                  <span className="tabular-nums">{formatCurrency(activeReceipt.total)}</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setStep('bag');
                onStartNewShopping();
              }}
              className="mt-6 w-full min-h-11 rounded-md bg-[#B8325B] px-6 py-3 text-sm font-medium text-white hover:bg-[#982548] transition-colors"
            >
              Continue Shopping
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
