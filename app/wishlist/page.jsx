"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import axios from "axios";
import toast from "react-hot-toast";
import {
  Heart,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Loader2,
  MapPin,
} from "lucide-react";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const FALLBACK_IMAGE = "https://via.placeholder.com/800x600?text=No+Image";

const utils = {
  formatPrice: (value) => {
    if (!value) return "Price on Request";
    return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(value);
  },

  parseImages: (images) => {
    if (!images) return [];
    if (Array.isArray(images)) return images.filter(Boolean);
    if (typeof images === "string") {
      try {
        const parsed = JSON.parse(images);
        return Array.isArray(parsed) ? parsed.filter(Boolean) : [];
      } catch {
        return images.trim() ? [images] : [];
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
      property.images?.[0] ||
      utils.parseImages(property.property_images)?.[0];

    if (!imagePath) return FALLBACK_IMAGE;

    if (/^https?:\/\//i.test(imagePath)) {
      return imagePath;
    }

    const cleanPath = imagePath.replace(/^\/+/, "");
    const baseUrl = API_URL.replace(/\/api\/v1\/?$/, "");
    return `${baseUrl}/${cleanPath}`;
  },
};

const useAuth = () => {
  const [state, setState] = useState({ isAuthenticated: false, user: null, loading: true });

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const { data } = await axios.get(`${API_URL}/api/v1/users/profile`, { withCredentials: true });
        if (data.success && data.user) {
          setState({ isAuthenticated: true, user: data.user, loading: false });
        } else {
          setState({ isAuthenticated: false, user: null, loading: false });
        }
      } catch (error) {
        setState({ isAuthenticated: false, user: null, loading: false });
      }
    };
    checkAuth();
  }, []);
  return state;
};

const useWishlist = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState(null);

  const fetchWishlist = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await axios.get(`${API_URL}/api/v1/saved-property`, {
        params: { type: "wishlist" },
        withCredentials: true,
      });
      
      if (data.success) {
        setItems(data.properties || []);
      }
    } catch (error) {
      if (error.response?.status !== 404) {
        toast.error("Failed to load wishlist");
      }
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const removeItem = useCallback(async (propertyId) => {
    setRemovingId(propertyId);
    try {
      const { data } = await axios.post(
        `${API_URL}/api/v1/saved-property/toggle`,
        { property_id: propertyId, type: "wishlist" },
        { withCredentials: true }
      );
      if (data.success && data.action === "removed") {
        setItems((prev) => prev.filter((item) => item.property_id !== propertyId));
        toast.success("Removed from favorites");
        window.dispatchEvent(new CustomEvent("wishlistUpdated"));
      }
    } catch (error) {
      toast.error("Failed to remove item");
    } finally {
      setRemovingId(null);
    }
  }, []);

  useEffect(() => { fetchWishlist(); }, [fetchWishlist]);

  return { items, loading, removingId, removeItem, refetch: fetchWishlist };
};

const Sidebar = ({ isAuthenticated, onLogout, router }) => {
  const menuItems = [
    { name: "Dashboard", href: "/dashboard", active: false },
    { name: "Liked Property", href: "/wishlist", active: true },
  ];

  return (
    <div className="w-full md:w-64 flex-shrink-0 md:border-r border-gray-100 pr-0 md:pr-8">
      <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-6">Dashboard</h3>
      <nav className="space-y-1">
        {menuItems.map((item) => (
          <button
            key={item.name}
            onClick={() => router.push(item.href)}
            className={`w-full text-left px-4 py-3 text-sm font-medium transition-all rounded-r-sm
              ${item.active 
                ? "border-l-2 border-black bg-white shadow-sm text-black" 
                : "border-l-2 border-transparent text-gray-500 hover:text-black hover:bg-white/50"
              }`}
          >
            {item.name}
          </button>
        ))}
        
        {isAuthenticated ? (
          <button
            onClick={onLogout}
            className="w-full text-left px-4 py-3 text-sm font-medium text-gray-500 hover:text-red-600 transition-colors border-l-2 border-transparent mt-4"
          >
            Log out
          </button>
        ) : (
          <button
            onClick={() => router.push('/login')}
            className="w-full text-left px-4 py-3 text-sm font-medium text-gray-500 hover:text-black transition-colors border-l-2 border-transparent mt-4"
          >
            Log in
          </button>
        )}
      </nav>
    </div>
  );
};

const PropertyCard = ({ item, onRemove, isRemoving, onClick }) => {
  const finalImageUrl = utils.buildImageUrl(item);

  return (
    <div className="group bg-white rounded-lg overflow-hidden border border-gray-200 hover:shadow-md transition-shadow">
      <div className="relative h-64 bg-gray-100 overflow-hidden cursor-pointer" onClick={() => onClick(item)}>
        <Image
          src={finalImageUrl}
          alt={item.title || "Property"}
          fill
          className="object-cover transition-transform duration-700 group-hover:scale-105"
          unoptimized={true}
          onError={(e) => {
            e.currentTarget.src = FALLBACK_IMAGE;
          }}
        />
        
        <button className="absolute left-2 top-1/2 -translate-y-1/2 p-1.5 bg-white/80 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white z-10">
          <ChevronLeft size={16} />
        </button>
        <button className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 bg-white/80 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white z-10">
          <ChevronRight size={16} />
        </button>

        <button className="absolute top-3 right-3 p-2 bg-white rounded-full shadow-sm hover:bg-gray-100 transition-colors z-10">
          <RotateCcw size={16} className="text-gray-600" />
        </button>

        <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5 z-10">
          <div className="w-1.5 h-1.5 rounded-full bg-white"></div>
          <div className="w-1.5 h-1.5 rounded-full bg-white/50"></div>
          <div className="w-1.5 h-1.5 rounded-full bg-white/50"></div>
        </div>
      </div>

      <div className="p-4 flex justify-between items-start">
        <div className="flex-1 min-w-0 pr-4 cursor-pointer" onClick={() => onClick(item)}>
          <h3 className="text-base font-semibold text-gray-900 truncate mb-1">
            {item.title || "Untitled Property"}
          </h3>
          <p className="text-xs text-gray-500 mb-3 truncate flex items-center gap-1">
            <MapPin size={12} />
            {item.location || item.community || "Location TBA"}
          </p>
          <p className="text-xs text-gray-500">
            Start Price - <span className="font-medium text-gray-900">AED {item.price ? item.price.toLocaleString() : "TBA"}</span>
          </p>
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onRemove(item.property_id);
          }}
          disabled={isRemoving}
          className="mt-1 flex-shrink-0 focus:outline-none hover:scale-110 transition-transform"
        >
          {isRemoving ? (
            <Loader2 size={20} className="animate-spin text-gray-400" />
          ) : (
            <Heart size={20} className="fill-[#1a2b4b] text-[#1a2b4b]" />
          )}
        </button>
      </div>
    </div>
  );
};

export default function WishlistPage() {
  const router = useRouter();
  const auth = useAuth();
  const { items, loading, removingId, removeItem } = useWishlist();

  const handleLogout = async () => {
    try {
      await axios.post(`${API_URL}/api/v1/users/logout`, {}, { withCredentials: true });
      toast.success("Logged out successfully");
      router.push("/login");
    } catch {
      router.push("/login");
    }
  };

  const handleItemClick = (item) => {
    router.push(`/properties/${item.property_id}`);
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />

      <div 
        className="flex-grow pt-8 pb-16 px-4 md:px-8"
        style={{ backgroundColor: 'rgb(245, 245, 245)' }}
      >
        <div className="max-w-[1400px] mx-auto">
          <div className="flex flex-col md:flex-row gap-8">
            
            <Sidebar 
              isAuthenticated={auth.isAuthenticated} 
              onLogout={handleLogout} 
              router={router} 
            />

            <main className="flex-1">
              <div className="mb-8">
                <h1 className="text-3xl font-serif font-medium text-gray-900 mb-2">
                  Favorite Properties
                </h1>
                <p className="text-sm text-gray-500">
                  Properties you liked
                </p>
              </div>

              {loading ? (
                <div className="h-64 flex items-center justify-center">
                  <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
                </div>
              ) : items.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-lg border border-gray-200 shadow-sm">
                  <Heart className="w-12 h-12 mx-auto text-gray-300 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900">No favorites yet</h3>
                  <p className="text-gray-500 mb-6">Browse properties and click the heart icon to save them.</p>
                  <button 
                    onClick={() => router.push('/properties')}
                    className="px-6 py-2.5 bg-black text-white text-sm font-medium rounded-full hover:bg-gray-800 transition-colors"
                  >
                    Browse Properties
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {items.map((item) => (
                    <PropertyCard
                      key={item.id}
                      item={item}
                      isRemoving={removingId === item.property_id}
                      onRemove={removeItem}
                      onClick={handleItemClick}
                    />
                  ))}
                </div>
              )}
            </main>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}