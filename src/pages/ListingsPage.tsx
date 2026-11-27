import { LayoutGrid, Map as MapIcon, RotateCcw, Scale, SlidersHorizontal } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { PropertyCard } from '../components/PropertyCard.tsx';
import { PropertyMap } from '../components/PropertyMap.tsx';
import { useApp } from '../context/AppContext.tsx';
import type { Property } from '../types.ts';

interface ListingsPageProps {
  queryString: string;
  onSelectProperty: (property: Property) => void;
}

export function ListingsPage({ queryString, onSelectProperty }: ListingsPageProps) {
  const { properties, categories, compareIds, setCompareModalOpen } = useApp();

  const initialParams = useMemo(() => new URLSearchParams(queryString), [queryString]);

  const [city, setCity] = useState(initialParams.get('city') || 'All');
  const [area, setArea] = useState(initialParams.get('area') || '');
  const [category, setCategory] = useState(initialParams.get('category') || 'All');
  const [purpose, setPurpose] = useState(initialParams.get('purpose') || 'All');
  const [minPrice, setMinPrice] = useState(initialParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(initialParams.get('maxPrice') || '');
  const [bedrooms, setBedrooms] = useState(initialParams.get('bedrooms') || '');
  const [bathrooms, setBathrooms] = useState(initialParams.get('bathrooms') || '');
  const [minSqFt, setMinSqFt] = useState(initialParams.get('minSqFt') || '');
  const [sort, setSort] = useState(initialParams.get('sort') || 'newest');
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');

  useEffect(() => {
    const p = new URLSearchParams(queryString);
    setCity(p.get('city') || 'All');
    setArea(p.get('area') || '');
    setCategory(p.get('category') || 'All');
    setPurpose(p.get('purpose') || 'All');
    setMinPrice(p.get('minPrice') || '');
    setMaxPrice(p.get('maxPrice') || '');
    setBedrooms(p.get('bedrooms') || '');
    setBathrooms(p.get('bathrooms') || '');
    setMinSqFt(p.get('minSqFt') || '');
    setSort(p.get('sort') || 'newest');
  }, [queryString]);

  const filtered = useMemo(() => {
    let list = [...properties];
    if (city !== 'All') {
      list = list.filter((p) => p.city.toLowerCase() === city.toLowerCase());
    }
    if (area.trim()) {
      const q = area.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.areaLocation.toLowerCase().includes(q) ||
          p.address.toLowerCase().includes(q) ||
          p.title.toLowerCase().includes(q) ||
          p.city.toLowerCase().includes(q)
      );
    }
    if (category !== 'All') {
      list = list.filter((p) => p.category === category);
    }
    if (purpose !== 'All') {
      list = list.filter((p) => p.purpose === purpose);
    }
    if (minPrice) {
      list = list.filter((p) => p.pricePkr >= Number(minPrice));
    }
    if (maxPrice) {
      list = list.filter((p) => p.pricePkr <= Number(maxPrice));
    }
    if (bedrooms) {
      list = list.filter((p) => p.bedrooms >= Number(bedrooms));
    }
    if (bathrooms) {
      list = list.filter((p) => p.bathrooms >= Number(bathrooms));
    }
    if (minSqFt) {
      list = list.filter((p) => p.areaSqFt >= Number(minSqFt));
    }

    if (sort === 'price_asc') {
      list.sort((a, b) => a.pricePkr - b.pricePkr);
    } else if (sort === 'price_desc') {
      list.sort((a, b) => b.pricePkr - a.pricePkr);
    } else {
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
    return list;
  }, [properties, city, area, category, purpose, minPrice, maxPrice, bedrooms, bathrooms, minSqFt, sort]);

  const resetFilters = () => {
    setCity('All');
    setArea('');
    setCategory('All');
    setPurpose('All');
    setMinPrice('');
    setMaxPrice('');
    setBedrooms('');
    setBathrooms('');
    setMinSqFt('');
    setSort('newest');
  };

  const cities = Array.from(new Set(['Lahore', 'Karachi', 'Islamabad', 'Dubai', ...properties.map((p) => p.city)]));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#A67F17]">Property Explorer</p>
          <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-bold text-[#0B192C]">
            {purpose === 'For Rent'
              ? 'Properties For Rent'
              : purpose === 'For Sale'
                ? 'Properties For Sale'
                : 'All Properties'}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 tabular-nums">
            Showing {filtered.length} {filtered.length === 1 ? 'listing' : 'listings'}
            {city !== 'All' ? ` in ${city}` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {compareIds.length > 0 && (
            <button
              type="button"
              onClick={() => setCompareModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#C59B27] text-[#0B192C] rounded-md cursor-pointer"
            >
              <Scale className="w-3.5 h-3.5" />
              Compare ({compareIds.length}/3)
            </button>
          )}

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                viewMode === 'grid' ? 'bg-white text-[#0B192C] shadow-xs' : 'text-slate-600'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              Grid
            </button>
            <button
              type="button"
              onClick={() => setViewMode('map')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                viewMode === 'map' ? 'bg-white text-[#0B192C] shadow-xs' : 'text-slate-600'
              }`}
            >
              <MapIcon className="w-3.5 h-3.5" />
              Map View
            </button>
          </div>
        </div>
      </div>

      {/* Layout: Filter Sidebar + Results */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Filters Panel */}
        <aside className="lg:col-span-3 bg-white rounded-xl border border-slate-200 p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2 text-sm font-bold text-[#0B192C]">
              <SlidersHorizontal className="w-4 h-4 text-[#C59B27]" />
              <span>Filter Listings</span>
            </div>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-[#0B192C] cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Reset
            </button>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Purpose</label>
            <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-md">
              {['All', 'For Sale', 'For Rent'].map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPurpose(p)}
                  className={`py-1.5 text-xs font-semibold rounded cursor-pointer ${
                    purpose === p ? 'bg-[#0B192C] text-white' : 'text-slate-600'
                  }`}
                >
                  {p === 'All' ? 'All' : p === 'For Sale' ? 'Buy' : 'Rent'}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">City</label>
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm bg-white focus:outline-none focus:border-[#0B192C]"
            >
              <option value="All">All Cities</option>
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Area / Sector / Keyword</label>
            <input
              type="text"
              value={area}
              onChange={(e) => setArea(e.target.value)}
              placeholder="e.g. DHA Phase 6, Blue Area"
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:border-[#0B192C]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Property Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm bg-white focus:outline-none focus:border-[#0B192C]"
            >
              <option value="All">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Min Price (PKR)</label>
              <input
                type="number"
                min={0}
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                placeholder="0"
                className="w-full rounded-md border border-slate-300 px-2.5 py-2 text-sm tabular-nums focus:outline-none focus:border-[#0B192C]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Max Price (PKR)</label>
              <input
                type="number"
                min={0}
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="Any"
                className="w-full rounded-md border border-slate-300 px-2.5 py-2 text-sm tabular-nums focus:outline-none focus:border-[#0B192C]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Bedrooms</label>
              <select
                value={bedrooms}
                onChange={(e) => setBedrooms(e.target.value)}
                className="w-full rounded-md border border-slate-300 px-2.5 py-2 text-sm bg-white focus:outline-none focus:border-[#0B192C]"
              >
                <option value="">Any</option>
                <option value="1">1+</option>
                <option value="2">2+</option>
                <option value="3">3+</option>
                <option value="4">4+</option>
                <option value="5">5+</option>
                <option value="6">6+</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Bathrooms</label>
              <select
                value={bathrooms}
                onChange={(e) => setBathrooms(e.target.value)}
                className="w-full rounded-md border border-slate-300 px-2.5 py-2 text-sm bg-white focus:outline-none focus:border-[#0B192C]"
              >
                <option value="">Any</option>
                <option value="1">1+</option>
                <option value="2">2+</option>
                <option value="3">3+</option>
                <option value="4">4+</option>
                <option value="5">5+</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Minimum Size (Sq Ft)</label>
            <select
              value={minSqFt}
              onChange={(e) => setMinSqFt(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm bg-white focus:outline-none focus:border-[#0B192C]"
            >
              <option value="">Any Size</option>
              <option value="1125">5 Marla+ (1,125+ Sq Ft)</option>
              <option value="2250">10 Marla+ (2,250+ Sq Ft)</option>
              <option value="4500">1 Kanal+ (4,500+ Sq Ft)</option>
              <option value="9000">2 Kanal+ (9,000+ Sq Ft)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Sort By</label>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm bg-white focus:outline-none focus:border-[#0B192C]"
            >
              <option value="newest">Newest First</option>
              <option value="price_asc">Lowest Price</option>
              <option value="price_desc">Highest Price</option>
            </select>
          </div>
        </aside>

        {/* Results Area */}
        <div className="lg:col-span-9">
          {viewMode === 'map' && (
            <div className="mb-8">
              <PropertyMap
                properties={filtered}
                zoom={city === 'All' ? 6 : 12}
                center={
                  city === 'All'
                    ? { lat: 30.3753, lng: 69.3451 }
                    : filtered[0]
                      ? { lat: filtered[0].lat, lng: filtered[0].lng }
                      : undefined
                }
                heightClass="h-[480px]"
                onSelectProperty={onSelectProperty}
              />
            </div>
          )}

          {filtered.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
              <h2 className="font-serif text-xl font-bold text-[#0B192C]">No matching properties found</h2>
              <p className="mt-2 text-sm text-slate-500">
                Try widening your price range, clearing the area filter, or selecting All Cities.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 px-5 py-2.5 text-xs font-semibold bg-[#0B192C] text-white rounded-md cursor-pointer"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filtered.map((prop) => (
                <PropertyCard key={prop.id} property={prop} onSelect={onSelectProperty} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
