"use client";

import { useEffect, useState, useCallback, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import axios from "axios";
import toast from "react-hot-toast";
import {
  Heart,
  RotateCcw,
  ChevronDown,
  Search,
  Loader2,
  MapPin,
  ListFilter
} from "lucide-react";

import Navbar from "../components/Navbar"; 
import Footer from "../components/Footer";

// ═══════════════════════════════════════════════════════════════════════════════
// CONSTANTS & CONFIG
// ═══════════════════════════════════════════════════════════════════════════════

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const FALLBACK_IMAGE = "https://via.placeholder.com/800x600?text=No+Image";

// ═══════════════════════════════════════════════════════════════════════════════
// UTILITIES
// ═══════════════════════════════════════════════════════════════════════════════

const utils = {
  formatPrice: (value) => {
    if (!value) return "TBA";
    return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(value);
  },

  parseImages: (images) => {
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
  },

  buildImageUrl: (property) => {
    const imagePath =
      property.image || 
      property.thumbnail ||
      property.featured_image ||
      property.first_gallery_image ||
      (property.images && property.images[0]) ||
      utils.parseImages(property.property_images)?.[0];

    if (!imagePath) return FALLBACK_IMAGE;
    if (/^https?:\/\//i.test(imagePath)) return imagePath;

    const cleanPath = imagePath.replace(/^\/+/, "");
    const baseUrl = API_URL.replace(/\/api\/v1\/?$/, ""); 
    return `${baseUrl}/${cleanPath}`;
  },
};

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
  }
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
          setFavorites(new Set(res.properties.map(p => p.property_id)));
        }
      } catch (e) { console.error(e); }
    };
    loadSaved();
  }, []);

  const toggleFavorite = useCallback(async (propertyId) => {
    setSavingId(propertyId);
    try {
      const res = await SavedPropertyAPI.toggle(propertyId);
      if (res.success) {
        setFavorites(prev => {
          const next = new Set(prev);
          if (res.action === 'added' || res.is_saved) next.add(propertyId);
          else next.delete(propertyId);
          return next;
        });
        toast.success(res.action === 'added' ? "Added to favorites" : "Removed from favorites");
      }
    } catch (e) {
      toast.error("Please login to save properties");
    } finally {
      setSavingId(null);
    }
  }, []);

  return { favorites, savingId, toggleFavorite, isFavorite: (id) => favorites.has(id) };
};

const useOffPlanProperties = () => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchProperties = useCallback(async () => {
    setLoading(true);
    try {
      // ✅ Fetching Projects (Off Plan) instead of Properties
      const { data } = await axios.get(`${API_URL}/api/v1/projects`, {
        params: { status: 1, limit: 50 }, 
        withCredentials: true,
      });
      if (data.success) {
        // Mapping project fields to common property structure
        const mappedProperties = (data.listings || []).map(p => ({
          id: p.id,
          property_name: p.ProjectName || p.title,
          location: p.community || p.location,
          price: p.price,
          image: p.featured_image,
          slug: p.slug,
          ask_to_price: p.ask_to_price,
          // Add other specific fields if needed
        }));
        setProperties(mappedProperties);
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to load off-plan properties");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchProperties(); }, [fetchProperties]);

  return { properties, loading };
};

// ═══════════════════════════════════════════════════════════════════════════════
// UI COMPONENTS (SAME AS PROPERTIES PAGE)
// ═══════════════════════════════════════════════════════════════════════════════

const FilterDropdown = ({ label }) => (
  <div className="relative group">
    <button className="flex items-center justify-between w-full md:w-32 px-3 py-2.5 text-sm text-gray-600 bg-white border border-gray-200 rounded-md hover:border-gray-400 transition-colors">
      <span>{label}</span>
      <ChevronDown size={16} className="text-gray-400" />
    </button>
  </div>
);

const SearchBar = () => {
  return (
    <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 mb-10">
      <div className="flex flex-col lg:flex-row gap-4">
        <div className="flex-grow relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-md leading-5 bg-white placeholder-gray-400 focus:outline-none focus:placeholder-gray-500 focus:border-black focus:ring-0 sm:text-sm transition-colors"
            placeholder="Enter project name or location"
          />
        </div>

        <div className="flex flex-wrap gap-2 md:gap-4">
          <FilterDropdown label="Select Price" />
          <FilterDropdown label="Type" />
          <FilterDropdown label="Bedroom" />
          
          <button className="bg-black text-white px-8 py-2.5 rounded-full text-sm font-medium hover:bg-gray-800 transition-colors flex items-center justify-center min-w-[100px]">
            Search
          </button>
        </div>
      </div>
    </div>
  );
};

const PropertyCard = ({ property, isLiked, isSaving, onFavoriteClick, onClick }) => {
  const imageUrl = utils.buildImageUrl(property);
  const location = property.location || property.community || "Location TBA";
  const price = property.ask_to_price === "1" ? "Price on Request" : `AED ${utils.formatPrice(property.price)}`;

  return (
    <div 
      className="group bg-white rounded-lg overflow-hidden border border-gray-100 hover:shadow-lg transition-all duration-300 cursor-pointer flex flex-col h-full"
      onClick={() => onClick(property)}
    >
      <div className="relative h-64 overflow-hidden bg-gray-100">
        <Image
          src={imageUrl}
          alt={property.property_name || "Property"}
          fill
          className="object-cover transition-transform duration-700 group-hover:scale-110"
          unoptimized={true}
        />
        
        <div className="absolute top-3 right-3 flex gap-2">
           <button 
             className="p-2 bg-white/90 backdrop-blur-sm rounded-full shadow-sm hover:bg-white transition-colors"
             onClick={(e) => { e.stopPropagation(); }}
           >
             <RotateCcw size={16} className="text-gray-700" />
           </button>
        </div>

        <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5 pointer-events-none">
          <div className="w-1.5 h-1.5 rounded-full bg-white shadow-sm"></div>
          <div className="w-1.5 h-1.5 rounded-full bg-white/50 shadow-sm"></div>
          <div className="w-1.5 h-1.5 rounded-full bg-white/50 shadow-sm"></div>
          <div className="w-1.5 h-1.5 rounded-full bg-white/50 shadow-sm"></div>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between">
        <div className="mb-4">
          <h3 className="text-lg font-medium text-gray-900 mb-1 line-clamp-1">
            {property.property_name || property.title}
          </h3>
          
          <p className="text-xs text-gray-500 mb-3 truncate">
            {location}
          </p>

          <p className="text-xs text-gray-500">
            Start Price - <span className="font-semibold text-gray-900 ml-1">{price}</span>
          </p>
        </div>

        <div className="flex justify-end items-center mt-auto">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onFavoriteClick(property.id);
            }}
            disabled={isSaving}
            className="p-1 rounded-full hover:bg-gray-50 transition-colors focus:outline-none"
          >
            {isSaving ? (
              <Loader2 size={20} className="animate-spin text-gray-400" />
            ) : (
              <Heart 
                size={20} 
                className={`transition-colors ${isLiked ? "fill-[#1a2b4b] text-[#1a2b4b]" : "text-gray-400 hover:text-gray-600"}`} 
              />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN PAGE - OFF PLAN
// ═══════════════════════════════════════════════════════════════════════════════

export default function OffPlanPage() {
  const router = useRouter();
  const { properties, loading } = useOffPlanProperties();
  const { favorites, savingId, toggleFavorite, isFavorite } = useFavorites();

  const handlePropertyClick = (property) => {
    // Note: Off-plan properties route to /projects usually
    const slug = property.slug || property.id;
    router.push(`/projects/${slug}`);
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Navbar />

      <main className="flex-grow">
        <div className="max-w-[1400px] mx-auto px-4 md:px-8 py-8 md:py-12">
          
          <SearchBar />

          <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
            <h1 className="text-xl md:text-2xl font-serif text-gray-900 uppercase tracking-wide">
              OFF PLAN PROPERTIES FOR SALE
            </h1>
            
            <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-md text-sm text-gray-600 hover:border-gray-400 transition-colors">
              <span>Sort by</span>
              <ListFilter size={14} />
            </button>
          </div>

          {loading ? (
            <div className="min-h-[400px] flex flex-col items-center justify-center">
              <Loader2 className="w-10 h-10 text-gray-300 animate-spin mb-4" />
              <p className="text-gray-500 text-sm">Loading off-plan projects...</p>
            </div>
          ) : properties.length === 0 ? (
            <div className="text-center py-20 bg-gray-50 rounded-lg">
              <p className="text-gray-500">No off-plan properties found.</p>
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