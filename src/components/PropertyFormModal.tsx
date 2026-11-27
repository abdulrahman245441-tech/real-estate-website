import { ImagePlus, Trash2, X } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import { PROPERTY_IMAGES } from '../data/seedData.ts';
import type { Property, PropertyCategory } from '../types.ts';

interface PropertyFormModalProps {
  open: boolean;
  initialProperty?: Property | null;
  onClose: () => void;
  onSaved: () => Promise<void>;
}

const PRESET_GALLERY = [
  { label: 'Designer Residence', url: PROPERTY_IMAGES.dhaLahoreHouse },
  { label: 'Luxury Apartment', url: PROPERTY_IMAGES.bahriaApartment },
  { label: 'Commercial Plaza', url: PROPERTY_IMAGES.dhaKarachiCommercial },
  { label: 'Farmhouse Estate', url: PROPERTY_IMAGES.islamabadFarmhouse },
  { label: 'Corporate Office', url: PROPERTY_IMAGES.blueAreaOffice },
  { label: 'Residential Plot', url: PROPERTY_IMAGES.residentialPlot },
];

export function PropertyFormModal({ open, initialProperty, onClose, onSaved }: PropertyFormModalProps) {
  const { categories, apiFetch, notify } = useApp();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<PropertyCategory>('Houses');
  const [purpose, setPurpose] = useState<'For Sale' | 'For Rent'>('For Sale');
  const [pricePkr, setPricePkr] = useState('45000000');
  const [city, setCity] = useState('Lahore');
  const [areaLocation, setAreaLocation] = useState('');
  const [address, setAddress] = useState('');
  const [bedrooms, setBedrooms] = useState('4');
  const [bathrooms, setBathrooms] = useState('5');
  const [areaValue, setAreaValue] = useState('1');
  const [areaUnit, setAreaUnit] = useState<'Marla' | 'Kanal' | 'Sq Ft' | 'Sq Yds'>('Kanal');
  const [furnishing, setFurnishing] = useState<'Unfurnished' | 'Semi-Furnished' | 'Fully Furnished'>('Semi-Furnished');
  const [featuresText, setFeaturesText] = useState('Solar Backup, Smart Security, Servant Quarter');
  const [images, setImages] = useState<string[]>([PROPERTY_IMAGES.dhaLahoreHouse]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (initialProperty) {
      setTitle(initialProperty.title);
      setDescription(initialProperty.description);
      setCategory(initialProperty.category);
      setPurpose(initialProperty.purpose);
      setPricePkr(String(initialProperty.pricePkr));
      setCity(initialProperty.city);
      setAreaLocation(initialProperty.areaLocation);
      setAddress(initialProperty.address);
      setBedrooms(String(initialProperty.bedrooms));
      setBathrooms(String(initialProperty.bathrooms));
      setAreaValue(String(initialProperty.areaValue));
      setAreaUnit(initialProperty.areaUnit);
      setFurnishing(initialProperty.furnishing || 'Semi-Furnished');
      setFeaturesText(initialProperty.features.join(', '));
      setImages(initialProperty.images.length > 0 ? initialProperty.images : [PROPERTY_IMAGES.dhaLahoreHouse]);
    } else {
      setTitle('');
      setDescription('');
      setCategory('Houses');
      setPurpose('For Sale');
      setPricePkr('45000000');
      setCity('Lahore');
      setAreaLocation('');
      setAddress('');
      setBedrooms('4');
      setBathrooms('5');
      setAreaValue('1');
      setAreaUnit('Kanal');
      setFurnishing('Semi-Furnished');
      setFeaturesText('Solar Backup, Imported Kitchen, Landscaped Lawn');
      setImages([PROPERTY_IMAGES.dhaLahoreHouse]);
    }
  }, [initialProperty, open]);

  if (!open) return null;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of Array.from(files).slice(0, 5)) {
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = () => reject(new Error('Failed to read file'));
          reader.readAsDataURL(file);
        });
        const res = await apiFetch<{ url: string }>('/api/uploads', {
          method: 'POST',
          body: JSON.stringify({ dataUrl }),
        });
        uploadedUrls.push(res.url);
      }
      setImages((prev) => [...prev, ...uploadedUrls].slice(0, 10));
      notify(`Uploaded ${uploadedUrls.length} property photo(s).`, 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Image upload failed.', 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      title,
      description,
      category,
      purpose,
      pricePkr: Number(pricePkr),
      city,
      areaLocation,
      address: address || `${areaLocation}, ${city}`,
      bedrooms: Number(bedrooms),
      bathrooms: Number(bathrooms),
      areaValue: Number(areaValue),
      areaUnit,
      furnishing,
      features: featuresText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      images,
    };

    try {
      if (initialProperty) {
        await apiFetch(`/api/properties/${initialProperty.id}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
        notify('Listing updated successfully.', 'success');
      } else {
        await apiFetch('/api/properties', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        notify('Property listing submitted.', 'success');
      }
      await onSaved();
      onClose();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to save listing.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B192C]/65 backdrop-blur-xs"
    >
      <div className="bg-white rounded-xl border border-slate-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between sticky top-0 bg-white z-10">
          <h2 className="font-serif text-xl font-bold text-[#0B192C]">
            {initialProperty ? 'Edit Property Listing' : 'Publish New Property Listing'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close form"
            className="w-9 h-9 rounded-md flex items-center justify-center text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Property Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. 1 Kanal Modern Residence in DHA Phase 5"
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as PropertyCategory)}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Purpose</label>
              <select
                value={purpose}
                onChange={(e) => setPurpose(e.target.value as 'For Sale' | 'For Rent')}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                <option value="For Sale">For Sale</option>
                <option value="For Rent">For Rent</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Price (PKR)</label>
              <input
                type="number"
                required
                min={10000}
                value={pricePkr}
                onChange={(e) => setPricePkr(e.target.value)}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">City</label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Lahore"
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Area / Sector</label>
              <input
                type="text"
                required
                value={areaLocation}
                onChange={(e) => setAreaLocation(e.target.value)}
                placeholder="DHA Phase 6"
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Furnishing</label>
              <select
                value={furnishing}
                onChange={(e) =>
                  setFurnishing(e.target.value as 'Unfurnished' | 'Semi-Furnished' | 'Fully Furnished')
                }
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                <option value="Unfurnished">Unfurnished</option>
                <option value="Semi-Furnished">Semi-Furnished</option>
                <option value="Fully Furnished">Fully Furnished</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Street Address</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Street 12, Block H, DHA Phase 6, Lahore"
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Bedrooms</label>
              <input
                type="number"
                min={0}
                value={bedrooms}
                onChange={(e) => setBedrooms(e.target.value)}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Bathrooms</label>
              <input
                type="number"
                min={0}
                value={bathrooms}
                onChange={(e) => setBathrooms(e.target.value)}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Area Size</label>
              <input
                type="number"
                required
                min={1}
                step="0.1"
                value={areaValue}
                onChange={(e) => setAreaValue(e.target.value)}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Unit</label>
              <select
                value={areaUnit}
                onChange={(e) => setAreaUnit(e.target.value as 'Marla' | 'Kanal' | 'Sq Ft' | 'Sq Yds')}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                <option value="Marla">Marla</option>
                <option value="Kanal">Kanal</option>
                <option value="Sq Ft">Sq Ft</option>
                <option value="Sq Yds">Sq Yds</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Complete Description</label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe architecture, finishes, neighborhood access, and investment highlights..."
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Features (comma-separated)</label>
            <input
              type="text"
              value={featuresText}
              onChange={(e) => setFeaturesText(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          {/* Multi-image Upload & Gallery */}
          <div className="pt-2 border-t border-slate-100">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <label className="text-xs font-semibold text-slate-700">
                Property Gallery ({images.length}/10)
              </label>
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-[#0B192C] rounded-md cursor-pointer">
                <ImagePlus className="w-3.5 h-3.5" />
                <span>{uploading ? 'Uploading...' : 'Upload Photos'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  disabled={uploading}
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>

            <div className="flex flex-wrap gap-1.5 mb-3">
              {PRESET_GALLERY.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    if (!images.includes(preset.url)) {
                      setImages((prev) => [...prev, preset.url].slice(0, 10));
                    }
                  }}
                  className="text-[11px] px-2 py-1 rounded border border-slate-200 hover:bg-slate-50 text-slate-600 cursor-pointer"
                >
                  + {preset.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
              {images.map((url, idx) => (
                <div key={`${url}-${idx}`} className="relative aspect-[4/3] rounded-md overflow-hidden border border-slate-200">
                  <img src={url} alt={`Upload ${idx + 1}`} className="w-full h-full object-cover" />
                  {images.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                      aria-label="Remove image"
                      className="absolute top-1 right-1 w-6 h-6 rounded bg-black/70 text-white flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-md cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || uploading}
              className="px-5 py-2.5 text-xs font-semibold bg-[#0B192C] hover:bg-[#14274E] text-white rounded-md cursor-pointer disabled:opacity-60"
            >
              {saving ? 'Saving...' : initialProperty ? 'Save Changes' : 'Submit Listing'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
