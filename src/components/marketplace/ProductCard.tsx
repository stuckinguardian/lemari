import { useState } from 'react';
import { Shirt } from 'lucide-react';
import { FairPriceResult, Product } from '../../types/lemari';
import { formatRupiah } from '../../utils/format';
import { FairPriceBadge } from '../fair-price/FairPriceBadge';
import { Card } from '../ui';

interface ProductCardProps {
  product: Product;
  evaluation: FairPriceResult;
  onSelect: (productId: string) => void;
}

export function ProductCard({ product, evaluation, onSelect }: ProductCardProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <Card
      padding="none"
      interactive
      className="overflow-hidden flex flex-col group cursor-pointer"
      onClick={() => onSelect(product.id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(product.id);
        }
      }}
    >
      {/* 3:4 Photo Container */}
      <div className="relative aspect-[3/4] bg-[#F2F0EA] overflow-hidden">
        {!imgFailed && product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.title}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-lemari-muted gap-2 p-4">
            <Shirt className="w-10 h-10 opacity-40" />
            <span className="text-xs text-center">{product.brand}</span>
          </div>
        )}

        {product.isSold ? (
          <div className="absolute inset-0 bg-lemari-text/55 flex items-center justify-center">
            <span className="px-3 py-1 rounded-full bg-lemari-surface text-lemari-text text-xs font-semibold tracking-wide uppercase shadow-sm">
              Terjual
            </span>
          </div>
        ) : null}
      </div>

      {/* Card Body */}
      <div className="p-3.5 flex-1 flex flex-col justify-between gap-2.5">
        <div>
          <div className="flex items-center justify-between gap-2 text-[11px] text-lemari-muted font-medium">
            <span className="truncate uppercase tracking-wide">{product.brand}</span>
            <span className="shrink-0 px-1.5 py-0.5 rounded bg-lemari-bg border border-lemari-border text-lemari-text">
              {product.size}
            </span>
          </div>
          <h3 className="mt-1 font-sans text-sm font-semibold text-lemari-text line-clamp-2 leading-snug">
            {product.title}
          </h3>
        </div>

        <div className="space-y-2 pt-1">
          <p className="font-numeric text-base font-bold text-lemari-text">
            {formatRupiah(product.price)}
          </p>
          <FairPriceBadge evaluation={evaluation} compact size="sm" />
        </div>
      </div>
    </Card>
  );
}
