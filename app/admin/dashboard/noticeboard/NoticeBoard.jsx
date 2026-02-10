"use client";

import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import {
  Plus,
  X,
  Eye,
  Trash2,
  Calendar,
  User,
  Loader2,
  CheckCircle,
  Send,
  Globe
} from "lucide-react";
import toast from "react-hot-toast";
import { getAdminToken } from "../../../../utils/auth";
import DeleteModal from "../../../components/modals/DeleteModal"; // Custom Delete Modal

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

// ==================== AXIOS INSTANCE ====================
const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = getAdminToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
}, (error) => Promise.reject(error));

// ==================== INITIAL FORM STATE ====================
const INITIAL_FORM_STATE = {
  Headings: "",
  Description: "",
  assign: "",
  date: new Date().toISOString().split("T")[0],
  title: "",
  slug: "",
  descriptions: "",
  seo_title: "",
  seo_keywork: "",
  seo_description: "",
};

export default function NoticeBoard() {
  // State
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modals
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [viewingNotice, setViewingNotice] = useState(null);

  // Delete Modal State
  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    id: null,
    heading: ""
  });

  // Forms
  const [formData, setFormData] = useState(INITIAL_FORM_STATE);
  const [saveLoading, setSaveLoading] = useState(false);

  // ==================== FETCH DATA ====================
  const fetchNotices = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get("/api/v1/notices");
      if (res.data.success) {
        setNotices(res.data.data || []);
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to load notices");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotices();
  }, [fetchNotices]);

  // ==================== HANDLERS ====================
  
  const generateSlug = (text) => {
    return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  };

  const handleFormChange = (field, value) => {
    setFormData((prev) => {
      const newData = { ...prev, [field]: value };
      if (field === 'Headings') {
        if (!prev.slug || prev.slug === generateSlug(prev.Headings || '')) {
          newData.slug = generateSlug(value);
        }
      }
      return newData;
    });
  };

  // Open Create Modal
  const openCreateModal = () => {
    setFormData({ ...INITIAL_FORM_STATE, date: new Date().toISOString().split("T")[0] });
    setIsEditing(false);
    setIsFormOpen(true);
  };

  // Open Edit Modal
  const openEditModal = (notice) => {
    setFormData({
      Headings: notice.Headings || "",
      Description: notice.Description || "",
      assign: notice.assign || "",
      date: notice.date ? notice.date.split("T")[0] : "",
      title: notice.title || "",
      slug: notice.slug || "",
      descriptions: notice.descriptions || "",
      seo_title: notice.seo_title || "",
      seo_keywork: notice.seo_keywork || "",
      seo_description: notice.seo_description || "",
    });
    setIsEditing(true);
    setEditingId(notice.id);
    setIsFormOpen(true);
  };

  // Open View Modal
  const openViewModal = (notice) => {
    setViewingNotice(notice);
    setIsViewOpen(true);
  };

  // Create/Update Action
  const handleSave = async () => {
    if (!formData.Headings?.trim()) return toast.error("Heading is required");

    setSaveLoading(true);
    try {
      const payload = { ...formData };
      let res;
      if (isEditing) {
        res = await api.put(`/api/v1/notices/${editingId}`, payload);
      } else {
        res = await api.post("/api/v1/notices", payload);
      }

      if (res.data.success) {
        if (isEditing) {
          setNotices(prev => prev.map(n => n.id === editingId ? res.data.data : n));
          toast.success("Notice Updated");
        } else {
          setNotices(prev => [res.data.data, ...prev]);
          toast.success("Notice Created");
        }
        setIsFormOpen(false);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Operation failed");
    } finally {
      setSaveLoading(false);
    }
  };

  // Trigger Delete Modal
  const handleDeleteClick = (notice) => {
    setDeleteModal({
      isOpen: true,
      id: notice.id,
      heading: notice.Headings || "this notice"
    });
  };

  // Confirm Delete Action
  const handleDeleteConfirm = async () => {
    if (!deleteModal.id) return;
    
    setSaveLoading(true); // Reusing loading state for delete modal
    try {
      const res = await api.delete(`/api/v1/notices/${deleteModal.id}`);
      if (res.data.success) {
        setNotices(prev => prev.filter(n => n.id !== deleteModal.id));
        toast.success("Deleted Successfully");
        setDeleteModal({ isOpen: false, id: null, heading: "" });
      }
    } catch (err) {
      toast.error("Failed to delete");
    } finally {
      setSaveLoading(false);
    }
  };

  return (
    <>
      {/* ==================== MAIN CARD UI ==================== */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden font-sans max-w-4xl mx-auto">
        
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-800">Noticeboard</h2>
          <button 
            onClick={openCreateModal}
            className="flex items-center gap-1 px-4 py-1.5 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <Plus className="w-4 h-4" /> Add
          </button>
        </div>

        {/* List Body */}
        <div className="min-h-[200px] max-h-[600px] overflow-y-auto">
          {loading ? (
            <div className="flex justify-center py-8"><Loader2 className="animate-spin text-gray-400" /></div>
          ) : notices.length === 0 ? (
            <div className="text-center py-8 text-gray-400 text-sm">No notices found.</div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {notices.map((notice) => (
                <li key={notice.id} className="p-4 flex justify-between items-start group hover:bg-gray-50 transition-colors">
                  {/* Left Content */}
                  <div className="flex flex-col gap-1 pr-4">
                    <span 
                        className="text-sm font-medium text-gray-800 cursor-pointer hover:text-blue-600"
                        onClick={() => openEditModal(notice)} // Clicking title opens Edit for quick access
                    >
                        {notice.Headings || "Untitled Notice"}
                    </span>
                    <span className="text-xs text-gray-500">
                        {notice.date ? new Date(notice.date).toLocaleDateString("en-CA") : 'N/A'}
                    </span>
                    <span className="text-xs text-blue-500">
                        by {notice.assign || "Unknown"}
                    </span>
                  </div>

                  {/* Right Actions */}
                  <div className="flex items-center gap-4 pt-1">
                    <button 
                        onClick={() => openViewModal(notice)} 
                        className="text-gray-500 hover:text-gray-800 transition-colors"
                        title="View Details"
                    >
                        <Eye className="w-5 h-5" />
                    </button>
                    <button 
                        onClick={() => handleDeleteClick(notice)} 
                        className="text-red-500 hover:text-red-700 transition-colors"
                        title="Delete"
                    >
                        <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* ==================== FORM MODAL (Create/Edit) ==================== */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setIsFormOpen(false)} />
          <div className="relative w-full max-w-2xl bg-white rounded-xl shadow-2xl border border-gray-100 overflow-hidden max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="sticky top-0 flex justify-between items-center px-6 py-4 border-b border-gray-100 bg-white z-10">
              <h3 className="text-lg font-semibold text-gray-800">{isEditing ? "Edit Notice" : "Add Notice"}</h3>
              <button onClick={() => setIsFormOpen(false)}><X className="w-5 h-5 text-gray-500" /></button>
            </div>

            {/* Form Fields */}
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Heading *</label>
                  <input
                    type="text"
                    value={formData.Headings}
                    onChange={(e) => handleFormChange("Headings", e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-blue-500"
                    placeholder="Notice Heading"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Slug (Auto)</label>
                  <input
                    type="text"
                    value={formData.slug}
                    readOnly
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-gray-50 text-gray-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Assign To</label>
                  <input
                    type="text"
                    value={formData.assign}
                    onChange={(e) => handleFormChange("assign", e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-blue-500"
                    placeholder="e.g. Sales Team"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => handleFormChange("date", e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Short Description</label>
                <textarea
                  value={formData.Description}
                  onChange={(e) => handleFormChange("Description", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-blue-500 resize-none"
                  rows={2}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Content</label>
                <textarea
                  value={formData.descriptions}
                  onChange={(e) => handleFormChange("descriptions", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-blue-500 resize-none"
                  rows={4}
                />
              </div>

              {/* SEO Section Toggle */}
              <div className="border-t pt-4">
                <p className="text-xs font-bold text-gray-400 mb-2 uppercase flex items-center gap-1"><Globe className="w-3 h-3"/> SEO (Optional)</p>
                <div className="space-y-3">
                    <input type="text" placeholder="SEO Title" value={formData.seo_title} onChange={(e) => handleFormChange("seo_title", e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs" />
                    <input type="text" placeholder="Keywords" value={formData.seo_keywork} onChange={(e) => handleFormChange("seo_keywork", e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs" />
                    <textarea placeholder="Meta Description" rows={2} value={formData.seo_description} onChange={(e) => handleFormChange("seo_description", e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs resize-none" />
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="sticky bottom-0 flex justify-end gap-3 px-6 py-4 border-t border-gray-100 bg-white">
              <button onClick={() => setIsFormOpen(false)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
              <button onClick={handleSave} disabled={saveLoading} className="flex items-center gap-2 px-4 py-2 text-sm text-white bg-gray-900 rounded-lg hover:bg-gray-800">
                {saveLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : isEditing ? "Update" : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== VIEW MODAL ==================== */}
      {isViewOpen && viewingNotice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setIsViewOpen(false)} />
          <div className="relative w-full max-w-lg bg-white rounded-xl shadow-2xl p-6">
             <div className="flex justify-between items-start mb-4">
                <h2 className="text-xl font-bold text-gray-800">{viewingNotice.Headings}</h2>
                <button onClick={() => setIsViewOpen(false)}><X className="w-5 h-5 text-gray-400" /></button>
             </div>
             
             <div className="flex gap-4 text-xs text-gray-500 mb-4">
                 <span className="flex items-center gap-1"><Calendar className="w-3 h-3"/> {viewingNotice.date?.split("T")[0]}</span>
                 <span className="flex items-center gap-1 text-blue-600"><User className="w-3 h-3"/> {viewingNotice.assign}</span>
             </div>

             <div className="space-y-4 text-sm text-gray-700">
                {viewingNotice.Description && <p className="italic bg-gray-50 p-3 rounded border border-gray-100">{viewingNotice.Description}</p>}
                <p className="whitespace-pre-wrap">{viewingNotice.descriptions}</p>
             </div>
             
             <div className="mt-6 flex justify-end">
                <button onClick={() => setIsViewOpen(false)} className="px-4 py-2 bg-gray-900 text-white rounded-lg text-sm">Close</button>
             </div>
          </div>
        </div>
      )}

      {/* ==================== DELETE MODAL (Custom) ==================== */}
      <DeleteModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ ...deleteModal, isOpen: false })}
        onConfirm={handleDeleteConfirm}
        loading={saveLoading}
        title="Delete Notice"
        message="Are you sure you want to delete this notice?"
        itemName={deleteModal.heading}
        warningText="This action cannot be undone."
      />
    </>
  );
}