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
  Briefcase,
  ChevronDown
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
  { id: "id", label: "Id", key: "id" },
  { id: "name", label: "Name", key: "full_name" },
  { id: "initials", label: "Initials", key: "initials" },
  { id: "nationality", label: "Nationality", key: "nationality" },
  { id: "picture", label: "Picture", key: "picture" },
  { id: "birthday", label: "Birthday", key: "birthday" },
  { id: "job_title", label: "Job Title", key: "job_title" },
  { id: "manager", label: "Manager", key: "manager" },
  { id: "phone", label: "Phone", key: "phone" },
  { id: "email", label: "E-mail", key: "email" },
  { id: "fixed_salary", label: "Fixed Salary", key: "fixed_salary" },
  { id: "status", label: "Status", key: "status" },
  { id: "actions", label: "Actions", key: "actions" },
  { id: "change_status", label: "Change-Status", key: "change_status" },
];

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export default function UsersPage() {
  const router = useRouter();

  const [admin, setAdmin] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showCount, setShowCount] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [visibleColumns, setVisibleColumns] = useState(
    new Set(["id", "name", "initials", "nationality", "job_title", "phone", "email", "status", "actions"])
  );
  const [showColumnDropdown, setShowColumnDropdown] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState(new Set());
  const [total, setTotal] = useState(0);
  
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

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await api.get("/api/v1/users/admin/type/user");

      if (data.success) {
        const usersList = data.users || data.data || [];
        setUsers(usersList);
        setTotal(data.count || data.total || usersList.length);
      }
    } catch (err) {
      if (err.response?.status === 401) handleAuthFailure();
      toast.error(err.response?.data?.message || "Failed to load users");
    } finally {
      setLoading(false);
    }
  }, [handleAuthFailure]);

  const searchUsers = useCallback(async () => {
    if (!search.trim()) {
      fetchUsers();
      return;
    }

    try {
      setLoading(true);
      const { data } = await api.get(`/api/v1/users/admin/search`, {
        params: { q: search.trim() }
      });

      if (data.success) {
        const usersList = data.users || data.data || [];
        setUsers(usersList);
        setTotal(usersList.length);
      }
    } catch (err) {
      const filtered = users.filter(u => 
        (u.full_name || u.name || '').toLowerCase().includes(search.toLowerCase()) ||
        (u.email || '').toLowerCase().includes(search.toLowerCase())
      );
      setUsers(filtered);
    } finally {
      setLoading(false);
    }
  }, [search, fetchUsers, users]);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    if (isAuthenticated) {
      const timer = setTimeout(() => {
        if (search.trim()) searchUsers();
        else fetchUsers();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [isAuthenticated, search]);

  const handleDeleteConfirm = async () => {
    setDeleteLoading(true);
    const { id, isBulk } = deleteModalState;

    try {
      if (isBulk) {
        const idsToDelete = Array.from(selectedUsers);
        await Promise.all(
            idsToDelete.map(userId => 
                api.delete(`/api/v1/users/admin/${userId}`)
            )
        );
        
        setUsers(prev => prev.filter(u => !selectedUsers.has(u.id)));
        setTotal(prev => prev - selectedUsers.size);
        setSelectedUsers(new Set());
        toast.success("Users deleted successfully");
      } else {
        await api.delete(`/api/v1/users/admin/${id}`);
        setUsers(prev => prev.filter(u => u.id !== id));
        setTotal(prev => prev - 1);
        toast.success("User deleted successfully");
      }
    } catch (err) {
      toast.error("Failed to delete user(s)");
    } finally {
      setDeleteLoading(false);
      setDeleteModalState({ isOpen: false, id: null, isBulk: false });
    }
  };

  const filteredUsers = useMemo(() => users.filter(u => u && u.id), [users]);
  const paginatedUsers = useMemo(() => {
    const start = (currentPage - 1) * showCount;
    return filteredUsers.slice(start, start + showCount);
  }, [filteredUsers, currentPage, showCount]);

  const totalPages = Math.ceil(filteredUsers.length / showCount);

  const toggleSelectAll = () => {
    if (selectedUsers.size === paginatedUsers.length) {
      setSelectedUsers(new Set());
    } else {
      setSelectedUsers(new Set(paginatedUsers.map(u => u.id)));
    }
  };

  const toggleSelect = (id) => {
    setSelectedUsers(prev => {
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
        title="Delete User"
        message={deleteModalState.isBulk 
            ? `Are you sure you want to delete ${selectedUsers.size} users?` 
            : "Are you sure you want to delete this user? This action cannot be undone."}
        loading={deleteLoading}
      />

      <div className="min-h-screen bg-gray-50 p-6">
        <div className="flex flex-col gap-4">
          
          {/* ================= HEADER CONTROLS ================= */}
          <div className="flex flex-col gap-4">
            
            {/* Top Row: Buttons (Left) & Search (Right) */}
            <div className="flex justify-between items-center relative">
              <div className="flex items-center gap-2">
                {/* New User Button */}
                <button
                  onClick={() => router.push("/admin/users/add")}
                  className="flex items-center gap-2 bg-[#10B981] text-white px-4 py-2 rounded text-sm font-medium hover:bg-[#059669] transition-colors shadow-sm"
                >
                  <Plus size={18} strokeWidth={2.5} />
                  New User
                </button>

                {/* Column Visibility Dropdown */}
                <div className="relative z-50">
                  <button
                    onClick={() => setShowColumnDropdown(!showColumnDropdown)}
                    className="flex items-center gap-1 p-2 bg-white border border-gray-300 rounded hover:bg-gray-50 transition-colors shadow-sm text-gray-700"
                    title="Column Visibility"
                  >
                    <LayoutGrid size={18} />
                    <ChevronDown size={14} />
                  </button>
                  
                  {/* Dropdown Content */}
                  {showColumnDropdown && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setShowColumnDropdown(false)} />
                      <div className="absolute top-full left-0 mt-1 w-[500px] bg-white border border-gray-200 rounded-lg shadow-xl z-[60] p-5">
                        <div className="grid grid-cols-3 gap-y-3 gap-x-4">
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
                            Save
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {/* Bulk Delete Button */}
                {selectedUsers.size > 0 && (
                  <button
                    onClick={() => setDeleteModalState({ isOpen: true, id: null, isBulk: true })}
                    className="flex items-center gap-2 bg-red-50 text-red-600 px-4 py-2 rounded text-sm font-medium border border-red-200 hover:bg-red-100 shadow-sm"
                  >
                    <Trash2 size={16} />
                    Delete ({selectedUsers.size})
                  </button>
                )}
              </div>

              {/* Search Bar */}
              <div className="relative w-72">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="text"
                  placeholder="Search Contact"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-white border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-[#10B981] focus:border-[#10B981] shadow-sm"
                />
              </div>
            </div>

            {/* Second Row: Show Entries */}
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
                        checked={selectedUsers.size === paginatedUsers.length && paginatedUsers.length > 0}
                        onChange={toggleSelectAll}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 w-4 h-4"
                      />
                    </th>
                    {ALL_COLUMNS.map(col => visibleColumns.has(col.id) && col.id !== 'actions' && (
                      <th key={col.id} className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider whitespace-nowrap border-l border-gray-100 first:border-0">
                        <div className="flex items-center gap-1 cursor-pointer hover:text-gray-700">
                          {col.label}
                          <ArrowUpDown size={12} className="text-gray-400" />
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
                      <td colSpan={15} className="px-4 py-12 text-center text-gray-500">
                        <div className="flex justify-center items-center gap-2">
                          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-gray-600"></div>
                          <span className="font-medium">Loading data...</span>
                        </div>
                      </td>
                    </tr>
                  ) : paginatedUsers.length === 0 ? (
                    <tr>
                      <td colSpan={15} className="px-4 py-12 text-center text-gray-500 font-medium">
                        No users found
                      </td>
                    </tr>
                  ) : (
                    paginatedUsers.map((user) => (
                      <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3">
                          <input
                            type="checkbox"
                            checked={selectedUsers.has(user.id)}
                            onChange={() => toggleSelect(user.id)}
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 w-4 h-4"
                          />
                        </td>
                        {visibleColumns.has("id") && (
                          <td className="px-4 py-3 border-l border-gray-100">
                            <button 
                              onClick={() => router.push(`/admin/users/${user.id}`)}
                              className="text-blue-500 hover:text-blue-700 text-sm font-medium hover:underline"
                            >
                              {user.id}
                            </button>
                          </td>
                        )}
                        {visibleColumns.has("name") && (
                          <td className="px-4 py-3 border-l border-gray-100">
                            <span className="text-sm text-gray-700 font-medium">{user.full_name || user.name}</span>
                          </td>
                        )}
                        {visibleColumns.has("initials") && (
                          <td className="px-4 py-3 border-l border-gray-100">
                            <span className="inline-flex items-center justify-center h-8 w-8 rounded-full bg-gray-100 text-gray-600 text-xs font-bold">
                              {(user.full_name || user.name || "?").substring(0, 2).toUpperCase()}
                            </span>
                          </td>
                        )}
                        {visibleColumns.has("nationality") && (
                          <td className="px-4 py-3 text-sm text-gray-600 border-l border-gray-100">{user.nationality || "-"}</td>
                        )}
                        {visibleColumns.has("picture") && (
                          <td className="px-4 py-3 text-sm text-gray-600 border-l border-gray-100">-</td>
                        )}
                        {visibleColumns.has("birthday") && (
                          <td className="px-4 py-3 text-sm text-gray-600 border-l border-gray-100">{user.birthday || "-"}</td>
                        )}
                        {visibleColumns.has("job_title") && (
                          <td className="px-4 py-3 text-sm text-gray-600 border-l border-gray-100">{user.job_title || "-"}</td>
                        )}
                        {visibleColumns.has("manager") && (
                          <td className="px-4 py-3 text-sm text-gray-600 border-l border-gray-100">{user.manager || "-"}</td>
                        )}
                        {visibleColumns.has("phone") && (
                          <td className="px-4 py-3 text-sm text-gray-600 whitespace-nowrap border-l border-gray-100">{user.phone || "-"}</td>
                        )}
                        {visibleColumns.has("email") && (
                          <td className="px-4 py-3 text-sm text-gray-600 border-l border-gray-100">{user.email}</td>
                        )}
                        {visibleColumns.has("fixed_salary") && (
                          <td className="px-4 py-3 text-sm text-gray-600 border-l border-gray-100">{user.fixed_salary || "-"}</td>
                        )}
                        {visibleColumns.has("status") && (
                          <td className="px-4 py-3 border-l border-gray-100">
                            <div className="flex gap-2">
                              <span className="inline-flex px-2 py-0.5 text-[10px] font-bold tracking-wide rounded bg-green-50 text-green-600 border border-green-200">
                                CRM
                              </span>
                              <span className="inline-flex px-2 py-0.5 text-[10px] font-bold tracking-wide rounded bg-blue-50 text-blue-600 border border-blue-200">
                                WEB
                              </span>
                            </div>
                          </td>
                        )}
                        {visibleColumns.has("change_status") && (
                          <td className="px-4 py-3 border-l border-gray-100">
                            <select className="text-xs border border-gray-300 rounded px-2 py-1 bg-white focus:outline-none focus:border-blue-500">
                              <option>Active</option>
                              <option>Inactive</option>
                            </select>
                          </td>
                        )}
                        {visibleColumns.has('actions') && (
                          <td className="px-4 py-3 text-right border-l border-gray-100">
                            <div className="flex items-center justify-end gap-3">
                              <button
                                onClick={() => router.push(`/admin/users/edit/${user.id}`)}
                                className="text-gray-400 hover:text-blue-600 transition-colors"
                                title="Edit"
                              >
                                <Edit3 size={16} />
                              </button>
                              <button
                                onClick={() => setDeleteModalState({ isOpen: true, id: user.id, isBulk: false })}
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
            {paginatedUsers.map((user) => (
              <div key={user.id} className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden p-4">
                 <div className="flex justify-between items-start mb-3">
                    <div>
                        <div className="font-medium text-gray-900">{user.full_name || user.name}</div>
                        <div className="text-xs text-blue-500">ID: {user.id}</div>
                    </div>
                    <div className="flex gap-2">
                        <button onClick={() => router.push(`/admin/users/edit/${user.id}`)} className="text-gray-400 hover:text-blue-500"><Edit3 size={18} /></button>
                        <button onClick={() => setDeleteModalState({ isOpen: true, id: user.id })} className="text-gray-400 hover:text-red-500"><Trash2 size={18} /></button>
                    </div>
                 </div>
                 <div className="space-y-1 text-sm text-gray-600">
                    {user.email && <div className="flex items-center gap-2"><Mail size={14} className="text-gray-400"/> {user.email}</div>}
                    {user.phone && <div className="flex items-center gap-2"><Phone size={14} className="text-gray-400"/> {user.phone}</div>}
                    {user.job_title && <div className="flex items-center gap-2"><Briefcase size={14} className="text-gray-400"/> {user.job_title}</div>}
                 </div>
              </div>
            ))}
          </div>

          {filteredUsers.length > 0 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-gray-600 px-1">
              <div className="text-center sm:text-left">
                Showing {(currentPage - 1) * showCount + 1} to {Math.min(currentPage * showCount, filteredUsers.length)} of {filteredUsers.length} entries
              </div>
              <div className="flex gap-1 flex-wrap justify-center">
                <button
                  onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50"
                >
                  Previous
                </button>
                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                  const pageNum = i + 1;
                  // Simplified pagination
                  if (pageNum > 5 && currentPage > 3 && pageNum !== totalPages) return null; 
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
                  className="px-3 py-1 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50"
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