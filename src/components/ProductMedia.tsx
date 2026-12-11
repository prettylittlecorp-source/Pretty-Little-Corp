import { Gem } from 'lucide-react';
import { useEffect, useState } from 'react';
import { resolveAssetUrl } from '../utils/storeLogic';

interface ProductMediaProps {
  name: string;
  image?: string;
  className?: string;
  priority?: boolean;
}

export function ProductMedia({
  name,
  image,
  className = '',
  priority = false,
}: ProductMediaProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [image]);

  if (!image || hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#FCEEF3] to-[#F4DCE5] p-6 text-center ${className}`}
      >
        <Gem className="h-7 w-7 text-[#B8325B]" aria-hidden="true" />
        <p className="font-serif text-sm font-medium text-[#24141B]">{name}</p>
      </div>
    );
  }

  return (
    <div className={`overflow-hidden bg-[#F7E9EE] ${className}`}>
      <img
        src={resolveAssetUrl(image)}
        alt={name}
        referrerPolicy="no-referrer"
        loading={priority ? 'eager' : 'lazy'}
        onError={() => setHasError(true)}
        className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
      />
    </div>
  );
}
