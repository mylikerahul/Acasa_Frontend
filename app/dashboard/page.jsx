"use client";

import { useEffect, useState, useRef, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Toaster, toast } from "react-hot-toast";
import axios from "axios";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Heart,
  LogOut,
  Edit3,
  Save,
  X,
  Settings,
  Loader2,
  Building2,
  Calendar,
  Shield,
  Eye,
  Camera,
  Upload,
  Trash2,
  RefreshCw,
  ChevronDown,
  Search,
  Plus,
  BarChart3,
  Home,
  Bell,
  HelpCircle,
} from "lucide-react";

import {
  validateUserSession,
  setUserData,
  clearUserSession,
  updateUserData,
  refreshUserSession,
} from "../../utils/auth";

// ==================== Constants ====================
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

const TABS = [
  { id: "overview", label: "Overview", icon: BarChart3 },
  { id: "profile", label: "My Profile", icon: User },
  { id: "saved", label: "Saved Properties", icon: Heart },
  { id: "settings", label: "Settings", icon: Settings },
];

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/jpg"];
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

// ==================== Utility Functions ====================

const utils = {
  formatPrice: (value) => {
    if (!value) return "TBA";
    return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(value);
  },

  getImageUrl: (imagePath) => {
    if (!imagePath) return "https://via.placeholder.com/800x600?text=No+Image";
    
    // If full URL (e.g. cloudinary or external)
    if (/^https?:\/\//i.test(imagePath)) return imagePath;

    // Clean path and construct URL
    const cleanPath = imagePath.replace(/^\/+/, "");
    // Remove /api/v1 if it exists in base url to point to root/uploads
    const baseUrl = API_BASE_URL.replace(/\/api\/v1\/?$/, ""); 
    
    return `${baseUrl}/${cleanPath}`;
  },
};

const formatDate = (date, options) => {
  if (!date) return "-";
  return new Date(date).toLocaleDateString("en-US", options);
};

const getAvatarUrl = (user) => user?.avatar?.url || user?.avatarUrl || null;
const getFirstLetter = (name) => name?.[0]?.toUpperCase() || "?";

const validateImage = (file) => {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return { valid: false, error: "Please select a valid image (JPG, PNG, or WebP)" };
  }
  if (file.size > MAX_IMAGE_SIZE) {
    return { valid: false, error: "Image size should be less than 5MB" };
  }
  return { valid: true };
};

const showSuccess = (message) => {
  toast.success(message, {
    duration: 3000,
    position: "top-right",
    style: { background: '#10B981', color: '#fff', fontWeight: '500' },
  });
};

const showError = (message) => {
  toast.error(message, {
    duration: 4000,
    position: "top-right",
    style: { background: '#EF4444', color: '#fff', fontWeight: '500' },
  });
};

const showLoadingToast = (message) => {
  return toast.loading(message, { position: "top-right" });
};

// ==================== API Instance ====================
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.response.use(
  (response) => {
    refreshUserSession();
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      clearUserSession();
      if (typeof window !== "undefined" && !window.location.pathname.includes("/login")) {
        toast.error("Session expired. Please login again.");
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

// ==================== API Service ====================
const api = {
  getProfile: () => apiClient.get("/api/v1/users/profile"),
  updateProfile: (formData) =>
    apiClient.put("/api/v1/users/profile", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  removeAvatar: () => apiClient.delete("/api/v1/users/avatar"),
  logout: () => apiClient.post("/api/v1/users/logout"),
  
  // ✅ Updated to use Correct Saved Property Endpoint
  getSavedProperties: () => apiClient.get("/api/v1/saved-property", { params: { type: "wishlist" } }),
  
  // ✅ Updated to use Toggle Endpoint for removal
  removeFromSaved: (propertyId) => 
    apiClient.post("/api/v1/saved-property/toggle", { property_id: propertyId, type: "wishlist" }),
};

// ==================== User Navbar Component ====================
const UserNavbar = ({ user, onLogout, logoutLoading }) => {
  const router = useRouter();
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);

  return (
    <nav className="bg-white border-b border-gray-300 sticky top-0 z-50">
      <div className="px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push("/")}
              className="flex items-center gap-2 text-xl font-bold text-gray-800"
            >
              <Home className="w-6 h-6" style={{ color: "rgb(39,113,183)" }} />
              <span>PropertyHub</span>
            </button>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push("/properties")}
              className="hidden md:flex items-center gap-2 px-4 py-2 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded transition-colors"
            >
              <Building2 className="w-4 h-4" />
              Browse Properties
            </button>

            <button className="p-2 hover:bg-gray-100 rounded relative">
              <Bell className="w-5 h-5 text-gray-600" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>

            <div className="relative">
              <button
                onClick={() => setShowProfileDropdown(!showProfileDropdown)}
                className="flex items-center gap-2 px-3 py-2 hover:bg-gray-100 rounded transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-semibold text-sm overflow-hidden">
                  {getAvatarUrl(user) ? (
                    <img src={getAvatarUrl(user)} alt={user?.name} className="w-full h-full object-cover" />
                  ) : (
                    getFirstLetter(user?.name)
                  )}
                </div>
                <span className="hidden md:block text-sm font-medium text-gray-700">
                  {user?.name}
                </span>
                <ChevronDown className="w-4 h-4 text-gray-500" />
              </button>

              {showProfileDropdown && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setShowProfileDropdown(false)}
                  />
                  <div className="absolute right-0 top-full mt-2 w-56 bg-white border border-gray-300 rounded shadow-lg z-20">
                    <div className="px-4 py-3 border-b border-gray-200">
                      <p className="text-sm font-medium text-gray-800">{user?.name}</p>
                      <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                    </div>
                    <div className="py-2">
                      <button
                        onClick={() => { setShowProfileDropdown(false); router.push("/dashboard"); }}
                        className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      >
                        <User className="w-4 h-4" />
                        My Dashboard
                      </button>
                    </div>
                    <div className="border-t border-gray-200 py-2">
                      <button
                        onClick={() => { setShowProfileDropdown(false); onLogout(); }}
                        disabled={logoutLoading}
                        className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50"
                      >
                        {logoutLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogOut className="w-4 h-4" />}
                        Logout
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

// ==================== Main Dashboard Component ====================
export default function UserDashboard() {
  const router = useRouter();
  const fileInputRef = useRef(null);
  const authChecked = useRef(false);

  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", location: "" });
  const [imagePreview, setImagePreview] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [removeCurrentAvatar, setRemoveCurrentAvatar] = useState(false);
  const [loadingStates, setLoadingStates] = useState({
    profile: false,
    update: false,
    logout: false,
    properties: false,
    removeProperty: null,
  });
  const [savedProperties, setSavedProperties] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [showCount, setShowCount] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const currentAvatarUrl = useMemo(() => getAvatarUrl(user), [user]);
  const firstLetter = useMemo(() => getFirstLetter(user?.name), [user?.name]);

  const setLoading = useCallback((key, value) => {
    setLoadingStates((prev) => ({ ...prev, [key]: value }));
  }, []);

  // Filter properties based on search
  const filteredProperties = useMemo(() => {
    if (!searchQuery.trim()) return savedProperties;
    const query = searchQuery.toLowerCase();
    return savedProperties.filter(
      (p) =>
        p.title?.toLowerCase().includes(query) ||
        p.location?.toLowerCase().includes(query)
    );
  }, [savedProperties, searchQuery]);

  // Paginated properties
  const paginatedProperties = useMemo(() => {
    const start = (currentPage - 1) * showCount;
    return filteredProperties.slice(start, start + showCount);
  }, [filteredProperties, currentPage, showCount]);

  const totalPages = Math.ceil(filteredProperties.length / showCount);

  // Authentication Check
  useEffect(() => {
    if (authChecked.current) return;
    authChecked.current = true;

    const checkAuth = async () => {
      try {
        const sessionCheck = validateUserSession();
        if (!sessionCheck.valid && !sessionCheck.requiresApiCheck) throw new Error(sessionCheck.message);

        const { data } = await api.getProfile();
        const userData = data?.user || data?.data || data;

        if (userData.role === "admin") {
          showError("Please use admin dashboard");
          router.replace("/admin/dashboard");
          return;
        }

        setUserData(userData);
        setUser(userData);
        setForm({
          name: userData.name || "",
          phone: userData.phone || "",
          location: userData.location || "",
        });
        setImagePreview(getAvatarUrl(userData));

        await loadSavedProperties();
      } catch (error) {
        clearUserSession();
        showError("Please login to access dashboard");
        router.replace("/login");
      } finally {
        setAuthLoading(false);
      }
    };

    checkAuth();
  }, [router]);

  // ✅ REAL API LOGIC: Fetch Saved Properties
  const loadSavedProperties = useCallback(async () => {
    setLoading("properties", true);
    try {
      console.log("🔍 Fetching saved properties...");
      const { data } = await api.getSavedProperties();
      
      if (data.success && Array.isArray(data.properties)) {
        // Map DB fields to UI fields
        const formatted = data.properties.map(p => ({
          id: p.property_id || p.id,
          title: p.title || p.property_name || "Untitled",
          location: p.location || p.city || "TBA",
          price: p.price || 0,
          bedrooms: p.bedrooms_from || p.bedroom || 0,
          bathrooms: p.bathrooms || 0,
          area: p.area || 0,
          type: p.property_type || "Property",
          image: utils.getImageUrl(p.image || p.featured_image || p.thumbnail),
          savedAt: p.created_at || new Date().toISOString()
        }));
        
        console.log(`✅ Loaded ${formatted.length} saved properties`);
        setSavedProperties(formatted);
      } else {
        setSavedProperties([]);
      }
    } catch (error) {
      console.error("❌ Failed to load saved properties:", error);
      if (error.response?.status !== 404) {
        toast.error("Could not load saved properties");
      }
      setSavedProperties([]);
    } finally {
      setLoading("properties", false);
    }
  }, [setLoading]);

  // ✅ REAL API LOGIC: Remove Property
  const handleRemoveProperty = useCallback(async (propertyId) => {
    const deleteToast = showLoadingToast("Removing property...");
    setLoading("removeProperty", propertyId);
    
    try {
      // Calls toggle endpoint (which removes if exists)
      const { data } = await api.removeFromSaved(propertyId);
      
      if (data.success && data.action === "removed") {
        setSavedProperties((prev) => prev.filter((p) => p.id !== propertyId));
        toast.dismiss(deleteToast);
        showSuccess("Property removed successfully");
        setShowDeleteModal(false);
        setDeleteTarget(null);
      } else {
        throw new Error("Failed to remove");
      }
    } catch (error) {
      console.error("❌ Remove Error:", error);
      toast.dismiss(deleteToast);
      showError("Failed to remove property");
    } finally {
      setLoading("removeProperty", null);
    }
  }, [setLoading]);

  const refreshDashboard = useCallback(async () => {
    const loadingToast = showLoadingToast("Refreshing...");
    setLoading("profile", true);
    try {
      const { data } = await api.getProfile();
      const userData = data?.user || data?.data || data;
      setUserData(userData);
      setUser(userData);
      await loadSavedProperties();
      toast.dismiss(loadingToast);
      showSuccess("Dashboard refreshed");
    } catch (error) {
      toast.dismiss(loadingToast);
      showError("Failed to refresh");
    } finally {
      setLoading("profile", false);
    }
  }, [loadSavedProperties, setLoading]);

  const handleLogout = useCallback(async () => {
    setLoading("logout", true);
    try {
      await api.logout();
      clearUserSession();
      router.replace("/");
    } catch (error) {
      clearUserSession();
      router.replace("/");
    } finally {
      setLoading("logout", false);
    }
  }, [router, setLoading]);

  // Profile Update Handlers...
  const handleImageSelect = useCallback((e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const validation = validateImage(file);
    if (!validation.valid) return showError(validation.error);
    setImageFile(file);
    setRemoveCurrentAvatar(false);
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  }, []);

  const handleRemoveImage = useCallback(() => {
    setImageFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (currentAvatarUrl) {
      setRemoveCurrentAvatar(true);
      setImagePreview(null);
    } else {
      setImagePreview(null);
    }
  }, [currentAvatarUrl]);

  const handleUpdateProfile = useCallback(async () => {
    if (!form.name.trim()) return showError("Name is required");
    setLoading("update", true);
    const updateToast = showLoadingToast("Updating profile...");
    try {
      if (removeCurrentAvatar && !imageFile) await api.removeAvatar();
      const formData = new FormData();
      formData.append("name", form.name.trim());
      if (form.phone?.trim()) formData.append("phone", form.phone.trim());
      if (form.location?.trim()) formData.append("location", form.location.trim());
      if (imageFile) formData.append("avatar", imageFile);

      const { data } = await api.updateProfile(formData);
      const updatedUser = data?.user || data?.data || data;
      updateUserData(updatedUser);
      setUser(updatedUser);
      setImagePreview(getAvatarUrl(updatedUser));
      toast.dismiss(updateToast);
      showSuccess("Profile updated successfully");
      setEditMode(false);
      setImageFile(null);
      setRemoveCurrentAvatar(false);
    } catch (error) {
      toast.dismiss(updateToast);
      showError(error.response?.data?.message || "Failed to update profile");
    } finally {
      setLoading("update", false);
    }
  }, [form, imageFile, removeCurrentAvatar, setLoading]);

  const handleCancelEdit = useCallback(() => {
    setForm({ name: user?.name || "", phone: user?.phone || "", location: user?.location || "" });
    setImagePreview(currentAvatarUrl);
    setEditMode(false);
    setImageFile(null);
    setRemoveCurrentAvatar(false);
  }, [user, currentAvatarUrl]);

  const handleDeleteConfirm = () => {
    if (deleteTarget?.id) handleRemoveProperty(deleteTarget.id);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-gray-400" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <>
      <Toaster position="top-right" />
      <UserNavbar user={user} onLogout={handleLogout} logoutLoading={loadingStates.logout} />

      {/* Delete Modal */}
      {showDeleteModal && deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-lg p-6 max-w-sm w-full mx-4 shadow-xl">
            <h3 className="text-lg font-semibold mb-2">Remove Property?</h3>
            <p className="text-gray-600 mb-6">Are you sure you want to remove "{deleteTarget.title}" from saved?</p>
            <div className="flex justify-end gap-3">
              <button onClick={() => setShowDeleteModal(false)} className="px-4 py-2 text-gray-600 bg-gray-100 rounded hover:bg-gray-200">Cancel</button>
              <button onClick={handleDeleteConfirm} disabled={loadingStates.removeProperty === deleteTarget.id} className="px-4 py-2 text-white bg-red-600 rounded hover:bg-red-700 flex items-center gap-2">
                {loadingStates.removeProperty === deleteTarget.id && <Loader2 className="w-4 h-4 animate-spin" />} Remove
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="min-h-screen bg-gray-100 pt-4">
        <div className="p-3">
          {/* Header */}
          <div className="bg-white border border-gray-300 rounded-t p-4 mb-0">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-2xl font-bold text-gray-800">My Dashboard</h1>
                <p className="text-sm text-gray-600">Welcome, {user.name}!</p>
              </div>
              <button onClick={refreshDashboard} disabled={loadingStates.profile} className="p-2 border rounded hover:bg-gray-50">
                <RefreshCw className={`w-4 h-4 ${loadingStates.profile ? "animate-spin" : ""}`} />
              </button>
            </div>
            
            {/* Navigation Tabs */}
            <div className="flex gap-2 mt-4 overflow-x-auto pb-2">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  style={activeTab === tab.id ? { backgroundColor: "rgb(39,113,183)" } : {}}
                  className={`flex items-center gap-2 px-4 py-2 rounded text-sm font-medium transition-all ${
                    activeTab === tab.id ? "text-white" : "text-gray-600 bg-gray-100 hover:bg-gray-200"
                  }`}
                >
                  <tab.icon className="w-4 h-4" /> {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="border border-gray-300 border-t-0 bg-gray-50">
            {/* Overview Tab */}
            {activeTab === "overview" && (
              <div className="p-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                  <div className="bg-white border rounded p-4 flex justify-between items-center">
                    <div><p className="text-sm text-gray-500">Saved</p><p className="text-2xl font-bold">{savedProperties.length}</p></div>
                    <Heart className="w-8 h-8 text-blue-600" />
                  </div>
                  {/* Other stats placeholders */}
                </div>
                
                {/* Recent Properties Preview */}
                <h3 className="font-semibold text-gray-800 mb-3">Recently Saved</h3>
                {savedProperties.length === 0 ? (
                  <div className="bg-white p-8 text-center rounded border"><p>No saved properties yet.</p></div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {savedProperties.slice(0, 3).map(p => (
                      <div key={p.id} className="bg-white border rounded overflow-hidden">
                        <img src={p.image} alt={p.title} className="w-full h-32 object-cover" />
                        <div className="p-3">
                          <h4 className="font-medium truncate">{p.title}</h4>
                          <p className="text-sm text-gray-500">{p.location}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Profile Tab */}
            {activeTab === "profile" && (
              <div className="p-4">
                <div className="bg-white border rounded p-6">
                  <div className="flex justify-between mb-6">
                    <h3 className="font-semibold">Profile Info</h3>
                    {!editMode && <button onClick={() => setEditMode(true)} className="text-blue-600 text-sm font-medium"><Edit3 className="w-4 h-4 inline mr-1"/> Edit</button>}
                  </div>
                  
                  <div className="flex items-center gap-6 mb-6">
                    <div className="w-20 h-20 rounded-full bg-blue-100 flex items-center justify-center overflow-hidden border">
                      {imagePreview ? <img src={imagePreview} className="w-full h-full object-cover" /> : <span className="text-2xl font-bold text-blue-600">{firstLetter}</span>}
                    </div>
                    {editMode && (
                      <div>
                        <input ref={fileInputRef} type="file" className="hidden" onChange={handleImageSelect} accept="image/*" />
                        <button onClick={() => fileInputRef.current?.click()} className="px-3 py-1 bg-gray-800 text-white rounded text-sm mr-2">Change</button>
                        <button onClick={handleRemoveImage} className="text-red-600 text-sm">Remove</button>
                      </div>
                    )}
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm text-gray-500">Name</label>
                      {editMode ? <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full border p-2 rounded" /> : <p className="font-medium">{user.name}</p>}
                    </div>
                    <div>
                      <label className="text-sm text-gray-500">Email</label>
                      <p className="font-medium">{user.email}</p>
                    </div>
                    <div>
                      <label className="text-sm text-gray-500">Phone</label>
                      {editMode ? <input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className="w-full border p-2 rounded" /> : <p className="font-medium">{user.phone || "-"}</p>}
                    </div>
                    <div>
                      <label className="text-sm text-gray-500">Location</label>
                      {editMode ? <input value={form.location} onChange={e => setForm({...form, location: e.target.value})} className="w-full border p-2 rounded" /> : <p className="font-medium">{user.location || "-"}</p>}
                    </div>
                  </div>

                  {editMode && (
                    <div className="mt-6 flex gap-3">
                      <button onClick={handleUpdateProfile} disabled={loadingStates.update} className="px-4 py-2 bg-blue-600 text-white rounded text-sm hover:bg-blue-700">
                        {loadingStates.update ? "Saving..." : "Save Changes"}
                      </button>
                      <button onClick={handleCancelEdit} className="px-4 py-2 border rounded text-sm">Cancel</button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Saved Properties Tab */}
            {activeTab === "saved" && (
              <div className="p-4">
                <div className="bg-white border border-gray-300 rounded overflow-hidden">
                  {/* Search Bar */}
                  <div className="p-4 border-b flex justify-between items-center flex-wrap gap-3">
                    <div className="relative">
                      <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                      <input 
                        type="text" 
                        placeholder="Search properties..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-9 pr-4 py-2 border rounded text-sm w-64 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </div>
                    <button onClick={() => router.push("/properties")} className="text-sm text-blue-600 font-medium hover:underline flex items-center gap-1">
                      <Plus className="w-4 h-4" /> Add New
                    </button>
                  </div>

                  {/* Table */}
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
                        <tr>
                          <th className="px-6 py-3 text-left">Property</th>
                          <th className="px-6 py-3 text-left">Location</th>
                          <th className="px-6 py-3 text-left">Price</th>
                          <th className="px-6 py-3 text-left">Type</th>
                          <th className="px-6 py-3 text-center">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {loadingStates.properties ? (
                          <tr><td colSpan="5" className="p-8 text-center text-gray-500">Loading properties...</td></tr>
                        ) : filteredProperties.length === 0 ? (
                          <tr><td colSpan="5" className="p-8 text-center text-gray-500">No properties found.</td></tr>
                        ) : (
                          paginatedProperties.map((p) => (
                            <tr key={p.id} className="hover:bg-gray-50">
                              <td className="px-6 py-4">
                                <div className="flex items-center gap-3">
                                  <img src={p.image} className="w-12 h-12 rounded object-cover bg-gray-200" alt="" />
                                  <div className="font-medium text-gray-900 truncate max-w-[200px]" title={p.title}>{p.title}</div>
                                </div>
                              </td>
                              <td className="px-6 py-4 text-sm text-gray-600">{p.location}</td>
                              <td className="px-6 py-4 text-sm font-medium">AED {utils.formatPrice(p.price)}</td>
                              <td className="px-6 py-4 text-sm"><span className="px-2 py-1 bg-blue-50 text-blue-700 rounded text-xs">{p.type}</span></td>
                              <td className="px-6 py-4 text-center">
                                <div className="flex justify-center gap-2">
                                  <button onClick={() => router.push(`/properties/${p.id}`)} className="p-1.5 text-gray-500 hover:bg-gray-100 rounded"><Eye className="w-4 h-4" /></button>
                                  <button 
                                    onClick={() => { setDeleteTarget({ id: p.id, title: p.title }); setShowDeleteModal(true); }}
                                    className="p-1.5 text-red-500 hover:bg-red-50 rounded"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                  
                  {/* Pagination */}
                  {filteredProperties.length > showCount && (
                    <div className="px-4 py-3 border-t flex justify-between items-center text-sm">
                      <span className="text-gray-600">Page {currentPage} of {totalPages}</span>
                      <div className="flex gap-1">
                        <button disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)} className="px-3 py-1 border rounded disabled:opacity-50">Prev</button>
                        <button disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)} className="px-3 py-1 border rounded disabled:opacity-50">Next</button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Settings Tab */}
            {activeTab === "settings" && (
              <div className="p-8 text-center text-gray-500">
                <Settings className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                <p>Settings coming soon...</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}