"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import toast from "react-hot-toast";
import {
  Heart,
  RotateCcw,
  ChevronDown,
  Search,
  Loader2,
  ListFilter,
  ImageOff,
} from "lucide-react";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

// ═══════════════════════════════════════════════════════════════════════════════
// UTILITIES
// ═══════════════════════════════════════════════════════════════════════════════

const formatPrice = (value) => {
  if (!value) return "TBA";
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(value);
};

const parseImages = (images) => {
  if (!images) return [];
  if (Array.isArray(images)) return images.filter(Boolean);
  if (typeof images === "string") {
    try {
      return JSON.parse(images);
    } catch {
      return [images];
    }
  }
  return [];
};

// Image URL builder
const getImageUrl = (property) => {
  const img =
    property.image ||
    property.imageurl ||
    property.thumbnail ||
    property.featured_image ||
    property.first_gallery_image ||
    (property.images && property.images[0]) ||
    parseImages(property.property_images)?.[0];

  console.log("Property:", property.property_name, "| Raw image:", img);

  if (!img) return null;

  // Already full URL
  if (img.startsWith("http") || img.startsWith("data:")) return img;

  // Clean path
  let cleanPath = img.replace(/^\/+/, "");

  // Check if already has extension
  const hasExtension = /\.(jpg|jpeg|png|gif|webp|svg)$/i.test(cleanPath);

  // Add .webp if no extension
  if (!hasExtension) {
    cleanPath = `${cleanPath}.webp`;
  }

  let finalUrl = "";

  if (cleanPath.startsWith("uploads/")) {
    finalUrl = `${API_URL}/${cleanPath}`;
  } else if (cleanPath.startsWith("properties/")) {
    finalUrl = `${API_URL}/uploads/${cleanPath}`;
  } else {
    finalUrl = `${API_URL}/uploads/properties/${cleanPath}`;
  }

  console.log("Final Image URL:", finalUrl);
  return finalUrl;
};

// ═══════════════════════════════════════════════════════════════════════════════
// API
// ═══════════════════════════════════════════════════════════════════════════════

const SavedPropertyAPI = {
  toggle: async (propertyId, type = "wishlist") => {
    const { data } = await axios.post(
      `${API_URL}/api/v1/saved-property/toggle`,
      { property_id: propertyId, type },
      { withCredentials: true }
    );
    return data;
  },
  getSaved: async (type = "wishlist") => {
    const { data } = await axios.get(`${API_URL}/api/v1/saved-property`, {
      params: { type },
      withCredentials: true,
    });
    return data;
  },
};

// ═══════════════════════════════════════════════════════════════════════════════
// HOOKS
// ═══════════════════════════════════════════════════════════════════════════════

const useFavorites = () => {
  const [favorites, setFavorites] = useState(new Set());
  const [savingId, setSavingId] = useState(null);

  useEffect(() => {
    const loadSaved = async () => {
      try {
        const res = await SavedPropertyAPI.getSaved();
        if (res.success && res.properties) {
          setFavorites(new Set(res.properties.map((p) => p.property_id)));
        }
      } catch (e) {
        console.error(e);
      }
    };
    loadSaved();
  }, []);

  const toggleFavorite = useCallback(async (propertyId) => {
    setSavingId(propertyId);
    try {
      const res = await SavedPropertyAPI.toggle(propertyId);
      if (res.success) {
        setFavorites((prev) => {
          const next = new Set(prev);
          if (res.action === "added" || res.is_saved) next.add(propertyId);
          else next.delete(propertyId);
          return next;
        });
        toast.success(res.action === "added" ? "Added to favorites" : "Removed from favorites");
      }
    } catch (e) {
      toast.error("Please login to save properties");
    } finally {
      setSavingId(null);
    }
  }, []);

  return { favorites, savingId, toggleFavorite, isFavorite: (id) => favorites.has(id) };
};

const useProperties = () => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProperties = async () => {
      try {
        console.log("Fetching from:", `${API_URL}/api/v1/properties`);
        
        const { data } = await axios.get(`${API_URL}/api/v1/properties`, {
          params: { status: 1, limit: 50 },
          withCredentials: true,
        });

        console.log("API Response:", data);

        if (data.success) {
          const listings = data.listings || data.data || data.properties || [];
          console.log("Properties found:", listings.length);
          
          // Log first property's image fields
          if (listings[0]) {
            console.log("First property all fields:", listings[0]);
          }
          
          setProperties(listings);
        }
      } catch (error) {
        console.error("Error:", error);
        toast.error("Failed to load properties");
      } finally {
        setLoading(false);
      }
    };

    fetchProperties();
  }, []);

  return { properties, loading };
};

// ═══════════════════════════════════════════════════════════════════════════════
// UI COMPONENTS
// ═══════════════════════════════════════════════════════════════════════════════

const FilterDropdown = ({ label }) => (
  <button className="flex items-center justify-between w-full md:w-32 px-3 py-2.5 text-sm text-gray-600 bg-white border border-gray-200 rounded-md hover:border-gray-400 transition-colors">
    <span>{label}</span>
    <ChevronDown size={16} className="text-gray-400" />
  </button>
);

const SearchBar = () => (
  <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 mb-10">
    <div className="flex flex-col lg:flex-row gap-4">
      <div className="flex-grow relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search className="h-5 w-5 text-gray-400" />
        </div>
        <input
          type="text"
          className="block w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-md bg-white placeholder-gray-400 focus:outline-none focus:border-black sm:text-sm"
          placeholder="Enter project name or location"
        />
      </div>

      <div className="flex flex-wrap gap-2 md:gap-4">
        <FilterDropdown label="Select Price" />
        <FilterDropdown label="Type" />
        <FilterDropdown label="Bedroom" />
        <button className="bg-black text-white px-8 py-2.5 rounded-full text-sm font-medium hover:bg-gray-800 transition-colors">
          Search
        </button>
      </div>
    </div>
  </div>
);

const PropertyCard = ({ property, isLiked, isSaving, onFavoriteClick, onClick }) => {
  const [imageUrl, setImageUrl] = useState(getImageUrl(property));
  const [imgLoading, setImgLoading] = useState(!!imageUrl);
  const [imgError, setImgError] = useState(false);
  const [triedExtensions, setTriedExtensions] = useState([]);

  const location = property.location || property.community || "Location TBA";
  const price = property.ask_to_price === "1" ? "Price on Request" : `AED ${formatPrice(property.price)}`;

  // Try different extensions if image fails
  const tryNextExtension = () => {
    const extensions = [".webp", ".jpg", ".jpeg", ".png"];
    const img =
      property.image ||
      property.imageurl ||
      property.thumbnail ||
      property.featured_image ||
      (property.images && property.images[0]);

    if (!img) {
      setImgError(true);
      setImgLoading(false);
      return;
    }

    const nextExt = extensions.find((ext) => !triedExtensions.includes(ext));

    if (nextExt) {
      const cleanPath = img.replace(/^\/+/, "").replace(/\.(jpg|jpeg|png|gif|webp|svg)$/i, "");
      const newUrl = `${API_URL}/uploads/properties/${cleanPath}${nextExt}`;
      console.log("Trying extension:", nextExt, "URL:", newUrl);
      setTriedExtensions([...triedExtensions, nextExt]);
      setImageUrl(newUrl);
      setImgLoading(true);
    } else {
      setImgError(true);
      setImgLoading(false);
    }
  };

  return (
    <div
      className="group bg-white rounded-lg overflow-hidden border border-gray-100 hover:shadow-lg transition-all cursor-pointer flex flex-col h-full"
      onClick={() => onClick(property)}
    >
      {/* Image */}
      <div className="relative h-64 bg-gray-100">
        {/* Loading */}
        {imgLoading && imageUrl && (
          <div className="absolute inset-0 flex items-center justify-center">
            <Loader2 size={24} className="text-gray-400 animate-spin" />
          </div>
        )}

        {/* No Image or Error */}
        {(!imageUrl || imgError) && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-100">
            <ImageOff size={32} className="text-gray-300 mb-2" />
            <span className="text-xs text-gray-400">No Image</span>
          </div>
        )}

        {/* Image */}
        {imageUrl && !imgError && (
          <img
            src={imageUrl}
            alt={property.property_name || "Property"}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            style={{ opacity: imgLoading ? 0 : 1 }}
            onLoad={() => {
              console.log("✅ Image loaded:", imageUrl);
              setImgLoading(false);
            }}
            onError={() => {
              console.log("❌ Image failed:", imageUrl);
              tryNextExtension();
            }}
          />
        )}

        {/* Compare Button */}
        <div className="absolute top-3 right-3">
          <button
            className="p-2 bg-white/90 rounded-full shadow-sm hover:bg-white transition-colors"
            onClick={(e) => e.stopPropagation()}
          >
            <RotateCcw size={16} className="text-gray-700" />
          </button>
        </div>

        {/* Dots */}
        <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full bg-white shadow-sm"></div>
          <div className="w-1.5 h-1.5 rounded-full bg-white/50 shadow-sm"></div>
          <div className="w-1.5 h-1.5 rounded-full bg-white/50 shadow-sm"></div>
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div className="mb-4">
          <h3 className="text-lg font-medium text-gray-900 mb-1 line-clamp-1">
            {property.property_name || property.title}
          </h3>
          <p className="text-xs text-gray-500 mb-3 truncate">{location}</p>
          <p className="text-xs text-gray-500">
            Start Price - <span className="font-semibold text-gray-900 ml-1">{price}</span>
          </p>
        </div>

        {/* Favorite */}
        <div className="flex justify-end items-center mt-auto">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onFavoriteClick(property.id);
            }}
            disabled={isSaving}
            className="p-1 rounded-full hover:bg-gray-50 transition-colors"
          >
            {isSaving ? (
              <Loader2 size={20} className="animate-spin text-gray-400" />
            ) : (
              <Heart
                size={20}
                className={isLiked ? "fill-gray-900 text-gray-900" : "text-gray-400 hover:text-gray-600"}
              />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN PAGE
// ═══════════════════════════════════════════════════════════════════════════════

export default function PropertiesPage() {
  const router = useRouter();
  const { properties, loading } = useProperties();
  const { savingId, toggleFavorite, isFavorite } = useFavorites();

  const handlePropertyClick = (property) => {
    const slug = property.slug || property.property_slug || property.id;
    router.push(`/properties/${slug}`);
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Navbar />

      <main className="flex-grow">
        <div className="max-w-[1400px] mx-auto px-4 md:px-8 py-8 md:py-12">
          <SearchBar />

          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
            <h1 className="text-xl md:text-2xl font-serif text-gray-900 uppercase tracking-wide">
              ALL PROPERTIES FOR SALE
            </h1>
            <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-md text-sm text-gray-600 hover:border-gray-400">
              <span>Sort by</span>
              <ListFilter size={14} />
            </button>
          </div>

          {/* Grid */}
          {loading ? (
            <div className="min-h-[400px] flex flex-col items-center justify-center">
              <Loader2 className="w-10 h-10 text-gray-300 animate-spin mb-4" />
              <p className="text-gray-500 text-sm">Finding properties...</p>
            </div>
          ) : properties.length === 0 ? (
            <div className="text-center py-20 bg-gray-50 rounded-lg">
              <p className="text-gray-500">No properties found.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              {properties.map((property) => (
                <PropertyCard
                  key={property.id}
                  property={property}
                  isLiked={isFavorite(property.id)}
                  isSaving={savingId === property.id}
                  onFavoriteClick={toggleFavorite}
                  onClick={handlePropertyClick}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}