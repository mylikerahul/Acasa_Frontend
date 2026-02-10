"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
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
  Info
} from "lucide-react";
import { toast, Toaster } from "react-hot-toast";
import { getAdminToken, isAdminTokenValid, getAdminUser } from "../../../../utils/auth";
import AdminNavbar from "../../../admin/dashboard/header/DashboardNavbar";

// --- CONFIGURATION ---
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;
const ENDPOINT_PREFIX = "/api/v1/uae-properties";

// --- INITIAL STATE ---
const INITIAL_FORM = {
  title: "",
  property_type: "APARTMENT", // Frontend key
  listing_status: "SALE",     // Frontend key
  price: "",
  currency: "AED",
  bedrooms: "",               // Frontend key
  bathrooms: "",              // Frontend key
  area: "", 
  city: "Dubai",
  community: "",
  description: "",
  amenities: "", 
  is_exclusive: false,
};

export default function AddUaePropertyPage() {
  const router = useRouter();

  // Auth State
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [admin, setAdmin] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Form State
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [featuredImage, setFeaturedImage] = useState(null);
  const [galleryImages, setGalleryImages] = useState([]);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  // --- AUTH CHECK ---
  useEffect(() => {
    const token = getAdminToken();
    if (token && isAdminTokenValid()) {
      setIsAuthenticated(true);
      setAdmin(getAdminUser());
      setAuthLoading(false);
    } else {
      window.location.href = "/admin/login";
    }
  }, []);

  // --- HANDLERS ---
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    // Clear error
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: null }));
  };

  const handleImageChange = (e, type) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    if (type === "featured") {
      setFeaturedImage(files[0]);
    } else if (type === "gallery") {
      if (galleryImages.length + files.length > 20) {
        toast.error("Maximum 20 gallery images allowed");
        return;
      }
      setGalleryImages((prev) => [...prev, ...files]);
    }
  };

  const removeGalleryImage = (index) => {
    setGalleryImages((prev) => prev.filter((_, i) => i !== index));
  };

  // --- VALIDATION ---
  const validate = () => {
    const newErrors = {};
    if (!formData.title) newErrors.title = "Title is required";
    if (!formData.price) newErrors.price = "Price is required";
    if (!formData.bedrooms) newErrors.bedrooms = "Bedrooms required";
    if (!formData.bathrooms) newErrors.bathrooms = "Bathrooms required";
    if (!formData.area) newErrors.area = "Area required";
    if (!formData.community) newErrors.community = "Community is required";
    if (!featuredImage) newErrors.featuredImage = "Featured image is required";
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // --- SUBMIT ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      toast.error("Please fill required fields");
      return;
    }

    setSaving(true);
    const toastId = toast.loading("Creating property...");

    try {
      const token = getAdminToken();
      const submissionData = new FormData();

      // =========================================================
      // MAPPING FRONTEND KEYS TO BACKEND DATABASE COLUMNS
      // =========================================================
      
      // 1. Direct Mapping
      submissionData.append("title", formData.title);
      submissionData.append("price", formData.price);
      submissionData.append("currency", formData.currency);
      submissionData.append("area", formData.area);
      submissionData.append("city", formData.city);
      submissionData.append("description", formData.description);
      submissionData.append("amenities", formData.amenities);
      
      // 2. Renaming Keys (Crucial Fix)
      submissionData.append("type", formData.property_type);       // property_type -> type
      submissionData.append("status", formData.listing_status);    // listing_status -> status
      submissionData.append("beds", formData.bedrooms);            // bedrooms -> beds
      submissionData.append("baths", formData.bathrooms);          // bathrooms -> baths
      
      // 3. Data Formatting
      submissionData.append("is_exclusive", formData.is_exclusive ? '1' : '0');
      
      // 4. Construct 'address' (Required by DB but not in form)
      const fullAddress = `${formData.community}, ${formData.city}`;
      submissionData.append("address", fullAddress); 

      // 5. Images
      if (featuredImage) {
        submissionData.append("featured_image", featuredImage);
      }

      galleryImages.forEach((file) => {
        submissionData.append("gallery_images", file);
      });

      // API Call
      const res = await fetch(`${API_BASE_URL}${ENDPOINT_PREFIX}/admin/create`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: submissionData,
      });

      const result = await res.json();

      if (res.ok && result.success) {
        toast.success("Property created successfully!");
        router.push("/admin/uae-properties");
      } else {
        throw new Error(result.message || "Creation failed");
      }
    } catch (error) {
      console.error("Submit Error:", error);
      toast.error(error.message || "Failed to create property");
    } finally {
      toast.dismiss(toastId);
      setSaving(false);
    }
  };

  if (authLoading) return <div className="min-h-screen flex items-center justify-center bg-gray-50"><Loader2 className="animate-spin" /></div>;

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
              <h1 className="text-2xl font-bold text-gray-900">Add UAE Property</h1>
              <p className="text-sm text-gray-500">Create a new exclusive listing</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* LEFT COLUMN - Main Info */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Section: Basic Info */}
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
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-black focus:border-black outline-none transition-all ${errors.title ? 'border-red-500' : 'border-gray-300'}`}
                    placeholder="e.g., Luxury Penthouse in Palm Jumeirah"
                  />
                  {errors.title && <span className="text-xs text-red-500">{errors.title}</span>}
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

            {/* Section: Location */}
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
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black outline-none"
                    placeholder="Dubai"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Community *</label>
                  <input
                    type="text"
                    name="community"
                    value={formData.community}
                    onChange={handleChange}
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-black outline-none ${errors.community ? 'border-red-500' : 'border-gray-300'}`}
                    placeholder="e.g. Palm Jumeirah"
                  />
                  {errors.community && <span className="text-xs text-red-500">{errors.community}</span>}
                </div>
              </div>
            </div>

            {/* Section: Specs & Price */}
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
              <div className="flex items-center gap-2 mb-4 pb-2 border-b border-gray-100">
                <DollarSign size={18} className="text-gray-400" />
                <h3 className="font-semibold text-gray-800">Specifications</h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                 <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Price *</label>
                  <div className="relative">
                    <input
                      type="number"
                      name="price"
                      value={formData.price}
                      onChange={handleChange}
                      className={`w-full pl-4 pr-12 py-2 border rounded-lg focus:ring-2 focus:ring-black outline-none ${errors.price ? 'border-red-500' : 'border-gray-300'}`}
                      placeholder="0.00"
                    />
                    <span className="absolute right-3 top-2 text-gray-400 text-sm">AED</span>
                  </div>
                  {errors.price && <span className="text-xs text-red-500">{errors.price}</span>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Area (Sq.Ft) *</label>
                  <input
                    type="number"
                    name="area"
                    value={formData.area}
                    onChange={handleChange}
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-black outline-none ${errors.area ? 'border-red-500' : 'border-gray-300'}`}
                    placeholder="e.g. 5000"
                  />
                  {errors.area && <span className="text-xs text-red-500">{errors.area}</span>}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Bedrooms *</label>
                  <input
                    type="number"
                    name="bedrooms"
                    value={formData.bedrooms}
                    onChange={handleChange}
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-black outline-none ${errors.bedrooms ? 'border-red-500' : 'border-gray-300'}`}
                    placeholder="0"
                  />
                  {errors.bedrooms && <span className="text-xs text-red-500">{errors.bedrooms}</span>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Bathrooms *</label>
                  <input
                    type="number"
                    name="bathrooms"
                    value={formData.bathrooms}
                    onChange={handleChange}
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-black outline-none ${errors.bathrooms ? 'border-red-500' : 'border-gray-300'}`}
                    placeholder="0"
                  />
                  {errors.bathrooms && <span className="text-xs text-red-500">{errors.bathrooms}</span>}
                </div>
              </div>
            </div>

            {/* Section: Description */}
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
                    placeholder="Write a detailed description..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Amenities</label>
                  <input
                    type="text"
                    name="amenities"
                    value={formData.amenities}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black outline-none"
                    placeholder="e.g. Private Pool, Gym, Concierge (comma separated)"
                  />
                </div>
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN - Media & Actions */}
          <div className="space-y-6">
            
            {/* Action Card */}
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm sticky top-6">
              <h3 className="font-semibold text-gray-800 mb-4">Publishing</h3>
              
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
                className="w-full flex items-center justify-center gap-2 bg-black text-white py-3 rounded-lg hover:bg-gray-800 transition-colors font-medium disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {saving ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
                {saving ? "Creating Listing..." : "Publish Listing"}
              </button>
            </div>

            {/* Featured Image */}
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
              <h3 className="font-semibold text-gray-800 mb-4">Featured Image *</h3>
              
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-4 text-center hover:border-black transition-colors relative bg-gray-50">
                {featuredImage ? (
                  <div className="relative aspect-video w-full rounded-lg overflow-hidden">
                    <img 
                      src={URL.createObjectURL(featuredImage)} 
                      alt="Featured" 
                      className="w-full h-full object-cover"
                    />
                    <button 
                      type="button"
                      onClick={() => setFeaturedImage(null)}
                      className="absolute top-2 right-2 bg-white p-1 rounded-full shadow-md hover:bg-red-50 text-red-500"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ) : (
                  <>
                    <ImageIcon className="mx-auto h-12 w-12 text-gray-300" />
                    <p className="mt-2 text-sm text-gray-600">Click to upload main image</p>
                    <input 
                      type="file" 
                      accept="image/*"
                      onChange={(e) => handleImageChange(e, 'featured')}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                  </>
                )}
              </div>
              {errors.featuredImage && <span className="text-xs text-red-500 mt-1 block">{errors.featuredImage}</span>}
            </div>

            {/* Gallery Images */}
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
              <h3 className="font-semibold text-gray-800 mb-4">Gallery</h3>
              
              <div className="grid grid-cols-3 gap-2 mb-4">
                {galleryImages.map((file, idx) => (
                  <div key={idx} className="relative aspect-square rounded-lg overflow-hidden border border-gray-200 group">
                    <img 
                      src={URL.createObjectURL(file)} 
                      alt={`Gallery ${idx}`} 
                      className="w-full h-full object-cover"
                    />
                    <button 
                      type="button"
                      onClick={() => removeGalleryImage(idx)}
                      className="absolute top-1 right-1 bg-white/90 p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity text-red-500"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}
                
                {galleryImages.length < 20 && (
                  <label className="aspect-square border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-black hover:bg-gray-50 transition-colors text-gray-400 hover:text-black">
                    <Upload size={20} />
                    <span className="text-[10px] mt-1">Add</span>
                    <input 
                      type="file" 
                      accept="image/*"
                      multiple
                      onChange={(e) => handleImageChange(e, 'gallery')}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
              <p className="text-xs text-gray-500">{galleryImages.length} / 20 images selected</p>
            </div>

          </div>
        </form>
      </main>
    </div>
  );
}