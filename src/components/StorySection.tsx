import { useState } from 'react';
import { STORY_ATELIER_IMAGE } from '../data/catalog';
import { resolveAssetUrl } from '../utils/storeLogic';
import { BrandLogo } from './BrandLogo';

export function StorySection() {
  const [atelierImgError, setAtelierImgError] = useState(false);

  return (
    <>
      <section
        id="our-story"
        className="border-t border-[#EED7E0] bg-[#F9EAF0] py-16 sm:py-20"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6">
              <div className="rounded-2xl bg-white p-3 border border-[#E9CED8]">
                <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#F4DCE5]">
                  {!atelierImgError ? (
                    <img
                      src={resolveAssetUrl(STORY_ATELIER_IMAGE)}
                      alt="Pretty Little Corp. atelier flatlay with blush velvet ring boxes, satin ribbon, freshwater pearls, and goldsmith calipers"
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      onError={() => setAtelierImgError(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center p-8 text-center">
                      <p className="font-serif text-lg text-[#6D505B]">Pretty Little Corp. Atelier</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-5">
              <p className="text-xs font-semibold tracking-wide text-[#B8325B]">
                Our Craftsmanship
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#24141B] [text-wrap:balance]">
                Designed to layer softly, made to outlast seasons.
              </h2>
              <p className="text-base leading-relaxed text-[#5F4550]">
                Every Pretty Little Corp. piece begins as a hand-drawn silhouette in our studio before being cast in recycled 925 sterling silver and finished with 2.5 microns of 18k gold vermeil. We pair luminous freshwater pearls and lab-grown blush sapphires so your daily sparkle feels both delicate and enduring.
              </p>

              <div className="grid grid-cols-3 gap-5 pt-4 border-t border-[#E5CAD4]">
                <div>
                  <p className="font-serif text-2xl font-medium text-[#24141B] tabular-nums">2.5 μm</p>
                  <p className="mt-1 text-xs text-[#6D505B]">
                    18k gold vermeil over recycled silver
                  </p>
                </div>
                <div>
                  <p className="font-serif text-2xl font-medium text-[#24141B] tabular-nums">100%</p>
                  <p className="mt-1 text-xs text-[#6D505B]">
                    Nickel-free posts &amp; clasps
                  </p>
                </div>
                <div>
                  <p className="font-serif text-2xl font-medium text-[#24141B] tabular-nums">2 Years</p>
                  <p className="mt-1 text-xs text-[#6D505B]">
                    Tarnish &amp; stone warranty
                  </p>
                </div>
              </div>

              <blockquote className="relative overflow-hidden rounded-xl bg-white border border-[#EED7E0] p-6 space-y-3">
                <BrandLogo
                  variant="crest"
                  decorative
                  className="pointer-events-none absolute -bottom-2 -right-2 h-24 w-24 opacity-[0.14]"
                />
                <p className="relative font-serif italic text-base leading-relaxed text-[#24141B] pr-10">
                  &ldquo;After six months of wearing the Coquette Bow Pendant daily, the pearl still glows and the gold looks freshly unboxed—and the blush ribbon gift box made it feel like a Mayfair keepsake.&rdquo;
                </p>
                <footer className="relative text-xs text-[#6D505B]">
                  <span className="font-semibold text-[#24141B]">Imogen Ashworth</span>
                  <span aria-hidden="true"> · </span>
                  <span>Art Director, Marylebone House</span>
                </footer>
              </blockquote>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#EED7E0] bg-[#FDF6F8] pt-10 pb-2">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <BrandLogo
              variant="full"
              alt="Pretty Little Corp. house emblem"
              className="h-24 w-24 rounded-xl border border-[#EED7E0] bg-white p-1.5 shadow-2xs shrink-0"
            />
            <div>
              <p className="font-serif text-lg font-semibold text-[#24141B]">Pretty Little Corp.</p>
              <p className="mt-1 text-xs text-[#6D505B]">
                Demi-fine necklaces, rings, earrings &amp; blush keepsake gift sets.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-[#5F4550]">
            <a href="#collection" className="hover:text-[#B8325B] transition-colors">
              Shop Collection
            </a>
            <a href="#our-story" className="hover:text-[#B8325B] transition-colors">
              Materials &amp; Care
            </a>
            <a
              href="https://mail.google.com/mail/?view=cm&fs=1&to=prettylittlecorp@gmail.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#B8325B] transition-colors"
            >
              prettylittlecorp@gmail.com
            </a>
            <span className="text-[#866873]">© 2026 Pretty Little Corp.</span>
          </div>
        </div>
        <p className="mt-6 px-3 text-right text-[6px] leading-none tracking-wide text-[#F6E9EE] select-none">
          Property of SSB OPS.
        </p>
      </footer>
    </>
  );
}
