"use client";

import { useEffect, useState, useCallback, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import axios from "axios";
import toast from "react-hot-toast";
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  MapPin,
  Loader2,
  Home,
  Calendar,
  Sparkles,
  Eye,
  RotateCcw,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&h=600&fit=crop";

const buildImageUrl = (property) => {
  const imagePath =
    property.primaryImage ||
    property.display_image ||
    property.featured_image ||
    property.media_thumb ||
    null;

  if (!imagePath) return FALLBACK_IMAGE;
  if (imagePath.startsWith("http")) return imagePath;

  const cleanPath = imagePath.replace(/^\/+/, "").replace(/^uploads\//, "").replace(/^properties\//, "");
  return `${API_URL}/uploads/properties/${cleanPath}`;
};

const formatPrice = (value) => {
  if (!value || value <= 0) return "Price on Request";
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(value);
};

const PropertyImage = ({ property }) => {
  const [src, setSrc] = useState(() => buildImageUrl(property));
  const [loading, setLoading] = useState(true);

  return (
    <div className="relative w-full h-full bg-gray-100">
      {loading && <div className="absolute inset-0 bg-gray-200 animate-pulse" />}
      <Image
        src={src}
        alt={property.title || "Property"}
        fill
        sizes="(max-width: 768px) 100vw, 33vw"
        className={`object-cover transition-opacity ${loading ? "opacity-0" : "opacity-100"}`}
        onLoad={() => setLoading(false)}
        onError={() => {
          setLoading(false);
          setSrc(FALLBACK_IMAGE);
        }}
      />
    </div>
  );
};

const PropertyCard = ({ property, isLiked, isSaving, onFavorite, onClick }) => (
  <article
    onClick={() => onClick(property)}
    className="group bg-white rounded-xl overflow-hidden shadow-sm border border-gray-200 cursor-pointer hover:shadow-md transition-shadow"
  >
    <div className="relative h-52 bg-gray-100">
      <span className="absolute top-2 left-2 z-10 px-2 py-1 rounded-full text-[10px] bg-white/95 text-gray-800 border border-gray-200">
        {property.listing_type === "rent" ? "For Rent" : "For Sale"}
      </span>

      {property.featured && (
        <div className="absolute top-8 left-2 z-10 flex items-center gap-1 bg-black text-white px-2 py-1 rounded-full text-[10px]">
          <Sparkles size={11} />
          <span>Featured</span>
        </div>
      )}

      <PropertyImage property={property} />

      <div className="absolute top-2 right-2 flex gap-2 z-10">
        <button className="w-8 h-8 rounded-full bg-white/95 flex items-center justify-center border border-gray-200">
          <Eye size={15} className="text-gray-700" />
        </button>
        <button className="w-8 h-8 rounded-full bg-white/95 flex items-center justify-center border border-gray-200">
          <RotateCcw size={15} className="text-gray-700" />
        </button>
      </div>

      <button className="absolute left-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/95 items-center justify-center border opacity-0 group-hover:opacity-100 transition-opacity hidden sm:flex">
        <ChevronLeft size={14} className="text-gray-700" />
      </button>
      <button className="absolute right-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/95 items-center justify-center border opacity-0 group-hover:opacity-100 transition-opacity hidden sm:flex">
        <ChevronRight size={14} className="text-gray-700" />
      </button>

      {property.completion_date && (
        <div className="absolute bottom-2 left-2 z-10 flex items-center gap-1 bg-white/95 px-2 py-1 rounded-lg border border-gray-200">
          <Calendar size={12} className="text-gray-600" />
          <span className="text-[11px] text-gray-800">{property.completion_date}</span>
        </div>
      )}
    </div>

    <div className="p-4">
      <h3 className="text-sm font-medium text-gray-900 line-clamp-2">{property.title}</h3>
      <p className="mt-1 text-xs text-gray-500 flex items-center gap-1">
        <MapPin size={12} />
        <span className="truncate">{property.location || "Location TBA"}</span>
      </p>

      <div className="mt-3 flex items-center justify-between">
        <p className="text-xs text-gray-500">
          Start Price – <span className="font-medium text-gray-900">AED {formatPrice(property.price)}</span>
        </p>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onFavorite(property.id);
          }}
          disabled={isSaving}
          className="transition-transform hover:scale-110"
        >
          {isSaving ? (
            <Loader2 size={20} className="text-gray-400 animate-spin" />
          ) : (
            <Heart size={22} className={isLiked ? "text-red-500 fill-red-500" : "text-gray-400"} />
          )}
        </button>
      </div>
    </div>
  </article>
);

const SkeletonCard = () => (
  <div className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-200">
    <div className="h-52 bg-gray-200 animate-pulse" />
    <div className="p-4 space-y-3">
      <div className="h-4 bg-gray-200 rounded w-3/4 animate-pulse" />
      <div className="h-3 bg-gray-200 rounded w-1/2 animate-pulse" />
    </div>
  </div>
);

export default function FeaturedProperties() {
  const router = useRouter();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [favorites, setFavorites] = useState(new Set());
  const [savingId, setSavingId] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const fetchedRef = useRef(false);

  // Fetch Properties
  useEffect(() => {
    if (fetchedRef.current) return;

    const fetchData = async () => {
      try {
        const { data } = await axios.get(`${API_URL}/api/v1/properties`, {
          params: { limit: 20 },
          withCredentials: true,
        });

        if (data.success && Array.isArray(data.data)) {
          const transformed = data.data.map((p) => ({
            id: p.id,
            title: p.property_name || "Untitled",
            slug: p.property_slug || p.id,
            location: p.location || p.address || "",
            price: Number(p.price) || 0,
            primaryImage: p.primaryImage,
            display_image: p.display_image,
            featured_image: p.featured_image,
            media_thumb: p.media_thumb,
            listing_type: p.listing_type || "sale",
            featured: p.featured_property === "1" || p.featured_property === 1,
            completion_date: p.completion_date || "",
          }));

          setProperties(transformed);
        }
      } catch (err) {
        setError(err.message || "Failed to load");
      } finally {
        setLoading(false);
        fetchedRef.current = true;
      }
    };

    fetchData();
  }, []);

  // Carousel
  const visibleCount = 3;
  const maxIndex = Math.max(0, properties.length - visibleCount);
  const canPrev = currentIndex > 0;
  const canNext = currentIndex < maxIndex;
  const showNav = properties.length > visibleCount;

  const visibleProperties = useMemo(
    () => properties.slice(currentIndex, currentIndex + visibleCount),
    [properties, currentIndex]
  );

  // Favorites
  const toggleFavorite = useCallback(async (id) => {
    setSavingId(id);
    
    // Optimistic update
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
        toast.success("Removed from favorites", { icon: "💔" });
      } else {
        next.add(id);
        toast.success("Added to favorites!", { icon: "❤️" });
      }
      return next;
    });

    // API call in background (optional)
    try {
      await axios.post(
        `${API_URL}/api/v1/properties/saved/toggle`,
        { property_id: id, type: "wishlist" },
        { withCredentials: true }
      );
    } catch {
      // Silent fail - UI already updated
    }

    setSavingId(null);
  }, []);

  const handleClick = useCallback((property) => {
    router.push(`/properties/${property.slug || property.id}`);
  }, [router]);

  // Loading State
  if (loading) {
    return (
      <section className="bg-gray-50 py-10 px-6">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-xs font-normal tracking-widest text-gray-900 uppercase mb-6">
            Featured Properties
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => <SkeletonCard key={i} />)}
          </div>
        </div>
      </section>
    );
  }

  // Error State
  if (error) {
    return (
      <section className="bg-gray-50 py-10 px-6">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-xs font-normal tracking-widest text-gray-900 uppercase mb-6">
            Featured Properties
          </h2>
          <div className="text-center py-12">
            <Home size={40} className="mx-auto text-gray-400 mb-4" />
            <p className="text-gray-500 mb-4">Unable to load properties</p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-gray-900 text-white rounded-lg text-sm"
            >
              Retry
            </button>
          </div>
        </div>
      </section>
    );
  }

  // Empty State
  if (properties.length === 0) {
    return (
      <section className="bg-gray-50 py-10 px-6">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-xs font-normal tracking-widest text-gray-900 uppercase mb-6">
            Featured Properties
          </h2>
          <div className="text-center py-12">
            <Home size={40} className="mx-auto text-gray-400 mb-4" />
            <p className="text-gray-500">No properties available</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-gray-50 py-10 px-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xs font-normal tracking-widest text-gray-900 uppercase">
            Featured Properties
          </h2>

          {showNav && (
            <div className="flex gap-2">
              <button
                onClick={() => setCurrentIndex((p) => Math.max(0, p - 1))}
                disabled={!canPrev}
                className={`w-9 h-9 rounded-full border border-gray-300 bg-white flex items-center justify-center ${!canPrev ? "opacity-40" : "hover:border-gray-500"}`}
              >
                <ChevronLeft size={18} />
              </button>
              <button
                onClick={() => setCurrentIndex((p) => Math.min(maxIndex, p + 1))}
                disabled={!canNext}
                className={`w-9 h-9 rounded-full border border-gray-300 bg-white flex items-center justify-center ${!canNext ? "opacity-40" : "hover:border-gray-500"}`}
              >
                <ChevronRight size={18} />
              </button>
            </div>
          )}
        </div>

        {/* Properties Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleProperties.map((property) => (
            <PropertyCard
              key={property.id}
              property={property}
              isLiked={favorites.has(property.id)}
              isSaving={savingId === property.id}
              onFavorite={toggleFavorite}
              onClick={handleClick}
            />
          ))}
        </div>

        {/* View All Button */}
        <div className="mt-10 text-center">
          <button
            onClick={() => router.push("/properties")}
            className="px-8 py-3 text-sm border border-transparent hover:border-black rounded-full transition-colors"
          >
            All Properties
          </button>
        </div>
      </div>
    </section>
  );
}