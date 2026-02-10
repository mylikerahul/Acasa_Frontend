"use client";

import { useState, useEffect, useCallback, memo } from "react";
import Link from "next/link";
import {
  Search,
  Loader2,
  Trash2,
  Edit3,
  Plus,
  MapPin,
  Star,
  RefreshCw,
  ExternalLink,
  ImageIcon,
} from "lucide-react";
import { Toaster, toast } from "react-hot-toast";

import {
  getAdminToken,
  isAdminTokenValid,
  getAdminUser,
} from "../../../utils/auth"; // Path check kar lena

import AdminNavbar from "../../admin/dashboard/header/DashboardNavbar"; // Path check kar lena

// --- CONFIGURATION ---
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;
// Yahan humne endpoint change kar diya hai UAE properties ke liye
const ENDPOINT_PREFIX = "/api/v1/uae-properties"; 

// ============================================
// UTILS
// ============================================

const getImageUrl = (imagePath) => {
  if (!imagePath) return null;
  if (imagePath.startsWith("http")) return imagePath;
  const cleanPath = imagePath.startsWith("/") ? imagePath.slice(1) : imagePath;
  return `${API_BASE_URL}/${cleanPath}`; 
};

const formatPrice = (price) => {
  if (!price || isNaN(price)) return "Price on request";
  return new Intl.NumberFormat("en-AE", {
    style: "currency",
    currency: "AED",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
};

const STATUS_COLORS = {
  "SALE": "bg-blue-100 text-blue-700 border border-blue-200",
  "RENT": "bg-purple-100 text-purple-700 border border-purple-200",
  "EXCLUSIVE": "bg-black text-white border border-gray-800",
};

// ============================================
// COMPONENT: Property Row
// ============================================

const PropertyRow = memo(({ property, isSelected, onToggleSelect, onDelete, deleteLoading }) => {
  return (
    <tr className="border-b border-gray-200 hover:bg-gray-50 transition-colors group">
      <td className="px-4 py-3">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={() => onToggleSelect(property._id || property.id)}
          className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
        />
      </td>
      
      {/* Image & ID */}
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="w-16 h-12 rounded-lg bg-gray-100 overflow-hidden border border-gray-200 relative">
            {property.featured_image ? (
              <img 
                src={getImageUrl(property.featured_image)} 
                alt="" 
                className="w-full h-full object-cover"
                loading="lazy"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-400">
                <ImageIcon size={16} />
              </div>
            )}
          </div>
          <div>
            {/* Backend might return _id or id */}
            <span className="text-[10px] font-mono text-gray-400 block max-w-[80px] truncate">
              #{property._id || property.id}
            </span>
            <div className="flex items-center gap-1 mt-1">
              {property.is_exclusive && (
                <span className="text-[10px] px-1.5 py-0.5 rounded-full font-bold bg-black text-white">
                  EXCL
                </span>
              )}
               <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium uppercase border ${property.listing_status === 'SALE' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-orange-50 text-orange-700 border-orange-200'}`}>
                {property.listing_status || "SALE"}
              </span>
            </div>
          </div>
        </div>
      </td>

      {/* Name & Location */}
      <td className="px-4 py-3">
        <Link 
          href={`/admin/uae-properties/edit/${property._id || property.id}`}
          className="text-sm font-medium text-gray-900 hover:text-blue-600 transition-colors line-clamp-1"
        >
          {property.title}
        </Link>
        <div className="flex items-center gap-1 text-xs text-gray-500 mt-0.5">
          <MapPin size={12} />
          {/* Adjust based on your backend location object */}
          <span className="line-clamp-1">
            {property.location?.city || property.city || "Dubai"}, {property.location?.community || property.community}
          </span>
        </div>
      </td>

      {/* Stats */}
      <td className="px-4 py-3">
        <div className="flex flex-col gap-1">
          <span className="text-sm font-semibold text-gray-900">{formatPrice(property.price)}</span>
          <div className="flex items-center gap-3 text-xs text-gray-500">
            <span>{property.bedrooms || 0} Beds</span>
            <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
            <span>{property.bathrooms || 0} Bath</span>
          </div>
        </div>
      </td>

      {/* Type */}
      <td className="px-4 py-3">
        <span className="inline-flex items-center px-2.5 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800 border border-gray-200">
          {property.property_type || "Apartment"}
        </span>
      </td>

      {/* Actions */}
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          {/* Link to public page */}
          <Link
            href={`/uae-properties/slug/${property.slug}`} 
            target="_blank"
            className="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-md transition-colors"
            title="View Live"
          >
            <ExternalLink size={16} />
          </Link>
          {/* Link to Edit Page */}
          <Link
            href={`/admin/uae-properties/edit/${property._id || property.id}`}
            className="p-1.5 text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-md transition-colors"
            title="Edit"
          >
            <Edit3 size={16} />
          </Link>
          {/* Delete Button */}
          <button
            onClick={() => onDelete(property._id || property.id)}
            disabled={deleteLoading === (property._id || property.id)}
            className="p-1.5 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors disabled:opacity-50"
            title="Delete"
          >
            {deleteLoading === (property._id || property.id) ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
          </button>
        </div>
      </td>
    </tr>
  );
});
PropertyRow.displayName = "PropertyRow";

// ============================================
// MAIN PAGE: UAE Properties
// ============================================

export default function UaePropertiesPage() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState(new Set());
  
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [admin, setAdmin] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(null);

  // --- FETCH DATA ---
  const fetchProperties = useCallback(async () => {
    const token = getAdminToken();
    if (!token) return;
    
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append("search", search);
      
      // IMPORTANT: Route changed to /admin/all based on your backend routes
      const res = await fetch(`${API_BASE_URL}${ENDPOINT_PREFIX}/admin/all?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      const data = await res.json();
      
      if (data.success) {
        setProperties(data.data || []); // Adjusted for common backend response structure
      } else {
        toast.error(data.message || "Failed to fetch UAE properties");
      }
    } catch (error) {
      toast.error("Network error");
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [search]);

  // --- AUTH CHECK ---
  useEffect(() => {
    const token = getAdminToken();
    if (token && isAdminTokenValid()) {
      setIsAuthenticated(true);
      setAdmin(getAdminUser());
      fetchProperties();
    } else {
      window.location.href = "/admin/login";
    }
  }, [fetchProperties]);

  // --- DELETE HANDLER ---
  const handleDelete = async (id) => {
    if(!confirm("Are you sure you want to delete this property? It cannot be undone.")) return;
    
    setDeleteLoading(id);
    const token = getAdminToken();
    
    try {
      // IMPORTANT: Route changed to /admin/:id based on your backend routes
      const res = await fetch(`${API_BASE_URL}${ENDPOINT_PREFIX}/admin/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      
      const data = await res.json();

      if (res.ok && data.success) {
        toast.success("Property deleted successfully");
        setProperties(prev => prev.filter(p => (p._id || p.id) !== id));
        setSelectedIds(prev => {
          const next = new Set(prev);
          next.delete(id);
          return next;
        });
      } else {
        throw new Error(data.message || "Failed to delete");
      }
    } catch (error) {
      toast.error(error.message || "Could not delete property");
    } finally {
      setDeleteLoading(null);
    }
  };

  // --- BULK DELETE ---
  const handleBulkDelete = async () => {
    if(!confirm(`Delete ${selectedIds.size} selected properties?`)) return;
    
    const toastId = toast.loading("Processing bulk delete...");
    const token = getAdminToken();
    
    try {
      // Loop delete because backend didn't specify a bulk delete endpoint in the list
      await Promise.all(
        Array.from(selectedIds).map(id => 
           fetch(`${API_BASE_URL}${ENDPOINT_PREFIX}/admin/${id}`, {
             method: "DELETE",
             headers: { Authorization: `Bearer ${token}` }
           })
        )
      );
      
      toast.success("Selected properties deleted");
      setProperties(prev => prev.filter(p => !selectedIds.has(p._id || p.id)));
      setSelectedIds(new Set());
    } catch (error) {
      toast.error("Some properties could not be deleted");
    } finally {
      toast.dismiss(toastId);
    }
  };

  // --- SELECTION HELPERS ---
  const toggleSelectAll = () => {
    if (selectedIds.size === properties.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(properties.map(p => p._id || p.id)));
    }
  };

  const toggleSelect = (id) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <Toaster position="top-right" />
      <AdminNavbar admin={admin} isAuthenticated={isAuthenticated} />
      
      <main className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">UAE Properties</h1>
            <p className="text-sm text-gray-500 mt-1">Manage Exclusive, Sale & Rent listings in UAE</p>
          </div>
          <div className="flex gap-3">
            <Link 
              // IMPORTANT: Link to the specific UAE add page
              href="/admin/uae-properties/add" 
              className="inline-flex items-center gap-2 px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors font-medium text-sm shadow-sm"
            >
              <Plus size={18} />
              Add UAE Property
            </Link>
          </div>
        </div>

        {/* Filters Bar */}
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm mb-6">
          <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
            
            {/* Search */}
            <div className="relative w-full md:w-96">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input 
                type="text"
                placeholder="Search title, city or community..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-black outline-none transition-all"
              />
            </div>

            {/* Refresh */}
            <button 
              onClick={fetchProperties}
              className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-600"
              title="Refresh List"
            >
              <RefreshCw size={18} />
            </button>
          </div>

          {/* Bulk Actions */}
          {selectedIds.size > 0 && (
            <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between animate-in fade-in slide-in-from-top-2">
              <span className="text-sm font-medium text-gray-700">{selectedIds.size} selected</span>
              <button 
                onClick={handleBulkDelete}
                className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
              >
                <Trash2 size={16} />
                Delete Selected
              </button>
            </div>
          )}
        </div>

        {/* Table Section */}
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-12 flex flex-col items-center justify-center text-gray-500">
              <Loader2 size={40} className="animate-spin text-gray-400 mb-4" />
              <p>Loading UAE properties...</p>
            </div>
          ) : properties.length === 0 ? (
            <div className="p-16 flex flex-col items-center justify-center text-gray-500">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <Star size={32} className="text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-1">No properties found</h3>
              <p className="text-sm text-gray-500 mb-6">Start by adding a new property to the UAE list.</p>
              <Link 
                href="/admin/uae-properties/add" 
                className="px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800 text-sm font-medium"
              >
                Create Listing
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50/50 border-b border-gray-200 text-xs uppercase text-gray-500 font-semibold tracking-wider">
                    <th className="px-4 py-3 w-10">
                      <input 
                        type="checkbox" 
                        onChange={toggleSelectAll}
                        checked={selectedIds.size === properties.length && properties.length > 0}
                        className="rounded border-gray-300 text-black focus:ring-black"
                      />
                    </th>
                    <th className="px-4 py-3">Property</th>
                    <th className="px-4 py-3">Title & Location</th>
                    <th className="px-4 py-3">Details</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {properties.map(property => (
                    <PropertyRow 
                      key={property._id || property.id}
                      property={property}
                      isSelected={selectedIds.has(property._id || property.id)}
                      onToggleSelect={toggleSelect}
                      onDelete={handleDelete}
                      deleteLoading={deleteLoading}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}