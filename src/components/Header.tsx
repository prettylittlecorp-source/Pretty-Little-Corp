import { Menu, ShoppingBag, X } from 'lucide-react';
import { useState } from 'react';
import type { JewelryCategory } from '../types/jewelry';
import { BrandLogo } from './BrandLogo';

interface HeaderProps {
  bagCount: number;
  onOpenBag: () => void;
  onSelectCategory: (category: JewelryCategory) => void;
}

export function Header({ bagCount, onOpenBag, onSelectCategory }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (category: JewelryCategory) => {
    onSelectCategory(category);
    setMobileMenuOpen(false);
    const section = document.getElementById('collection');
    section?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleStoryClick = () => {
    setMobileMenuOpen(false);
    const section = document.getElementById('our-story');
    section?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#EED7E0] bg-[#FDF6F8]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 sm:gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand crest & wordmark lockup */}
        <a
          href="#top"
          className="inline-flex items-center gap-2.5 font-serif text-lg sm:text-xl font-semibold tracking-tight text-[#24141B] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B8325B]"
        >
          <BrandLogo
            variant="crest"
            decorative
            className="h-9 w-9 rounded-full border border-[#E9CED8] bg-[#FCEEF3] shadow-2xs shrink-0"
          />
          <span>Pretty Little Corp.</span>
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#664A56]"
        >
          <button
            type="button"
            onClick={() => handleNavClick('All')}
            className="hover:text-[#B8325B] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B8325B]"
          >
            Shop All
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('Necklaces')}
            className="hover:text-[#B8325B] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B8325B]"
          >
            Necklaces
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('Rings')}
            className="hover:text-[#B8325B] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B8325B]"
          >
            Rings
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('Earrings')}
            className="hover:text-[#B8325B] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B8325B]"
          >
            Earrings
          </button>
          <button
            type="button"
            onClick={handleStoryClick}
            className="hover:text-[#B8325B] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B8325B]"
          >
            Our Story
          </button>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex md:hidden h-10 w-10 items-center justify-center rounded-md text-[#24141B] hover:bg-[#F7E6EC] transition-colors"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <button
            type="button"
            onClick={onOpenBag}
            aria-label={`Open shopping bag with ${bagCount} items`}
            className="inline-flex h-10 items-center gap-2 rounded-md bg-[#B8325B] px-4 py-2 text-xs font-medium text-white hover:bg-[#982548] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8325B]"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span className="tabular-nums">Bag ({bagCount})</span>
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-[#EED7E0] bg-[#FDF6F8] px-4 py-3 flex flex-wrap gap-3"
        >
          {(['All', 'Necklaces', 'Rings', 'Earrings', 'Bracelets'] as JewelryCategory[]).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => handleNavClick(cat)}
              className="min-h-10 px-3 py-2 text-sm font-medium text-[#24141B] hover:text-[#B8325B] whitespace-nowrap"
            >
              {cat === 'All' ? 'Shop All' : cat}
            </button>
          ))}
          <button
            type="button"
            onClick={handleStoryClick}
            className="min-h-10 px-3 py-2 text-sm font-medium text-[#24141B] hover:text-[#B8325B] whitespace-nowrap"
          >
            Our Story
          </button>
        </nav>
      )}
    </header>
  );
}
