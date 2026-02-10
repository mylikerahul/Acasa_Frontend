"use client";

import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { Search, ChevronDown, Heart, Loader2, MapPin } from "lucide-react";
import Navbar from "../components/Navbar"; // Adjust path as needed
import Footer from "../components/Footer"; // Adjust path as needed

// Helper to construct image URLs
const getImageUrl = (path) => {
  if (!path) return "https://images.unsplash.com/photo-1600596542815-e329d4774323?q=80&w=800&auto=format&fit=crop"; // Fallback
  if (path.startsWith("http")) return path;
  // If backend returns relative path, append API URL base
  return `${process.env.NEXT_PUBLIC_API_URL}/${path.startsWith("/") ? path.slice(1) : path}`;
};

export default function PropertiesPage() {
  // --- STATE ---
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [liked, setLiked] = useState({}); // Local state for heart icon toggles

  // --- API CONFIG ---
  // Ensure this points to your backend base URL (e.g., http://localhost:8080)
  const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;
  const ENDPOINT = `${API_BASE_URL}/api/v1/uae-properties`; 

  // --- FETCH DATA ---
  const fetchProperties = useCallback(async (search = "") => {
    if (!API_BASE_URL) {
      setError("API URL is not configured.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Axios automatically handles query string serialization
      const response = await axios.get(ENDPOINT, {
        params: {
          search: search || undefined, // Only send if not empty
          is_active: true // Ensure we only get active listings
        }
      });

      const data = response.data;

      // Handle various backend response structures
      let propertyList = [];
      if (Array.isArray(data)) {
        propertyList = data;
      } else if (data.data && Array.isArray(data.data)) {
        propertyList = data.data;
      } else if (data.listings && Array.isArray(data.listings)) {
        propertyList = data.listings;
      }

      setProperties(propertyList);

    } catch (err) {
      setError("Unable to load properties. Please try again later.");
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL, ENDPOINT]);

  // --- INITIAL LOAD ---
  useEffect(() => {
    fetchProperties();
  }, [fetchProperties]);

  // --- HANDLERS ---
  const handleSearch = (e) => {
    const query = e.target.value;
    setSearchQuery(query);

    // Debounce search
    const timeoutId = setTimeout(() => {
      fetchProperties(query);
    }, 500);

    return () => clearTimeout(timeoutId);
  };

  const toggleLike = (e, id) => {
    e.stopPropagation();
    setLiked((prev) => ({ ...prev, [id]: !prev[id] }));
    // Future: Add axios.post call here to save favorite to user profile
  };

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Breadcrumb */}
      <div className="max-w-[1400px] mx-auto px-6 pt-8 pb-4">
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <a href="/" className="hover:text-gray-900">Home</a>
          <span>›</span>
          <span className="text-gray-900">Properties for Sale in UAE</span>
        </div>
      </div>

      {/* Title Section */}
      <div className="max-w-[1400px] mx-auto px-6 pb-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h1 className="text-4xl font-light text-gray-900 mb-3 tracking-tight" style={{ fontFamily: 'Georgia, serif' }}>
              Properties for Sale in UAE
            </h1>
            <p className="text-xs tracking-[0.2em] text-gray-500 uppercase">
              VIEWING {loading ? "..." : properties.length} LISTINGS
            </p>
          </div>

          <div className="relative w-full md:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="SEARCH"
              value={searchQuery}
              onChange={handleSearch}
              className="w-full pl-12 pr-4 py-3 border border-gray-300 text-sm focus:outline-none focus:border-gray-500 transition-colors uppercase placeholder:text-gray-400"
            />
          </div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="border-y border-gray-200 bg-gray-50 sticky top-0 z-10">
        <div className="max-w-[1400px] mx-auto px-6 py-4 flex items-center justify-between overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-8 min-w-max">
            <div className="flex items-center gap-3 cursor-pointer group">
              <span className="text-xs tracking-[0.15em] uppercase text-gray-700">EXCLUSIVE</span>
              <div className="w-11 h-6 bg-gray-300 rounded-full relative">
                <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full shadow transition-all group-hover:left-6"></div>
              </div>
            </div>

            {["TYPE", "PRICE", "BEDS", "SIZE"].map((filter) => (
              <button key={filter} className="flex items-center gap-2 text-xs tracking-[0.15em] uppercase text-gray-700 hover:text-gray-900">
                {filter} <ChevronDown size={14} />
              </button>
            ))}

            <button className="flex items-center gap-2 text-xs tracking-[0.15em] uppercase text-gray-700 hover:text-gray-900 pl-8 border-l border-gray-300">
              FILTERS <ChevronDown size={14} />
            </button>
          </div>

          <div className="flex items-center gap-2 min-w-max ml-8">
            <span className="text-xs tracking-[0.15em] uppercase text-gray-500">SORT BY</span>
            <button className="flex items-center gap-2 text-xs tracking-[0.15em] uppercase text-gray-900 font-medium">
              PRICE (HIGH) <ChevronDown size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid Area */}
      <main className="max-w-[1400px] mx-auto px-6 py-12 min-h-[50vh]">
        
        {loading && (
          <div className="flex justify-center items-center h-64">
            <Loader2 className="animate-spin text-gray-400" size={40} />
          </div>
        )}

        {error && (
          <div className="text-center py-20">
            <p className="text-red-500 mb-2">{error}</p>
            <button 
              onClick={() => fetchProperties()} 
              className="text-xs underline uppercase tracking-widest"
            >
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && properties.length === 0 && (
          <div className="text-center py-20 text-gray-400">
            <p className="text-lg font-light">No properties found.</p>
            <button 
              onClick={() => { setSearchQuery(""); fetchProperties(""); }}
              className="mt-4 text-xs underline uppercase tracking-widest hover:text-gray-900"
            >
              Clear Filters
            </button>
          </div>
        )}

        {/* Property Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {properties.map((property) => (
            <div key={property._id || property.id} className="group cursor-pointer">
              
              {/* Image Container */}
              <div className="relative aspect-[4/3] overflow-hidden mb-5 bg-gray-100">
                <img
                  src={getImageUrl(property.featured_image || property.image)}
                  alt={property.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  loading="lazy"
                />
                
                {/* Like Button */}
                <button
                  onClick={(e) => toggleLike(e, property._id || property.id)}
                  className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/90 hover:bg-white flex items-center justify-center shadow-sm transition-all hover:scale-110"
                >
                  <Heart
                    size={18}
                    className={`transition-colors duration-300 ${
                      liked[property._id || property.id] ? "fill-red-500 text-red-500" : "text-gray-700"
                    }`}
                  />
                </button>
              </div>

              {/* Badges/Tags */}
              <div className="flex flex-wrap gap-2 mb-4">
                {property.property_type && (
                  <span className="px-3 py-1 border border-gray-300 text-[10px] tracking-[0.15em] uppercase text-gray-700">
                    {property.property_type}
                  </span>
                )}
                
                <span className={`px-3 py-1 text-[10px] tracking-[0.15em] uppercase ${
                  property.is_exclusive || property.status === "EXCLUSIVE"
                    ? "bg-gray-900 text-white border border-gray-900"
                    : "border border-gray-300 text-gray-700"
                }`}>
                  {property.listing_status || property.status || "SALE"}
                </span>

                {(property.is_exclusive || property.exclusive) && (
                  <span className="px-3 py-1 bg-gray-900 text-white text-[10px] tracking-[0.15em] uppercase">
                    EXCLUSIVE
                  </span>
                )}
              </div>

              {/* Title */}
              <h3 className="text-lg font-light text-gray-900 mb-4 leading-snug group-hover:text-gray-600 transition-colors" style={{ fontFamily: 'Georgia, serif' }}>
                {property.title}
              </h3>

              {/* Specs */}
              <div className="flex items-center gap-3 text-sm text-gray-600 mb-5">
                {(property.beds || property.bedrooms) > 0 && (
                  <>
                    <span>{property.beds || property.bedrooms} Bedrooms</span>
                    <span className="w-1 h-1 rounded-full bg-gray-400"></span>
                  </>
                )}
                {(property.baths || property.bathrooms) > 0 && (
                  <>
                    <span>{property.baths || property.bathrooms} Bathrooms</span>
                    <span className="w-1 h-1 rounded-full bg-gray-400"></span>
                  </>
                )}
                <span>{Number(property.area || 0).toLocaleString()} SQ.FT.</span>
              </div>

              {/* Price */}
              <div className="pt-5 border-t border-gray-200">
                <p className="text-[10px] tracking-[0.2em] uppercase text-gray-500 mb-2">PRICE</p>
                <p className="text-xl font-medium text-gray-900">
                  {property.currency || "AED"} {property.price ? Number(property.price).toLocaleString() : "On Request"}
                </p>
              </div>
            </div>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
}