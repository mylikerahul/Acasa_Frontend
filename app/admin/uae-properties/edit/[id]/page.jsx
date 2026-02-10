"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import {
  ArrowLeft,
  Upload,
  X,
  Loader2,
  Save,
  ImageIcon,
  MapPin,
  DollarSign,
  Layout,
  Info,
  Trash2,
  RotateCcw
} from "lucide-react";
import { toast, Toaster } from "react-hot-toast";
import { getAdminToken, isAdminTokenValid, getAdminUser } from "../../../../../utils/auth";
import AdminNavbar from "../../../../admin/dashboard/header/DashboardNavbar";

// --- CONFIGURATION ---
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;
const ENDPOINT_PREFIX = "/api/v1/uae-properties";

// Helper to resolve image paths
const getImageUrl = (imagePath) => {
  if (!imagePath) return null;
  if (imagePath.startsWith("blob:")) return imagePath; // Local preview
  if (imagePath.startsWith("http")) return imagePath;
  const cleanPath = imagePath.startsWith("/") ? imagePath.slice(1) : imagePath;
  return `${API_BASE_URL}/${cleanPath}`; 
};

export default function EditUaePropertyPage() {
  const router = useRouter();
  const params = useParams();
  const propertyId = params?.id;

  // --- STATE ---
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Form Data (Frontend naming convention)
  const [formData, setFormData] = useState({
    title: "",
    property_type: "APARTMENT",
    listing_status: "SALE",
    price: "",
    currency: "AED",
    bedrooms: "",
    bathrooms: "",
    area: "",
    city: "Dubai",
    community: "",
    description: "",
    amenities: "",
    is_exclusive: false,
  });

  // Image State
  const [currentFeaturedImage, setCurrentFeaturedImage] = useState(null);
  const [newFeaturedImage, setNewFeaturedImage] = useState(null);

  const [existingGallery, setExistingGallery] = useState([]); // Objects from DB
  const [newGalleryImages, setNewGalleryImages] = useState([]); // New Files
  const [deletedGalleryImages, setDeletedGalleryImages] = useState([]); // IDs to delete

  // --- AUTH & FETCH ---
  useEffect(() => {
    const checkAuthAndFetch = async () => {
      const token = getAdminToken();
      if (token && isAdminTokenValid()) {
        setIsAuthenticated(true);
        setAdmin(getAdminUser());
        
        // Fetch Property Data
        try {
          const res = await fetch(`${API_BASE_URL}${ENDPOINT_PREFIX}/admin/${propertyId}`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          const data = await res.json();

          if (data.success && data.data) {
            const prop = data.data;
            
            // =========================================================
            // FIX: MAPPING BACKEND DB COLUMNS TO FRONTEND STATE
            // =========================================================
            setFormData({
              title: prop.title || "",
              
              // Backend 'type' -> Frontend 'property_type'
              property_type: prop.type || "APARTMENT",
              
              // Backend 'status' -> Frontend 'listing_status'
              listing_status: prop.status || "SALE",
              
              price: prop.price || "",
              currency: prop.currency || "AED",
              
              // Backend 'beds' -> Frontend 'bedrooms'
              bedrooms: prop.beds || "",
              
              // Backend 'baths' -> Frontend 'bathrooms'
              bathrooms: prop.baths || "",
              
              area: prop.area || "",
              
              // Address/Location Logic
              city: prop.city || "Dubai",
              // Some backends store full address, extract community if needed
              community: prop.address ? prop.address.split(',')[0] : (prop.community || ""),
              
              description: prop.description || "",
              amenities: prop.amenities || "",
              is_exclusive: prop.is_exclusive === 1 || prop.is_exclusive === true,
            });

            // Populate Images
            setCurrentFeaturedImage(prop.featured_image);
            // Assuming backend returns an array of image objects or strings
            setExistingGallery(prop.images || prop.gallery_images || []);
          } else {
            toast.error("Property not found");
            router.push("/admin/uae-properties");
          }
        } catch (error) {
          console.error("Fetch error:", error);
          toast.error("Failed to load property data");
        } finally {
          setLoading(false);
        }

      } else {
        window.location.href = "/admin/login";
      }
    };

    if (propertyId) checkAuthAndFetch();
  }, [propertyId, router]);

  // --- HANDLERS ---
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // 1. Featured Image Handler
  const handleFeaturedImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) setNewFeaturedImage(file);
  };

  // 2. New Gallery Images Handler
  const handleGalleryUpload = (e) => {
    const files = Array.from(e.target.files || []);
    // Calculate total potential images
    const currentCount = existingGallery.length - deletedGalleryImages.length;
    const newCount = newGalleryImages.length + files.length;
    
    if (currentCount + newCount > 20) {
      toast.error("Limit exceeded: Max 20 images allowed total");
      return;
    }
    setNewGalleryImages((prev) => [...prev, ...files]);
  };

  // 3. Remove New Gallery Image
  const removeNewGalleryImage = (index) => {
    setNewGalleryImages((prev) => prev.filter((_, i) => i !== index));
  };

  // 4. Delete/Restore Existing Gallery Image
  const toggleDeleteExistingImage = (imageOrId) => {
    // Determine what unique ID to track (id or url)
    const identifier = imageOrId.id || imageOrId; 

    if (deletedGalleryImages.includes(identifier)) {
      // Restore
      setDeletedGalleryImages((prev) => prev.filter((id) => id !== identifier));
    } else {
      // Mark for delete
      setDeletedGalleryImages((prev) => [...prev, identifier]);
    }
  };

  // --- SUBMIT ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const toastId = toast.loading("Updating property...");

    try {
      const token = getAdminToken();
      const submissionData = new FormData();

      // =========================================================
      // FIX: MAPPING FRONTEND STATE TO BACKEND DB COLUMNS
      // =========================================================

      // 1. Direct Matches
      submissionData.append("title", formData.title);
      submissionData.append("price", formData.price);
      submissionData.append("currency", formData.currency);
      submissionData.append("area", formData.area);
      submissionData.append("city", formData.city);
      submissionData.append("description", formData.description);
      submissionData.append("amenities", formData.amenities);

      // 2. Renamed Fields (To match Database)
      submissionData.append("type", formData.property_type);       // property_type -> type
      submissionData.append("status", formData.listing_status);    // listing_status -> status
      submissionData.append("beds", formData.bedrooms);            // bedrooms -> beds
      submissionData.append("baths", formData.bathrooms);          // bathrooms -> baths

      // 3. Constructed Fields
      submissionData.append("is_exclusive", formData.is_exclusive ? '1' : '0');
      
      const fullAddress = `${formData.community}, ${formData.city}`;
      submissionData.append("address", fullAddress);

      // 4. Images
      if (newFeaturedImage) {
        submissionData.append("featured_image", newFeaturedImage);
      }

      newGalleryImages.forEach((file) => {
        submissionData.append("gallery_images", file);
      });

      // 5. Deleted Images (Send as JSON string)
      if (deletedGalleryImages.length > 0) {
        submissionData.append("deleted_gallery_images", JSON.stringify(deletedGalleryImages));
      }

      // DEBUG:
      // for(var pair of submissionData.entries()) { console.log(pair[0]+ ', '+ pair[1]); }

      const res = await fetch(`${API_BASE_URL}${ENDPOINT_PREFIX}/admin/${propertyId}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: submissionData,
      });

      const result = await res.json();

      if (res.ok && result.success) {
        toast.success("Property updated successfully!");
        router.push("/admin/uae-properties");
      } else {
        throw new Error(result.message || "Update failed");
      }

    } catch (error) {
      console.error(error);
      toast.error(error.message || "Failed to update property");
    } finally {
      toast.dismiss(toastId);
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <Loader2 className="animate-spin h-8 w-8 text-black mx-auto mb-2" />
        <p className="text-gray-500">Loading Property Details...</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <Toaster position="top-right" />
      <AdminNavbar admin={admin} isAuthenticated={isAuthenticated} />

      <main className="max-w-5xl mx-auto px-4 py-8">
        
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <button onClick={() => router.back()} className="p-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-100 transition-colors">
              <ArrowLeft size={20} className="text-gray-600" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Edit UAE Property</h1>
              <p className="text-sm text-gray-500">Updating: <span className="font-mono text-xs bg-gray-200 px-1 rounded">{propertyId}</span></p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* LEFT COLUMN - Main Info */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Basic Info */}
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
              <div className="flex items-center gap-2 mb-4 pb-2 border-b border-gray-100">
                <Layout size={18} className="text-gray-400" />
                <h3 className="font-semibold text-gray-800">Basic Details</h3>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Property Title *</label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                    <select
                      name="property_type"
                      value={formData.property_type}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black outline-none"
                    >
                      <option value="APARTMENT">Apartment</option>
                      <option value="VILLA">Villa</option>
                      <option value="PENTHOUSE">Penthouse</option>
                      <option value="TOWNHOUSE">Townhouse</option>
                      <option value="MANSION">Mansion</option>
                      <option value="DUPLEX">Duplex</option>
                      <option value="RESIDENCE">Residence</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                    <select
                      name="listing_status"
                      value={formData.listing_status}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black outline-none"
                    >
                      <option value="SALE">For Sale</option>
                      <option value="RENT">For Rent</option>
                      <option value="SOLD">Sold</option>
                      <option value="RENTED">Rented</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Location */}
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
              <div className="flex items-center gap-2 mb-4 pb-2 border-b border-gray-100">
                <MapPin size={18} className="text-gray-400" />
                <h3 className="font-semibold text-gray-800">Location</h3>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Community</label>
                  <input
                    type="text"
                    name="community"
                    value={formData.community}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Specs & Price */}
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
              <div className="flex items-center gap-2 mb-4 pb-2 border-b border-gray-100">
                <DollarSign size={18} className="text-gray-400" />
                <h3 className="font-semibold text-gray-800">Specifications</h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                 <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Price</label>
                  <div className="relative">
                    <input
                      type="number"
                      name="price"
                      value={formData.price}
                      onChange={handleChange}
                      className="w-full pl-4 pr-12 py-2 border border-gray-300 rounded-lg outline-none"
                    />
                    <span className="absolute right-3 top-2 text-gray-400 text-sm">AED</span>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Area (Sq.Ft)</label>
                  <input
                    type="number"
                    name="area"
                    value={formData.area}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Bedrooms</label>
                  <input
                    type="number"
                    name="bedrooms"
                    value={formData.bedrooms}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Bathrooms</label>
                  <input
                    type="number"
                    name="bathrooms"
                    value={formData.bathrooms}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
              <div className="flex items-center gap-2 mb-4 pb-2 border-b border-gray-100">
                <Info size={18} className="text-gray-400" />
                <h3 className="font-semibold text-gray-800">Details</h3>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows={6}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black outline-none resize-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Amenities</label>
                  <input
                    type="text"
                    name="amenities"
                    value={formData.amenities}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none"
                  />
                </div>
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN - Media & Actions */}
          <div className="space-y-6">
            
            {/* Publish Card */}
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm sticky top-6 z-10">
              <h3 className="font-semibold text-gray-800 mb-4">Actions</h3>
              
              <div className="flex items-center justify-between mb-6 p-3 bg-gray-50 rounded-lg">
                <span className="text-sm font-medium text-gray-700">Exclusive Listing</span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    name="is_exclusive"
                    checked={formData.is_exclusive}
                    onChange={handleChange}
                    className="sr-only peer" 
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-black"></div>
                </label>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full flex items-center justify-center gap-2 bg-black text-white py-3 rounded-lg hover:bg-gray-800 transition-colors font-medium disabled:opacity-70"
              >
                {saving ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
                {saving ? "Updating..." : "Update Property"}
              </button>
            </div>

            {/* Featured Image */}
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
              <h3 className="font-semibold text-gray-800 mb-4">Featured Image</h3>
              
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-4 text-center hover:border-black transition-colors relative bg-gray-50 overflow-hidden">
                {newFeaturedImage ? (
                  // Case 1: New Image Selected
                  <div className="relative aspect-video w-full rounded-lg overflow-hidden">
                    <img src={URL.createObjectURL(newFeaturedImage)} alt="New" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/10 flex items-center justify-center">
                       <span className="bg-green-500 text-white px-2 py-1 text-xs rounded-full">New</span>
                    </div>
                  </div>
                ) : currentFeaturedImage ? (
                  // Case 2: Existing Image
                  <div className="relative aspect-video w-full rounded-lg overflow-hidden">
                    <img src={getImageUrl(currentFeaturedImage)} alt="Current" className="w-full h-full object-cover" />
                  </div>
                ) : (
                  // Case 3: No Image
                  <ImageIcon className="mx-auto h-12 w-12 text-gray-300" />
                )}

                <input 
                  type="file" 
                  accept="image/*"
                  onChange={handleFeaturedImageChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  title="Change image"
                />
              </div>
              <p className="text-xs text-gray-500 mt-2 text-center">Click image to replace</p>
            </div>

            {/* Gallery Images */}
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-semibold text-gray-800">Gallery</h3>
                <span className="text-xs text-gray-500">
                  {existingGallery.length - deletedGalleryImages.length + newGalleryImages.length} / 20
                </span>
              </div>
              
              <div className="grid grid-cols-3 gap-2 mb-4">
                
                {/* 1. Existing Images */}
                {existingGallery.map((img, idx) => {
                  // Determine if using ID or URL for deletion tracking based on backend
                  const identifier = img.id || img.image_url || img;
                  const isDeleted = deletedGalleryImages.includes(identifier);
                  
                  return (
                    <div key={`existing-${idx}`} className={`relative aspect-square rounded-lg overflow-hidden border border-gray-200 group ${isDeleted ? 'opacity-40 grayscale' : ''}`}>
                      {/* Handle object vs string URL */}
                      <img src={getImageUrl(img.image_url || img)} alt="Gallery" className="w-full h-full object-cover" />
                      
                      <button 
                        type="button"
                        onClick={() => toggleDeleteExistingImage(img)}
                        className={`absolute top-1 right-1 p-1 rounded-full transition-all ${isDeleted ? 'bg-green-500 text-white' : 'bg-white text-red-500 opacity-0 group-hover:opacity-100'}`}
                        title={isDeleted ? "Undo Delete" : "Delete"}
                      >
                        {isDeleted ? <RotateCcw size={12} /> : <Trash2 size={12} />}
                      </button>
                      
                      {isDeleted && (
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                           <span className="text-xs font-bold text-red-600 bg-white/80 px-1 rounded">DELETED</span>
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* 2. New Uploads */}
                {newGalleryImages.map((file, idx) => (
                  <div key={`new-${idx}`} className="relative aspect-square rounded-lg overflow-hidden border-2 border-green-500 group">
                    <img src={URL.createObjectURL(file)} alt="New" className="w-full h-full object-cover" />
                    <button 
                      type="button"
                      onClick={() => removeNewGalleryImage(idx)}
                      className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-100"
                    >
                      <X size={12} />
                    </button>
                    <div className="absolute bottom-0 left-0 right-0 bg-green-500 text-white text-[9px] text-center py-0.5">
                      NEW
                    </div>
                  </div>
                ))}

                {/* 3. Upload Button */}
                <label className="aspect-square border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-black hover:bg-gray-50 transition-colors text-gray-400 hover:text-black">
                  <Upload size={20} />
                  <span className="text-[10px] mt-1">Add</span>
                  <input 
                    type="file" 
                    accept="image/*"
                    multiple
                    onChange={handleGalleryUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

          </div>
        </form>
      </main>
    </div>
  );
}