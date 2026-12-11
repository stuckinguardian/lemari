import { useState } from 'react';
import { Shirt } from 'lucide-react';
import { FairPriceResult, Product } from '../../types/lemari';
import { formatRupiah } from '../../utils/format';
import { FairPriceBadge } from '../fair-price/FairPriceBadge';

interface ProductCardProps {
  product: Product;
  evaluation: FairPriceResult;
  onSelect: (productId: string) => void;
}

export function ProductCard({ product, evaluation, onSelect }: ProductCardProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <article
      className="flex flex-col gap-2 min-w-0 group cursor-pointer focus-visible:outline-none"
      onClick={() => onSelect(product.id)}
      role="button"
      tabIndex={0}
      aria-label={`${product.title}, ${formatRupiah(product.price)}, ukuran ${product.size}`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(product.id);
        }
      }}
    >
      {/* 4:5 Photo-first Container */}
      <div className="relative aspect-[4/5] rounded-lg bg-lemari-well overflow-hidden group-focus-visible:ring-2 group-focus-visible:ring-lemari-text group-focus-visible:ring-offset-2">
        {!imgFailed && product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.title}
            loading="lazy"
            sizes="(max-width: 639px) 46vw, (max-width: 1023px) 30vw, 270px"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-lemari-muted gap-2 p-4">
            <Shirt className="w-9 h-9 opacity-40" />
            <span className="text-xs text-center">{product.brand}</span>
          </div>
        )}

        {product.isSold ? (
          <div className="absolute inset-0 bg-lemari-text/55 flex items-center justify-center">
            <span className="px-2.5 py-1 rounded-md bg-lemari-text text-white text-[11px] font-bold uppercase tracking-wide">
              Terjual
            </span>
          </div>
        ) : null}
      </div>

      {/* Minimal Metadata: Price + Size, Muted Brand · Title, Hangtag Label */}
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-numeric text-[15px] font-bold text-lemari-text">
          {formatRupiah(product.price)}
        </span>
        <span className="text-xs font-semibold text-lemari-muted shrink-0">
          {product.size}
        </span>
      </div>

      <div
        title={product.title}
        className="text-xs text-lemari-muted truncate leading-snug -mt-1"
      >
        <span>{product.brand}</span>
        <span className="hidden min-[380px]:inline"> · {product.title}</span>
      </div>

      <div>
        <FairPriceBadge evaluation={evaluation} compact size="sm" />
      </div>
    </article>
  );
}
