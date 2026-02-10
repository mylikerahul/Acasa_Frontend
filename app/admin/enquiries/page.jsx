"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import {
  Search,
  Trash2,
  Edit3,
  Plus,
  LayoutGrid,
  ArrowUpDown,
  Mail,
  Phone,
  Home,
  ChevronDown,
  Eye,
  DollarSign,
  Calendar,
  Building2,
  Bed
} from "lucide-react";
import { Toaster, toast } from "react-hot-toast";
import {
  getAdminToken,
  isAdminTokenValid,
  getCurrentSessionType,
  logoutAll,
} from "../../../utils/auth";
import AdminNavbar from "../dashboard/header/DashboardNavbar";
import DeleteModal from "../../components/modals/DeleteModal";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

const ALL_COLUMNS = [
  { id: "id", label: "ID", key: "id" },
  { id: "status", label: "Status", key: "status" },
  { id: "name", label: "Name", key: "contact_id" },
  { id: "phone", label: "Phone", key: "phone" },
  { id: "email", label: "E-mail", key: "email" },
  { id: "contact_date", label: "Contact Date", key: "contact_date" },
  { id: "property", label: "Property", key: "building" },
  { id: "listing_type", label: "Listing Type", key: "listing_type" },
  { id: "project", label: "Project", key: "project_id" },
  { id: "price", label: "Price", key: "price_min" },
  { id: "bedroom", label: "Bedroom", key: "bedroom_min" },
  { id: "lead_source", label: "Lead Source", key: "lead_source" },
  { id: "comment", label: "Comment", key: "message" },
  { id: "actions", label: "Actions", key: "actions" },
];

const STATUS_COLORS = {
  "New": "bg-blue-50 text-blue-700 border-blue-200",
  "In Progress": "bg-yellow-50 text-yellow-700 border-yellow-200",
  "Contacted": "bg-purple-50 text-purple-700 border-purple-200",
  "Qualified": "bg-green-50 text-green-700 border-green-200",
  "Lost": "bg-red-50 text-red-700 border-red-200",
  "Converted": "bg-emerald-50 text-emerald-700 border-emerald-200",
};

const PRIORITY_COLORS = {
  "High": "bg-red-50 text-red-600 border-red-200",
  "Medium": "bg-yellow-50 text-yellow-600 border-yellow-200",
  "Low": "bg-gray-50 text-gray-600 border-gray-200",
  "Urgent": "bg-orange-50 text-orange-600 border-orange-200",
};

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export default function EnquiriesPage() {
  const router = useRouter();

  const [admin, setAdmin] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showCount, setShowCount] = useState(25);
  const [currentPage, setCurrentPage] = useState(1);
  const [visibleColumns, setVisibleColumns] = useState(
    new Set(["id", "status", "name", "phone", "email", "contact_date", "property", "listing_type", "price", "bedroom", "lead_source", "actions"])
  );
  const [showColumnDropdown, setShowColumnDropdown] = useState(false);
  const [selectedEnquiries, setSelectedEnquiries] = useState(new Set());
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  
  // Filters
  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [listingTypeFilter, setListingTypeFilter] = useState("");
  
  const [deleteModalState, setDeleteModalState] = useState({
    isOpen: false,
    id: null,
    isBulk: false,
  });
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    const requestInterceptor = api.interceptors.request.use((config) => {
      const token = getAdminToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    return () => {
      api.interceptors.request.eject(requestInterceptor);
    };
  }, []);

  const handleAuthFailure = useCallback(() => {
    logoutAll();
    setAdmin(null);
    setIsAuthenticated(false);
    setAuthLoading(false);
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

      try {
        await api.get("/api/v1/users/admin/verify-token");
        const payload = JSON.parse(atob(token.split(".")[1]));
        
        if (payload.userType !== "admin") {
          handleAuthFailure();
          return;
        }

        setAdmin({
          id: payload.id,
          name: payload.name,
          email: payload.email,
          role: payload.role || "admin",
          userType: payload.userType,
        });
        setIsAuthenticated(true);
      } catch (error) {
        handleAuthFailure();
      }
    } catch (error) {
      handleAuthFailure();
    } finally {
      setAuthLoading(false);
    }
  }, [handleAuthFailure]);

  const handleLogout = useCallback(async () => {
    try {
      await api.post("/api/v1/users/logout");
      toast.success("Logged out successfully");
    } catch (err) {
      // ignore
    } finally {
      handleAuthFailure();
    }
  }, [handleAuthFailure]);

  const fetchEnquiries = useCallback(async () => {
    try {
      setLoading(true);
      
      const params = {
        page: currentPage,
        limit: showCount,
        ...(statusFilter && { status: statusFilter }),
        ...(priorityFilter && { priority: priorityFilter }),
        ...(listingTypeFilter && { listing_type: listingTypeFilter }),
      };

      const { data } = await api.get("/api/v1/enquiries/all", { params });

      if (data.success) {
        setEnquiries(data.data || []);
        setTotal(data.total || 0);
        setTotalPages(data.totalPages || 1);
      }
    } catch (err) {
      if (err.response?.status === 401) handleAuthFailure();
      toast.error(err.response?.data?.message || "Failed to load enquiries");
    } finally {
      setLoading(false);
    }
  }, [handleAuthFailure, currentPage, showCount, statusFilter, priorityFilter, listingTypeFilter]);

  const searchEnquiries = useCallback(async () => {
    if (!search.trim()) {
      fetchEnquiries();
      return;
    }

    try {
      setLoading(true);
      const filtered = enquiries.filter(e => 
        (e.building || '').toLowerCase().includes(search.toLowerCase()) ||
        (e.message || '').toLowerCase().includes(search.toLowerCase()) ||
        (e.lead_source || '').toLowerCase().includes(search.toLowerCase())
      );
      setEnquiries(filtered);
      setTotal(filtered.length);
    } catch (err) {
      toast.error("Search failed");
    } finally {
      setLoading(false);
    }
  }, [search, fetchEnquiries, enquiries]);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    if (isAuthenticated) {
      const timer = setTimeout(() => {
        if (search.trim()) searchEnquiries();
        else fetchEnquiries();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [isAuthenticated, search, currentPage, showCount, statusFilter, priorityFilter, listingTypeFilter]);

  const handleDeleteConfirm = async () => {
    setDeleteLoading(true);
    const { id, isBulk } = deleteModalState;

    try {
      if (isBulk) {
        const idsToDelete = Array.from(selectedEnquiries);
        await api.post("/api/v1/enquiries/bulk-delete", { ids: idsToDelete });
        
        setEnquiries(prev => prev.filter(e => !selectedEnquiries.has(e.id)));
        setTotal(prev => prev - selectedEnquiries.size);
        setSelectedEnquiries(new Set());
        toast.success("Enquiries deleted successfully");
      } else {
        await api.delete(`/api/v1/enquiries/delete/${id}`);
        setEnquiries(prev => prev.filter(e => e.id !== id));
        setTotal(prev => prev - 1);
        toast.success("Enquiry deleted successfully");
      }
    } catch (err) {
      toast.error("Failed to delete enquiry");
    } finally {
      setDeleteLoading(false);
      setDeleteModalState({ isOpen: false, id: null, isBulk: false });
      fetchEnquiries();
    }
  };

  const toggleSelectAll = () => {
    if (selectedEnquiries.size === enquiries.length) {
      setSelectedEnquiries(new Set());
    } else {
      setSelectedEnquiries(new Set(enquiries.map(e => e.id)));
    }
  };

  const toggleSelect = (id) => {
    setSelectedEnquiries(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const toggleColumnInFilter = (columnId) => {
    setVisibleColumns(prev => {
      const next = new Set(prev);
      if (next.has(columnId)) {
        next.delete(columnId);
      } else {
        next.add(columnId);
      }
      return next;
    });
  };

  const formatPrice = (min, max) => {
    if (!min && !max) return "-";
    if (min && max && min !== max) return `AED ${min.toLocaleString()} - ${max.toLocaleString()}`;
    return `AED ${(min || max).toLocaleString()}`;
  };

  const formatDate = (date) => {
    if (!date) return "-";
    return new Date(date).toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  if (authLoading) return null;
  if (!isAuthenticated || !admin) return null;

  return (
    <>
      <Toaster position="top-right" />
      <AdminNavbar admin={admin} isAuthenticated={isAuthenticated} onLogout={handleLogout} />

      <DeleteModal 
        isOpen={deleteModalState.isOpen}
        onClose={() => setDeleteModalState({ isOpen: false, id: null, isBulk: false })}
        onConfirm={handleDeleteConfirm}
        title="Delete Enquiry"
        message={deleteModalState.isBulk 
            ? `Are you sure you want to delete ${selectedEnquiries.size} enquiries?` 
            : "Are you sure you want to delete this enquiry? This action cannot be undone."}
        loading={deleteLoading}
      />

      <div className="min-h-screen bg-gray-50 p-6">
        <div className="flex flex-col gap-4">
          
        
          {/* ================= CONTROLS ================= */}
          <div className="flex flex-col gap-4">
            
            {/* Top Row: Buttons & Search */}
            <div className="flex justify-between items-center relative flex-wrap gap-3">
              <div className="flex items-center gap-2 flex-wrap">
                {/* New Enquiry Button */}
                <button
                  onClick={() => router.push("/admin/enquiries/add")}
                  className="flex items-center gap-2 bg-[#10B981] text-white px-4 py-2 rounded text-sm font-medium hover:bg-[#059669] transition-colors shadow-sm"
                >
                  <Plus size={18} strokeWidth={2.5} />
                  New Enquiry
                </button>

                {/* Column Visibility */}
                <div className="relative z-50">
                  <button
                    onClick={() => setShowColumnDropdown(!showColumnDropdown)}
                    className="flex items-center gap-1 p-2 bg-white border border-gray-300 rounded hover:bg-gray-50 transition-colors shadow-sm text-gray-700"
                    title="Column Visibility"
                  >
                    <LayoutGrid size={18} />
                    <ChevronDown size={14} />
                  </button>
                  
                  {showColumnDropdown && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setShowColumnDropdown(false)} />
                      <div className="absolute top-full left-0 mt-1 w-[600px] bg-white border border-gray-200 rounded-lg shadow-xl z-[60] p-5">
                        <div className="grid grid-cols-4 gap-y-3 gap-x-4">
                          {ALL_COLUMNS.map((col) => (
                            <label key={col.id} className="flex items-center gap-2 cursor-pointer select-none">
                              <input
                                type="checkbox"
                                checked={visibleColumns.has(col.id)}
                                onChange={() => toggleColumnInFilter(col.id)}
                                className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 transition-colors"
                              />
                              <span className="text-sm font-medium text-gray-700">{col.label}</span>
                            </label>
                          ))}
                        </div>
                        
                        <div className="flex justify-end mt-4 pt-2">
                          <button
                            onClick={() => setShowColumnDropdown(false)}
                            className="px-6 py-2 bg-blue-600 text-white text-sm font-medium rounded hover:bg-blue-700 transition-colors shadow-sm"
                          >
                            Apply
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {/* Bulk Delete */}
                {selectedEnquiries.size > 0 && (
                  <button
                    onClick={() => setDeleteModalState({ isOpen: true, id: null, isBulk: true })}
                    className="flex items-center gap-2 bg-red-50 text-red-600 px-4 py-2 rounded text-sm font-medium border border-red-200 hover:bg-red-100 shadow-sm"
                  >
                    <Trash2 size={16} />
                    Delete ({selectedEnquiries.size})
                  </button>
                )}
              </div>

              {/* Search Bar */}
              <div className="relative w-72">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="text"
                  placeholder="Search enquiries..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-white border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-[#10B981] focus:border-[#10B981] shadow-sm"
                />
              </div>
            </div>

            {/* Filters Row */}
            <div className="flex items-center gap-3 flex-wrap">
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="border border-gray-300 rounded px-3 py-1.5 bg-white text-sm focus:outline-none focus:border-[#10B981] shadow-sm"
              >
                <option value="">All Status</option>
                <option value="New">New</option>
                <option value="In Progress">In Progress</option>
                <option value="Contacted">Contacted</option>
                <option value="Qualified">Qualified</option>
                <option value="Lost">Lost</option>
                <option value="Converted">Converted</option>
              </select>

              <select
                value={priorityFilter}
                onChange={(e) => {
                  setPriorityFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="border border-gray-300 rounded px-3 py-1.5 bg-white text-sm focus:outline-none focus:border-[#10B981] shadow-sm"
              >
                <option value="">All Priority</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
                <option value="Urgent">Urgent</option>
              </select>

              <select
                value={listingTypeFilter}
                onChange={(e) => {
                  setListingTypeFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="border border-gray-300 rounded px-3 py-1.5 bg-white text-sm focus:outline-none focus:border-[#10B981] shadow-sm"
              >
                <option value="">All Listing Types</option>
                <option value="For Sale">For Sale</option>
                <option value="For Rent">For Rent</option>
              </select>

              {(statusFilter || priorityFilter || listingTypeFilter) && (
                <button
                  onClick={() => {
                    setStatusFilter("");
                    setPriorityFilter("");
                    setListingTypeFilter("");
                    setCurrentPage(1);
                  }}
                  className="text-sm text-red-600 hover:text-red-700 font-medium"
                >
                  Clear Filters
                </button>
              )}
            </div>

            {/* Show Entries */}
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <span>Show</span>
              <select
                value={showCount}
                onChange={(e) => {
                  setShowCount(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="border border-gray-300 rounded px-2 py-1 bg-white focus:outline-none focus:border-[#10B981] shadow-sm"
              >
                {[10, 25, 50, 100].map(n => <option key={n} value={n}>{n}</option>)}
              </select>
              <span>entries</span>
            </div>
          </div>


          {/* ================= TABLE ================= */}
          <div className="bg-white border border-gray-200 rounded-md shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="px-4 py-3 w-10">
                      <input
                        type="checkbox"
                        checked={selectedEnquiries.size === enquiries.length && enquiries.length > 0}
                        onChange={toggleSelectAll}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 w-4 h-4"
                      />
                    </th>
                    {ALL_COLUMNS.map(col => visibleColumns.has(col.id) && col.id !== 'actions' && (
                      <th key={col.id} className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider whitespace-nowrap border-l border-gray-100 first:border-0">
                        <div className="flex items-center gap-1">
                          {col.label}
                        </div>
                      </th>
                    ))}
                    {visibleColumns.has('actions') && (
                      <th className="px-4 py-3 text-right text-xs font-bold text-gray-500 uppercase tracking-wider border-l border-gray-100">Actions</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {loading ? (
                    <tr>
                      <td colSpan={20} className="px-4 py-12 text-center text-gray-500">
                        <div className="flex justify-center items-center gap-2">
                          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-gray-600"></div>
                          <span className="font-medium">Loading enquiries...</span>
                        </div>
                      </td>
                    </tr>
                  ) : enquiries.length === 0 ? (
                    <tr>
                      <td colSpan={20} className="px-4 py-12 text-center text-gray-500 font-medium">
                        No enquiries found
                      </td>
                    </tr>
                  ) : (
                    enquiries.map((enquiry) => (
                      <tr key={enquiry.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3">
                          <input
                            type="checkbox"
                            checked={selectedEnquiries.has(enquiry.id)}
                            onChange={() => toggleSelect(enquiry.id)}
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 w-4 h-4"
                          />
                        </td>
                        
                        {visibleColumns.has("id") && (
                          <td className="px-4 py-3 border-l border-gray-100">
                            <button 
                              onClick={() => router.push(`/admin/enquiries/${enquiry.id}`)}
                              className="text-blue-500 hover:text-blue-700 text-sm font-medium hover:underline"
                            >
                              #{enquiry.id}
                            </button>
                          </td>
                        )}
                        
                        {visibleColumns.has("status") && (
                          <td className="px-4 py-3 border-l border-gray-100">
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded border ${STATUS_COLORS[enquiry.status] || 'bg-gray-50 text-gray-600 border-gray-200'}`}>
                              {enquiry.status || 'New'}
                            </span>
                          </td>
                        )}
                        
                        {visibleColumns.has("name") && (
                          <td className="px-4 py-3 border-l border-gray-100">
                            <span className="text-sm text-gray-700 font-medium">Contact #{enquiry.contact_id || '-'}</span>
                          </td>
                        )}
                        
                        {visibleColumns.has("phone") && (
                          <td className="px-4 py-3 text-sm text-gray-600 whitespace-nowrap border-l border-gray-100">-</td>
                        )}
                        
                        {visibleColumns.has("email") && (
                          <td className="px-4 py-3 text-sm text-gray-600 border-l border-gray-100">-</td>
                        )}
                        
                        {visibleColumns.has("contact_date") && (
                          <td className="px-4 py-3 text-sm text-gray-600 whitespace-nowrap border-l border-gray-100">
                            {formatDate(enquiry.contact_date || enquiry.created_at)}
                          </td>
                        )}
                        
                        {visibleColumns.has("property") && (
                          <td className="px-4 py-3 text-sm text-gray-700 border-l border-gray-100">
                            {enquiry.building || '-'}
                          </td>
                        )}
                        
                        {visibleColumns.has("listing_type") && (
                          <td className="px-4 py-3 text-sm text-gray-600 border-l border-gray-100">
                            {enquiry.listing_type || enquiry.type || '-'}
                          </td>
                        )}
                        
                        {visibleColumns.has("project") && (
                          <td className="px-4 py-3 text-sm text-gray-600 border-l border-gray-100">
                            {enquiry.project_id ? `Project #${enquiry.project_id}` : '-'}
                          </td>
                        )}
                        
                        {visibleColumns.has("price") && (
                          <td className="px-4 py-3 text-sm text-gray-700 font-medium whitespace-nowrap border-l border-gray-100">
                            {formatPrice(enquiry.price_min, enquiry.price_max)}
                          </td>
                        )}
                        
                        {visibleColumns.has("bedroom") && (
                          <td className="px-4 py-3 text-sm text-gray-600 border-l border-gray-100">
                            {enquiry.bedroom_min || enquiry.bedroom_max 
                              ? `${enquiry.bedroom_min || enquiry.bedroom_max} BR` 
                              : '-'}
                          </td>
                        )}
                        
                        {visibleColumns.has("lead_source") && (
                          <td className="px-4 py-3 text-sm text-gray-600 border-l border-gray-100">
                            {enquiry.lead_source || enquiry.source || '-'}
                          </td>
                        )}
                        
                        {visibleColumns.has("comment") && (
                          <td className="px-4 py-3 text-sm text-gray-600 max-w-xs truncate border-l border-gray-100" title={enquiry.message}>
                            {enquiry.message || '-'}
                          </td>
                        )}
                        
                        {visibleColumns.has('actions') && (
                          <td className="px-4 py-3 text-right border-l border-gray-100">
                            <div className="flex items-center justify-end gap-3">
                              <button
                                onClick={() => router.push(`/admin/enquiries/${enquiry.id}`)}
                                className="text-gray-400 hover:text-green-600 transition-colors"
                                title="View"
                              >
                                <Eye size={16} />
                              </button>
                              <button
                                onClick={() => router.push(`/admin/enquiries/edit/${enquiry.id}`)}
                                className="text-gray-400 hover:text-blue-600 transition-colors"
                                title="Edit"
                              >
                                <Edit3 size={16} />
                              </button>
                              <button
                                onClick={() => setDeleteModalState({ isOpen: true, id: enquiry.id, isBulk: false })}
                                className="text-gray-400 hover:text-red-600 transition-colors"
                                title="Delete"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        )}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile View */}
          <div className="md:hidden space-y-3">
            {enquiries.map((enquiry) => (
              <div key={enquiry.id} className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden p-4">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <div className="font-medium text-gray-900">{enquiry.building || 'No Property'}</div>
                    <div className="text-xs text-blue-500">ID: #{enquiry.id}</div>
                  </div>
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded border ${STATUS_COLORS[enquiry.status] || 'bg-gray-50 text-gray-600 border-gray-200'}`}>
                    {enquiry.status || 'New'}
                  </span>
                </div>
                
                <div className="space-y-2 text-sm text-gray-600 mb-3">
                  <div className="flex items-center gap-2">
                    <DollarSign size={14} className="text-gray-400"/>
                    {formatPrice(enquiry.price_min, enquiry.price_max)}
                  </div>
                  {enquiry.bedroom_min && (
                    <div className="flex items-center gap-2">
                      <Bed size={14} className="text-gray-400"/>
                      {enquiry.bedroom_min} Bedroom
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <Calendar size={14} className="text-gray-400"/>
                    {formatDate(enquiry.created_at)}
                  </div>
                </div>

                <div className="flex gap-2 pt-2 border-t border-gray-100">
                  <button onClick={() => router.push(`/admin/enquiries/${enquiry.id}`)} className="flex-1 py-1.5 text-sm text-blue-600 hover:bg-blue-50 rounded border border-blue-200">
                    View
                  </button>
                  <button onClick={() => router.push(`/admin/enquiries/edit/${enquiry.id}`)} className="flex-1 py-1.5 text-sm text-green-600 hover:bg-green-50 rounded border border-green-200">
                    Edit
                  </button>
                  <button onClick={() => setDeleteModalState({ isOpen: true, id: enquiry.id })} className="flex-1 py-1.5 text-sm text-red-600 hover:bg-red-50 rounded border border-red-200">
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {enquiries.length > 0 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-gray-600 px-1">
              <div className="text-center sm:text-left">
                Showing {(currentPage - 1) * showCount + 1} to {Math.min(currentPage * showCount, total)} of {total} entries
              </div>
              <div className="flex gap-1 flex-wrap justify-center">
                <button
                  onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }
                  
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      className={`px-3 py-1 border rounded ${
                        currentPage === pageNum
                          ? "bg-[#10B981] text-white border-[#10B981]"
                          : "border-gray-300 hover:bg-gray-50"
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
                <button
                  onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}