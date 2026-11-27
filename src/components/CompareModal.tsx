import { X } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { formatPrice } from '../data/seedData.ts';
import type { Property } from '../types.ts';

export function CompareModal({ onSelectProperty }: { onSelectProperty: (p: Property) => void }) {
  const { compareIds, properties, compareModalOpen, setCompareModalOpen, toggleCompare, clearCompare, currency } =
    useApp();

  if (!compareModalOpen) return null;

  const selected = properties.filter((p) => compareIds.includes(p.id));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="compare-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B192C]/70 backdrop-blur-xs"
    >
      <div className="bg-white w-full max-w-5xl rounded-xl border border-slate-200 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 id="compare-modal-title" className="font-serif text-xl font-bold text-[#0B192C]">
              Property Comparison Matrix
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Compare up to 3 shortlisted properties side by side.
            </p>
          </div>
          <div className="flex items-center gap-3">
            {selected.length > 0 && (
              <button
                type="button"
                onClick={clearCompare}
                className="text-xs font-semibold text-slate-600 hover:text-red-700 cursor-pointer"
              >
                Clear All
              </button>
            )}
            <button
              type="button"
              onClick={() => setCompareModalOpen(false)}
              aria-label="Close comparison"
              className="w-9 h-9 rounded-md flex items-center justify-center text-slate-500 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-6 overflow-x-auto">
          {selected.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500">
              Select the scale icon on any property card to compare specifications side by side.
            </div>
          ) : (
            <table className="w-full text-left border-collapse min-w-[640px]">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="py-3 pr-4 text-xs font-semibold text-slate-500 w-40">Attribute</th>
                  {selected.map((p) => (
                    <th key={p.id} className="py-3 px-4 align-top">
                      <div className="aspect-[16/10] rounded-lg overflow-hidden bg-slate-100 mb-3">
                        <img
                          src={p.images[0]}
                          alt={p.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setCompareModalOpen(false);
                          onSelectProperty(p);
                        }}
                        className="text-sm font-semibold text-[#0B192C] hover:text-[#A67F17] text-left cursor-pointer"
                      >
                        {p.title}
                      </button>
                      <div className="mt-1">
                        <button
                          type="button"
                          onClick={() => toggleCompare(p.id)}
                          className="text-xs text-red-600 hover:underline cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                <tr>
                  <td className="py-3 pr-4 text-xs font-semibold text-slate-500">Price</td>
                  {selected.map((p) => (
                    <td key={p.id} className="py-3 px-4 font-bold text-[#0B192C] tabular-nums">
                      {formatPrice(p.pricePkr, currency, p.purpose)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 text-xs font-semibold text-slate-500">Purpose</td>
                  {selected.map((p) => (
                    <td key={p.id} className="py-3 px-4 text-slate-700">{p.purpose}</td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 text-xs font-semibold text-slate-500">Category</td>
                  {selected.map((p) => (
                    <td key={p.id} className="py-3 px-4 text-slate-700">{p.category}</td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 text-xs font-semibold text-slate-500">Location</td>
                  {selected.map((p) => (
                    <td key={p.id} className="py-3 px-4 text-slate-700">{p.areaLocation}, {p.city}</td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 text-xs font-semibold text-slate-500">Area</td>
                  {selected.map((p) => (
                    <td key={p.id} className="py-3 px-4 text-slate-700 tabular-nums">
                      {p.areaValue} {p.areaUnit} ({p.areaSqFt.toLocaleString()} Sq Ft)
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 text-xs font-semibold text-slate-500">Bedrooms / Baths</td>
                  {selected.map((p) => (
                    <td key={p.id} className="py-3 px-4 text-slate-700 tabular-nums">
                      {p.bedrooms || '—'} Bed / {p.bathrooms || '—'} Bath
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 text-xs font-semibold text-slate-500">Furnishing</td>
                  {selected.map((p) => (
                    <td key={p.id} className="py-3 px-4 text-slate-700">{p.furnishing || 'N/A'}</td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 text-xs font-semibold text-slate-500">Key Highlights</td>
                  {selected.map((p) => (
                    <td key={p.id} className="py-3 px-4 text-xs text-slate-600">
                      {p.features.slice(0, 4).join(' · ') || '—'}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
