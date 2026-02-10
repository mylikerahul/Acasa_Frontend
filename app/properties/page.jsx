"use client";

import { useEffect, useState, useCallback, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import toast from "react-hot-toast";
import {
  Search,
  SlidersHorizontal,
  ChevronDown,
  ChevronRight,
  Heart,
  ImageOff,
  MapPin,
  Loader2,
  ArrowUpRight,
  Sparkles,
  X,
  Grid3X3,
  LayoutList,
  Bed,
  Bath,
  Maximize,
  Car,
  DollarSign,
  RotateCcw,
  ArrowDownUp,
  Home,
  Tag,
  Check,
} from "lucide-react";

// ═══════════════════════════════════════════════════════════════════════════════
// CONFIG
// ═══════════════════════════════════════════════════════════════════════════════

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const ITEMS_PER_PAGE = 12;

const SORT_OPTIONS = [
  { value: "newest", label: "Newest First" },
  { value: "oldest", label: "Oldest First" },
  { value: "price_low", label: "Price: Low to High" },
  { value: "price_high", label: "Price: High to Low" },
];

const FILTERS = {
  bedrooms: [
    { value: "", label: "Any Bedrooms" },
    { value: "0", label: "Studio" },
    { value: "1", label: "1 Bedroom" },
    { value: "2", label: "2 Bedrooms" },
    { value: "3", label: "3 Bedrooms" },
    { value: "4", label: "4 Bedrooms" },
    { value: "5", label: "5+ Bedrooms" },
  ],
  bathrooms: [
    { value: "", label: "Any Bathrooms" },
    { value: "1", label: "1 Bathroom" },
    { value: "2", label: "2 Bathrooms" },
    { value: "3", label: "3 Bathrooms" },
    { value: "4", label: "4 Bathrooms" },
    { value: "5", label: "5+ Bathrooms" },
  ],
  price: [
    { value: "", label: "Any Price" },
    { value: "0-500000", label: "Under 500K" },
    { value: "500000-1000000", label: "500K - 1M" },
    { value: "1000000-2000000", label: "1M - 2M" },
    { value: "2000000-5000000", label: "2M - 5M" },
    { value: "5000000-", label: "Above 5M" },
  ],
  purpose: [
    { value: "", label: "All Purpose" },
    { value: "sale", label: "For Sale" },
    { value: "rent", label: "For Rent" },
  ],
  type: [
    { value: "", label: "All Types" },
    { value: "apartment", label: "Apartment" },
    { value: "villa", label: "Villa" },
    { value: "townhouse", label: "Townhouse" },
    { value: "penthouse", label: "Penthouse" },
  ],
};

// ═══════════════════════════════════════════════════════════════════════════════
// UTILS
// ═══════════════════════════════════════════════════════════════════════════════

const formatPrice = (value) => {
  if (!value || value <= 0) return "Price on Request";
  return new Intl.NumberFormat("en-US").format(value);
};

const buildImageUrl = (property) => {
  const img =
    property.thumbnail ||
    property.featured_image ||
    property.first_gallery_image ||
    property.image ||
    property.gallery?.[0]?.image_url ||
    property.gallery?.[0]?.path;

  if (!img) return null;
  if (/^https?:\/\//i.test(img)) return img;

  const clean = img.replace(/^\/+/, "");
  return clean.startsWith("uploads/")
    ? `${API_URL}/${clean}`
    : `${API_URL}/uploads/${clean}`;
};

const transformProperty = (raw) => ({
  id: raw.id,
  title: raw.property_name || raw.title || "Untitled Property",
  slug: raw.slug || raw.property_slug || raw.id.toString(),
  location: raw.location || raw.city || "",
  price: Number(raw.price) || 0,
  currency: raw.currency || raw.currency_name || "AED",
  bedrooms: Number(raw.bedroom || raw.bedrooms) || 0,
  bathrooms: Number(raw.bathrooms || raw.bathroom) || 0,
  area: Number(raw.area) || 0,
  areaUnit: raw.area_size || "Sq.Ft.",
  purpose: raw.listing_type || raw.purpose || "",
  type: raw.property_type || raw.type || "",
  featured: raw.featured_property === "1" || raw.featured_property === 1,
  ...raw,
});

// ═══════════════════════════════════════════════════════════════════════════════
// HOOKS
// ═══════════════════════════════════════════════════════════════════════════════

const useProperties = (filters) => {
  const [state, setState] = useState({
    properties: [],
    loading: true,
    error: null,
    hasMore: true,
    page: 1,
  });

  const fetch = useCallback(async () => {
    setState((p) => ({ ...p, loading: true }));

    try {
      const params = { status: 1, limit: ITEMS_PER_PAGE };
      Object.entries(filters).forEach(([k, v]) => v && (params[k] = v));

      const { data } = await axios.get(`${API_URL}/api/v1/properties`, {
        params,
        timeout: 15000,
      });

      const list = (data.listings || data.properties || data.data || [])
        .filter((p) => p.status === 1 || p.status === "1")
        .map(transformProperty);

      setState({
        properties: list,
        loading: false,
        error: null,
        hasMore: list.length >= ITEMS_PER_PAGE,
        page: 1,
      });
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to load properties";
      setState((p) => ({ ...p, loading: false, error: msg }));
      toast.error(msg);
    }
  }, [filters]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { ...state, refetch: fetch };
};

const useFavorites = () => {
  const [favorites, setFavorites] = useState(new Set());

  useEffect(() => {
    try {
      const saved = localStorage.getItem("property_favorites");
      saved && setFavorites(new Set(JSON.parse(saved)));
    } catch (e) {}
  }, []);

  const toggle = useCallback((id) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      localStorage.setItem("property_favorites", JSON.stringify([...next]));
      toast.success(next.has(id) ? "Added to favorites" : "Removed");
      return next;
    });
  }, []);

  return { favorites, toggle, isFavorite: (id) => favorites.has(id) };
};

// ═══════════════════════════════════════════════════════════════════════════════
// COMPONENTS
// ═══════════════════════════════════════════════════════════════════════════════

const Skeleton = () => (
  <div className="bg-white rounded-2xl overflow-hidden border animate-pulse">
    <div className="aspect-[4/3] bg-gray-200" />
    <div className="p-5 space-y-3">
      <div className="h-5 bg-gray-200 rounded w-3/4" />
      <div className="h-4 bg-gray-200 rounded w-1/2" />
    </div>
  </div>
);

const EmptyState = ({ onReset, hasFilters }) => (
  <div className="text-center py-20">
    <Home size={48} className="mx-auto text-gray-400 mb-4" />
    <h3 className="text-2xl font-semibold mb-3">No Properties Found</h3>
    <p className="text-gray-500 mb-6">
      {hasFilters
        ? "Try adjusting your filters"
        : "No properties available right now"}
    </p>
    {hasFilters && (
      <button
        onClick={onReset}
        className="px-6 py-3 bg-black text-white rounded-full hover:bg-gray-800"
      >
        Reset Filters
      </button>
    )}
  </div>
);

const FilterSelect = ({ icon: Icon, value, onChange, options }) => (
  <div className="relative min-w-[140px]">
    <Icon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full pl-10 pr-10 py-3 border-2 border-gray-200 rounded-xl text-sm bg-white focus:border-black outline-none"
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
    <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
  </div>
);

const PropertyImage = ({ property, url }) => {
  const [src, setSrc] = useState(url);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    setSrc(url);
    setLoading(true);
    setError(false);
  }, [url]);

  if (!src || error) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-gray-100">
        <ImageOff size={40} className="text-gray-300" />
        <span className="text-gray-400 text-xs mt-2">No Image</span>
      </div>
    );
  }

  return (
    <>
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
          <Loader2 size={32} className="text-gray-400 animate-spin" />
        </div>
      )}
      <img
        src={src}
        alt={property.title}
        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        onLoad={() => setLoading(false)}
        onError={() => setError(true)}
        loading="lazy"
        style={{ opacity: loading ? 0 : 1 }}
      />
    </>
  );
};

const PropertyCard = ({ property, onFavorite, isFavorited, onClick }) => (
  <article
    onClick={() => onClick(property)}
    className="group bg-white rounded-2xl overflow-hidden shadow-md border hover:shadow-xl transition-all cursor-pointer"
  >
    <div className="relative aspect-[4/3] bg-gray-100 overflow-hidden">
      {property.featured && (
        <div className="absolute top-4 left-4 z-10 flex items-center gap-1.5 bg-black text-white px-3 py-1.5 rounded-full text-xs font-semibold">
          <Sparkles size={12} />
          Featured
        </div>
      )}

      <PropertyImage property={property} url={buildImageUrl(property)} />

      <button
        onClick={(e) => {
          e.stopPropagation();
          onFavorite(property.id);
        }}
        className={`absolute top-4 right-4 z-10 w-10 h-10 rounded-full flex items-center justify-center shadow-lg ${
          isFavorited ? "bg-red-500" : "bg-white/95"
        }`}
      >
        <Heart
          size={18}
          className={isFavorited ? "fill-white text-white" : "text-gray-700"}
        />
      </button>

      <div className="absolute bottom-4 left-4 z-10 bg-white/95 px-4 py-2 rounded-lg shadow-md">
        <p className="text-lg font-bold">
          {property.currency} {formatPrice(property.price)}
        </p>
      </div>
    </div>

    <div className="p-5">
      <h3 className="text-lg font-semibold mb-2 truncate">{property.title}</h3>

      <div className="flex items-center text-gray-600 mb-4">
        <MapPin size={14} className="mr-1.5 text-gray-400" />
        <span className="text-sm truncate">{property.location || "TBA"}</span>
      </div>

      <div className="flex items-center gap-4 text-sm text-gray-600 pb-4 border-b">
        {property.bedrooms > 0 && (
          <div className="flex items-center gap-1">
            <Bed size={16} className="text-gray-400" />
            <span>{property.bedrooms}</span>
          </div>
        )}
        {property.bathrooms > 0 && (
          <div className="flex items-center gap-1">
            <Bath size={16} className="text-gray-400" />
            <span>{property.bathrooms}</span>
          </div>
        )}
        {property.area > 0 && (
          <div className="flex items-center gap-1">
            <Maximize size={16} className="text-gray-400" />
            <span>{formatPrice(property.area)}</span>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between pt-4">
        <span className="text-sm text-gray-500">View Details</span>
        <div className="w-10 h-10 rounded-full bg-gray-100 group-hover:bg-black flex items-center justify-center transition-colors">
          <ArrowUpRight size={18} className="text-gray-600 group-hover:text-white" />
        </div>
      </div>
    </div>
  </article>
);

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN
// ═══════════════════════════════════════════════════════════════════════════════

export default function PropertiesPage() {
  const router = useRouter();
  const [view, setView] = useState("grid");
  const [showMobile, setShowMobile] = useState(false);
  const [filters, setFilters] = useState({
    search: "",
    bedrooms: "",
    bathrooms: "",
    priceRange: "",
    type: "",
    purpose: "",
    sort: "newest",
  });

  const { properties, loading, error, refetch } = useProperties(filters);
  const { toggle, isFavorite } = useFavorites();

  const updateFilter = (key, value) =>
    setFilters((p) => ({ ...p, [key]: value }));

  const resetFilters = () =>
    setFilters({
      search: "",
      bedrooms: "",
      bathrooms: "",
      priceRange: "",
      type: "",
      purpose: "",
      sort: "newest",
    });

  const hasActiveFilters = Object.values(filters).some(
    (v, i) => v && i !== 6
  );

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Header */}
      <section className="bg-black text-white py-16 px-6 md:px-14">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Find Your Perfect Property
          </h1>
          <p className="text-gray-400 text-lg max-w-2xl">
            Browse properties for sale and rent across UAE
          </p>
        </div>
      </section>

      {/* Content */}
      <section className="py-10 px-6 md:px-14">
        <div className="max-w-7xl mx-auto">
          {/* Title */}
          <div className="mb-8">
            <nav className="flex items-center gap-2 text-sm text-gray-500 mb-4">
              <a href="/" className="hover:text-black">
                Home
              </a>
              <ChevronRight size={14} />
              <span className="text-black font-medium">Properties</span>
            </nav>
            <h1 className="text-3xl md:text-4xl font-bold mb-2">
              All Properties
            </h1>
            <p className="text-gray-600">
              {loading ? "Loading..." : `${properties.length} properties found`}
            </p>
          </div>

          {/* Filters */}
          <div className="space-y-4 mb-8">
            <div className="hidden lg:flex items-center gap-3 flex-wrap">
              <div className="relative flex-1 max-w-md">
                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={filters.search}
                  onChange={(e) => updateFilter("search", e.target.value)}
                  placeholder="Search properties..."
                  className="w-full pl-11 pr-10 py-3 border-2 border-gray-200 rounded-xl text-sm focus:border-black outline-none"
                />
              </div>
              <FilterSelect
                icon={Home}
                value={filters.type}
                onChange={(v) => updateFilter("type", v)}
                options={FILTERS.type}
              />
              <FilterSelect
                icon={Tag}
                value={filters.purpose}
                onChange={(v) => updateFilter("purpose", v)}
                options={FILTERS.purpose}
              />
              <FilterSelect
                icon={Bed}
                value={filters.bedrooms}
                onChange={(v) => updateFilter("bedrooms", v)}
                options={FILTERS.bedrooms}
              />
              <FilterSelect
                icon={DollarSign}
                value={filters.priceRange}
                onChange={(v) => updateFilter("priceRange", v)}
                options={FILTERS.price}
              />
              <FilterSelect
                icon={ArrowDownUp}
                value={filters.sort}
                onChange={(v) => updateFilter("sort", v)}
                options={SORT_OPTIONS}
              />
              <div className="flex border-2 border-gray-200 rounded-xl overflow-hidden">
                <button
                  onClick={() => setView("grid")}
                  className={`p-3 ${view === "grid" ? "bg-black text-white" : ""}`}
                >
                  <Grid3X3 size={18} />
                </button>
                <button
                  onClick={() => setView("list")}
                  className={`p-3 ${view === "list" ? "bg-black text-white" : ""}`}
                >
                  <LayoutList size={18} />
                </button>
              </div>
            </div>

            {/* Active Filters */}
            {hasActiveFilters && (
              <div className="flex flex-wrap gap-2">
                <span className="text-sm text-gray-500">Active filters:</span>
                {Object.entries(filters).map(
                  ([key, val]) =>
                    val &&
                    key !== "sort" && (
                      <button
                        key={key}
                        onClick={() => updateFilter(key, "")}
                        className="px-3 py-1.5 bg-black text-white rounded-full text-sm flex items-center gap-1"
                      >
                        {val}
                        <X size={14} />
                      </button>
                    )
                )}
                <button
                  onClick={resetFilters}
                  className="text-sm text-gray-600 underline"
                >
                  Clear all
                </button>
              </div>
            )}
          </div>

          {/* Error */}
          {error && (
            <div className="mb-8 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center justify-between">
              <p className="text-red-600">Error: {error}</p>
              <button
                onClick={refetch}
                className="px-4 py-2 bg-red-100 text-red-700 rounded-lg"
              >
                Retry
              </button>
            </div>
          )}

          {/* Loading */}
          {loading && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <Skeleton key={i} />
              ))}
            </div>
          )}

          {/* Empty */}
          {!loading && properties.length === 0 && (
            <EmptyState onReset={resetFilters} hasFilters={hasActiveFilters} />
          )}

          {/* Grid */}
          {!loading && properties.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {properties.map((property) => (
                <PropertyCard
                  key={property.id}
                  property={property}
                  onFavorite={toggle}
                  isFavorited={isFavorite(property.id)}
                  onClick={(p) =>
                    router.push(`/properties/${p.slug || p.id}`)
                  }
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}