"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  User,
  Save,
  Loader2,
  Share2,
  Edit,
  ArrowRight,
  X,
  Check,
  Trash2,
} from "lucide-react";
import { Toaster, toast } from "react-hot-toast";
import {
  getAdminToken,
  isAdminTokenValid,
  getCurrentSessionType,
  logoutAll,
} from "../../../../utils/auth";
import AdminNavbar from "../../dashboard/header/DashboardNavbar";
// Import Delete Modal
import DeleteModal from "../../../components/modals/DeleteModal";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export default function AddUserPage() {
  const router = useRouter();

  // ==================== AUTH STATE ====================
  const [admin, setAdmin] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [logoutLoading, setLogoutLoading] = useState(false);

  // ==================== UI STATE ====================
  const [activeTab, setActiveTab] = useState("personal");
  const [submitting, setSubmitting] = useState(false);
  const [isTargetEditing, setIsTargetEditing] = useState(false);
  
  // Delete Modal State
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  // ==================== FORM DATA STATE ====================
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    marketing_name: "",
    full_legal_name: "",
    gender: "",
    mobile_phone: "",
    password: "",
    email: "",
    dob: "",
    website: "",
    instagram: "",
    linkedin: "",
    facebook: "",
    twitter: "",
    google_plus: "",
  });

  // Target Data State
  const [targetData, setTargetData] = useState(() => {
    const months = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ];
    return months.map((month, index) => ({
      month,
      listings: index === 0 ? "zxz" : "",
      leads: index === 0 ? "xzx" : "",
      viewings: index === 0 ? "xzx" : "",
      transactions: index === 0 ? "xzxz" : "",
    }));
  });

  // Permissions State (Placeholder for now)
  const [permissionsData, setPermissionsData] = useState({
    can_edit: true,
    can_delete: false,
    can_view_leads: true
  });

  // ==================== AUTH CHECK ====================
  const handleAuthFailure = useCallback(() => {
    logoutAll();
    window.location.href = "/admin/login";
  }, []);

  const checkAuth = useCallback(async () => {
    try {
      const sessionType = getCurrentSessionType();
      if (sessionType !== "admin") {
        handleAuthFailure();
        return;
      }
      const token = getAdminToken();
      if (!token || !isAdminTokenValid()) {
        handleAuthFailure();
        return;
      }
      const payload = JSON.parse(atob(token.split(".")[1]));
      setAdmin({
        id: payload.id,
        name: payload.name,
        email: payload.email,
        role: payload.role || "admin",
      });
      setIsAuthenticated(true);
      setAuthLoading(false);
    } catch (error) {
      handleAuthFailure();
    }
  }, [handleAuthFailure]);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const handleLogout = useCallback(async () => {
    setLogoutLoading(true);
    logoutAll();
    window.location.href = "/admin/login";
  }, []);

  // ==================== HANDLERS ====================
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleTargetChange = (index, field, value) => {
    const newData = [...targetData];
    newData[index][field] = value;
    setTargetData(newData);
  };

  const toggleTargetEdit = (value) => {
    setIsTargetEditing(value);
  };

  // ==================== MAIN SUBMIT HANDLER ====================
  // This handles saving from ANY tab (Personal or Target)
  const handleCreateUser = async (e) => {
    if (e) e.preventDefault();
    
    // Basic Validation
    if (!formData.email || !formData.password) {
      toast.error("Email and Password are required");
      // Switch to personal tab if missing core info
      if (activeTab !== 'personal') setActiveTab('personal');
      return;
    }

    setSubmitting(true);
    const toastId = toast.loading("Creating user...");

    try {
      const token = getAdminToken();

      // 1. Construct FormData
      const submitData = new FormData();

      // 2. Append Personal Info
      Object.keys(formData).forEach(key => {
        if (formData[key]) {
          submitData.append(key, formData[key]);
        }
      });

      // 3. Append Targets (as JSON string)
      submitData.append('targets', JSON.stringify(targetData));

      // 4. Append Permissions (as JSON string)
      submitData.append('permissions', JSON.stringify(permissionsData));

      // 5. Default Fields
      submitData.append('usertype', 'user');
      submitData.append('status', '1');
      submitData.append('public_permision', '1');

      // Debugging: Console Log the payload
      console.log("🚀 Submitting Payload:");
      for (let pair of submitData.entries()) {
        console.log(pair[0] + ': ' + pair[1]);
      }

      // 6. API Call
      const response = await fetch(`${API_BASE_URL}/api/v1/users/register`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: submitData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to create user");
      }

      console.log("✅ API Response:", data);
      toast.success("User created successfully!", { id: toastId });
      
      // Redirect after success
      setTimeout(() => {
        router.push("/admin/users");
      }, 1500);

    } catch (error) {
      console.error("❌ Submit Error:", error);
      toast.error(error.message || "Something went wrong", { id: toastId });
    } finally {
      setSubmitting(false);
      setIsTargetEditing(false);
    }
  };

  // ==================== DELETE HANDLER ====================
  const handleDeleteTrigger = () => {
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = () => {
    // Since this is an "Add User" page, "Delete" effectively means "Cancel/Abort"
    console.log("🗑️ User creation cancelled/deleted");
    setIsDeleteModalOpen(false);
    toast("Creation cancelled");
    router.push("/admin/users");
  };

  // ==================== RENDER ====================
  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center font-sans">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated || !admin) return null;

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-800 pb-10">
      <Toaster position="top-right" />

      {/* Delete Modal Component */}
      <DeleteModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        title="Cancel User Creation?"
        message="Are you sure you want to cancel? Any unsaved data will be lost."
        confirmText="Yes, Discard"
        cancelText="No, Keep Editing"
      />

      <AdminNavbar
        admin={admin}
        isAuthenticated={isAuthenticated}
        onLogout={handleLogout}
        logoutLoading={logoutLoading}
      />

      <div className="max-w-[1400px] mx-auto px-4 md:px-6 py-6">
        
        {/* TABS */}
        <div className="flex flex-wrap gap-1 mb-6 border-b border-gray-200 bg-white rounded-t-lg px-2 pt-2 shadow-sm">
          {["Personal Information", "Target & Assignments", "Permissions"].map((tabName) => {
            const tabKey = tabName.split(" ")[0].toLowerCase();
            const isActive = activeTab === tabKey;
            
            return (
              <button
                key={tabKey}
                onClick={() => setActiveTab(tabKey)}
                className={`
                  px-6 py-3 text-sm font-medium transition-colors border-b-2 rounded-t-md
                  ${isActive 
                    ? "border-gray-800 text-gray-900 bg-gray-50" 
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                  }
                `}
              >
                {tabName}
              </button>
            );
          })}
        </div>

        {/* ================== PERSONAL INFORMATION TAB ================== */}
        {activeTab === "personal" && (
          <form onSubmit={handleCreateUser} className="bg-white rounded-b-xl rounded-tr-xl shadow-sm border border-gray-200 -mt-6 relative z-10">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="text-lg font-semibold text-gray-800">
                Personal Information
              </h2>
              <div className="flex gap-3">
                 {/* Delete/Cancel Button */}
                 <button
                  type="button"
                  onClick={handleDeleteTrigger}
                  className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
                >
                  <Trash2 className="w-4 h-4" /> Discard
                </button>
                
                {/* Save Button */}
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-sm font-medium transition-colors flex items-center gap-2 shadow-sm"
                >
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save"}
                </button>
              </div>
            </div>

            <div className="p-6 space-y-8">
              {/* User Info */}
              <section>
                <div className="flex items-center gap-2 mb-6">
                  <div className="p-1.5 bg-purple-100 rounded text-purple-600">
                    <User className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-medium text-gray-700">User Info</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-gray-600">First Name</label>
                    <input
                      type="text"
                      name="first_name"
                      value={formData.first_name}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none transition-shadow"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-gray-600">Last Name</label>
                    <input
                      type="text"
                      name="last_name"
                      value={formData.last_name}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none transition-shadow"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-gray-600">Marketing Name</label>
                    <input
                      type="text"
                      name="marketing_name"
                      value={formData.marketing_name}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none transition-shadow"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-gray-600">Full Legal Name</label>
                    <input
                      type="text"
                      name="full_legal_name"
                      value={formData.full_legal_name}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none transition-shadow"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-gray-600">Gender</label>
                    <div className="flex items-center gap-6 mt-2">
                      {["Male", "Female", "Other"].map((g) => (
                        <label key={g} className="flex items-center gap-2 cursor-pointer group">
                          <input
                            type="radio"
                            name="gender"
                            value={g}
                            checked={formData.gender === g}
                            onChange={handleChange}
                            className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                          />
                          <span className="text-sm text-gray-600 group-hover:text-gray-900">{g}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  <div className="hidden md:block"></div>
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-gray-600">Mobile</label>
                    <div className="relative">
                      <div className="absolute left-0 top-0 bottom-0 w-14 bg-gray-50 border border-r-0 border-gray-300 rounded-l-lg flex items-center justify-center">
                         <span className="text-lg">🇦🇪</span>
                      </div>
                      <input
                        type="text"
                        name="mobile_phone"
                        placeholder="Mobile"
                        value={formData.mobile_phone}
                        onChange={handleChange}
                        className="w-full pl-16 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none transition-shadow"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-gray-600">Password <span className="text-red-500">*</span></label>
                    <input
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none transition-shadow"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-gray-600">Email <span className="text-red-500">*</span></label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none transition-shadow"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-gray-600">Date of Birth</label>
                    <input
                      type="date"
                      name="dob"
                      value={formData.dob}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none transition-shadow text-gray-600"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-gray-600">Website</label>
                    <input
                      type="text"
                      name="website"
                      value={formData.website}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none transition-shadow"
                    />
                  </div>
                </div>
              </section>

              <hr className="border-gray-100" />

              {/* Social Media */}
              <section>
                <div className="flex items-center gap-2 mb-6">
                  <div className="p-1.5 bg-blue-50 rounded text-blue-600">
                    <Share2 className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-medium text-gray-700">Social Media</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                  {["Instagram", "Linkedin", "Facebook", "Twitter", "Google_Plus"].map((social) => (
                    <div key={social} className="space-y-1">
                      <label className="text-sm font-medium text-gray-600">{social.replace("_", " ")}</label>
                      <input
                        type="text"
                        name={social.toLowerCase()}
                        value={formData[social.toLowerCase()]}
                        onChange={handleChange}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none transition-shadow"
                      />
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </form>
        )}

        {/* ================== TARGET & ASSIGNMENTS TAB ================== */}
        {activeTab === "target" && (
          <div className="bg-white rounded-b-xl rounded-tr-xl shadow-sm border border-gray-200 -mt-6 relative z-10">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="text-lg font-bold text-gray-800">Target</h2>
              <div className="flex items-center gap-3">
                {isTargetEditing ? (
                  <>
                    <button
                      onClick={() => toggleTargetEdit(false)}
                      className="px-4 py-1.5 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 bg-white transition-colors"
                    >
                      Cancel
                    </button>
                    {/* Saving targets in Add Page actually submits the whole user creation */}
                    <button
                      onClick={handleCreateUser}
                      disabled={submitting}
                      className="px-4 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-md text-sm font-medium transition-colors shadow-sm flex items-center gap-2"
                    >
                      {submitting ? <Loader2 className="w-3 h-3 animate-spin" /> : "Save"}
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => toggleTargetEdit(true)}
                    className="flex items-center gap-1 px-4 py-1.5 border border-gray-300 rounded-md text-sm font-medium text-gray-600 hover:bg-gray-50 bg-white transition-colors"
                  >
                    <Edit className="w-3 h-3" /> Edit
                  </button>
                )}
                <span className="px-3 py-1.5 bg-gray-100 text-gray-600 rounded-md text-sm font-medium border border-gray-200">
                  2026
                </span>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto p-1">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-500 w-1/5">Month</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-500 w-1/5">Listings</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-500 w-1/5">Leads</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-500 w-1/5">Viewings</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-500 w-1/5">Transactions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {targetData.map((row, index) => (
                    <tr
                      key={row.month}
                      style={{ backgroundColor: index % 2 === 0 ? "rgb(236,237,238)" : "white" }}
                    >
                      <td className="px-6 py-4 text-sm text-gray-800 font-medium">
                        {row.month}
                      </td>
                      
                      {["listings", "leads", "viewings", "transactions"].map((field) => (
                        <td key={field} className="px-6 py-2">
                          {isTargetEditing ? (
                            <input
                              type="text"
                              value={row[field]}
                              onChange={(e) => handleTargetChange(index, field, e.target.value)}
                              className="w-full px-3 py-1.5 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 bg-white"
                            />
                          ) : (
                            <span className="text-sm text-gray-600 block py-1.5 min-h-[24px]">
                              {row[field]}
                            </span>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ================== PERMISSIONS TAB ================== */}
        {activeTab === "permissions" && (
          <div className="bg-white rounded-b-xl rounded-tr-xl shadow-sm border border-gray-200 -mt-6 relative z-10 p-16 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-50 mb-4 text-gray-400">
              <User className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-medium text-gray-900">Permissions Settings</h3>
            <p className="mt-1 text-gray-500 max-w-sm mx-auto mb-6">
              Configure what this user can access and modify within the dashboard.
            </p>
            {/* Placeholder for future permission controls */}
            <button 
                onClick={handleCreateUser}
                disabled={submitting}
                className="px-6 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-sm font-medium"
            >
                {submitting ? "Creating User..." : "Save Default Permissions"}
            </button>
          </div>
        )}

      </div>
    </div>
  );
}