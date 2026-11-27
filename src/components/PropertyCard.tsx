import { Bath, BedDouble, Building2, Heart, Maximize2, Scale } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import { formatPrice } from '../data/seedData.ts';
import type { Property } from '../types.ts';

interface PropertyCardProps {
  property: Property;
  onSelect: (property: Property) => void;
}

export function PropertyCard({ property, onSelect }: PropertyCardProps) {
  const { currency, favorites, compareIds, toggleFavorite, toggleCompare } = useApp();
  const [imgError, setImgError] = useState(false);

  const isFav = favorites.includes(property.id);
  const isCompared = compareIds.includes(property.id);
  const primaryImage = property.images[0];

  return (
    <article className="group bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md">
      {/* Media frame */}
      <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
        {!imgError && primaryImage ? (
          <img
            src={primaryImage}
            alt={property.title}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#0B192C] to-[#14274E] text-white/80 p-6 text-center">
            <Building2 className="w-8 h-8 text-[#C59B27] mb-2" />
            <span className="text-xs font-medium line-clamp-2">{property.title}</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent pointer-events-none" />

        {/* Subtle corner text overlays */}
        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2">
          <span className="text-xs font-semibold tracking-wide text-white bg-[#0B192C]/85 px-2.5 py-1 rounded">
            {property.purpose}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                toggleCompare(property.id);
              }}
              aria-label={isCompared ? 'Remove from comparison' : 'Add to comparison'}
              title={isCompared ? 'In comparison' : 'Compare property'}
              className={`w-9 h-9 rounded-md flex items-center justify-center transition-colors cursor-pointer ${
                isCompared
                  ? 'bg-[#C59B27] text-[#0B192C]'
                  : 'bg-white/90 text-slate-700 hover:bg-white'
              }`}
            >
              <Scale className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                toggleFavorite(property.id);
              }}
              aria-label={isFav ? 'Remove from wishlist' : 'Save to wishlist'}
              title={isFav ? 'Saved in wishlist' : 'Save property'}
              className={`w-9 h-9 rounded-md flex items-center justify-center transition-colors cursor-pointer ${
                isFav ? 'bg-red-600 text-white' : 'bg-white/90 text-slate-700 hover:bg-white'
              }`}
            >
              <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex-1 flex flex-col">
        {/* Clean unboxed metadata row */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
          <span className="font-semibold text-[#0B192C]">{property.category}</span>
          {property.featured && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-[#A67F17]">Featured</span>
            </>
          )}
          {property.isDemo && (
            <>
              <span aria-hidden="true">·</span>
              <span>Demo Listing</span>
            </>
          )}
        </div>

        <h3 className="mt-2 text-base font-semibold text-[#0B192C] leading-snug line-clamp-2">
          <button
            type="button"
            onClick={() => onSelect(property)}
            className="text-left hover:text-[#A67F17] transition-colors cursor-pointer"
          >
            {property.title}
          </button>
        </h3>

        <p className="mt-1.5 text-xs text-slate-500 truncate">
          {property.areaLocation}, {property.city}
        </p>

        <p className="mt-3 text-lg font-bold text-[#0B192C] tabular-nums">
          {formatPrice(property.pricePkr, currency, property.purpose)}
        </p>

        {/* Specifications */}
        <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2 text-xs text-slate-600 tabular-nums">
          <div className="flex items-center gap-3">
            {property.bedrooms > 0 && (
              <span className="inline-flex items-center gap-1">
                <BedDouble className="w-3.5 h-3.5 text-slate-400" />
                {property.bedrooms} Bed
              </span>
            )}
            {property.bathrooms > 0 && (
              <span className="inline-flex items-center gap-1">
                <Bath className="w-3.5 h-3.5 text-slate-400" />
                {property.bathrooms} Bath
              </span>
            )}
            <span className="inline-flex items-center gap-1">
              <Maximize2 className="w-3.5 h-3.5 text-slate-400" />
              {property.areaValue} {property.areaUnit}
            </span>
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={() => onSelect(property)}
            className="w-full py-2.5 px-4 text-xs font-semibold text-[#0B192C] bg-slate-100 hover:bg-[#0B192C] hover:text-white rounded-md transition-colors cursor-pointer whitespace-nowrap"
          >
            View Details
          </button>
        </div>
      </div>
    </article>
  );
}
