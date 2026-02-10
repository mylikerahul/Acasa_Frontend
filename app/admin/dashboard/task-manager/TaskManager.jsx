"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import axios from "axios";
import {
  MoreVertical,
  ArrowRight,
  X,
  Loader2,
  Trash2,
  Edit2,
} from "lucide-react";
import toast from "react-hot-toast";
import { getAdminToken } from "../../../../utils/auth";
import DeleteModal from "../../../components/modals/DeleteModal";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

// ==================== AXIOS INSTANCE ====================
const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

api.interceptors.request.use(
  (config) => {
    const token = getAdminToken();
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// ==================== HELPER FUNCTIONS ====================
const formatDateDisplay = (dateStr) => {
  if (!dateStr) return "Not set";
  const date = new Date(dateStr);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  date.setHours(0, 0, 0, 0);
  
  const diffTime = date - today;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Tomorrow";
  if (diffDays === -1) return "Yesterday";
  
  return date.toLocaleDateString("en-GB").replace(/\//g, "-");
};

const generateSlug = (title) => {
  return title.toLowerCase().replace(/ /g, "-").replace(/[^\w-]+/g, "");
};

// ==================== USER AVATAR COMPONENT ====================
const UserAvatar = ({ name, image }) => {
  const initial = name?.charAt(0).toUpperCase() || "?";
  
  return image ? (
    <img
      src={image}
      alt={name}
      className="w-6 h-6 rounded-full object-cover border border-gray-200"
      loading="lazy"
    />
  ) : (
    <div className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-100 to-indigo-100 text-indigo-600 flex items-center justify-center text-[10px] font-bold border border-white shadow-sm">
      {initial}
    </div>
  );
};

// ==================== TASK ITEM COMPONENT ====================
const TaskItem = ({ task, userMap, onEdit, onDelete }) => {
  const assignedUser = userMap[task.assign];
  
  return (
    <li className="group hover:bg-gray-50 transition-colors p-4">
      <div className="flex items-start gap-3">
        <input
          type="checkbox"
          className="mt-1 w-4 h-4 rounded border-gray-300 text-blue-600 cursor-pointer"
        />

        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-start gap-4">
            {/* Task Info */}
            <div className="flex-1 min-w-0">
              <h3 className="text-sm text-gray-900 truncate">
                {task.title || "Untitled Task"}
              </h3>
              {task.Commission && (
                <p className="text-xs text-gray-500 mt-1">Comm: {task.Commission}</p>
              )}
              <p className="text-xs text-orange-500 mt-1">
                Due {formatDateDisplay(task.date)}
              </p>
            </div>

            {/* User & Actions */}
            <div className="flex items-start gap-3 shrink-0">
              {task.assign && assignedUser && (
                <div className="hidden sm:flex items-center gap-2">
                  <UserAvatar name={task.assign} image={assignedUser.image} />
                  <span className="text-xs text-gray-600">{task.assign}</span>
                </div>
              )}

              {/* Menu */}
              <div className="relative group/menu">
                <button className="text-gray-400 hover:text-gray-600 p-1">
                  <MoreVertical className="w-4 h-4" />
                </button>
                <div className="absolute right-0 top-7 w-32 bg-white border border-gray-200 rounded shadow-lg z-10 hidden group-hover/menu:block">
                  <button
                    onClick={() => onEdit(task)}
                    className="w-full text-left px-4 py-2 text-xs text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                  >
                    <Edit2 className="w-3 h-3" /> Edit
                  </button>
                  <button
                    onClick={() => onDelete(task)}
                    className="w-full text-left px-4 py-2 text-xs text-red-600 hover:bg-red-50 flex items-center gap-2"
                  >
                    <Trash2 className="w-3 h-3" /> Delete
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </li>
  );
};

// ==================== EDIT MODAL COMPONENT ====================
const EditModal = ({ task, users, onClose, onSave, loading }) => {
  const [formData, setFormData] = useState({
    title: task.title || "",
    assign: task.assign || "",
    date: task.date ? task.date.split("T")[0] : "",
    Commission: task.Commission || "",
  });

  const handleSubmit = () => {
    if (!formData.title.trim()) {
      toast.error("Title is required");
      return;
    }
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/20 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative bg-white rounded-lg shadow-xl w-full max-w-lg animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-800">Edit Task</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm text-gray-600 mb-1.5 font-medium">Title *</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-4 py-2.5 text-sm text-gray-700 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter task title"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-600 mb-1.5 font-medium">Commission</label>
            <input
              type="text"
              value={formData.Commission}
              onChange={(e) => setFormData({ ...formData, Commission: e.target.value })}
              className="w-full px-4 py-2.5 text-sm text-gray-700 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter commission value"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-600 mb-1.5 font-medium">Assign To</label>
            <select
              value={formData.assign}
              onChange={(e) => setFormData({ ...formData, assign: e.target.value })}
              className="w-full px-4 py-2.5 text-sm text-gray-700 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
            >
              <option value="">Select User</option>
              {users.map((user) => (
                <option key={user.id} value={user.name}>
                  {user.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm text-gray-600 mb-1.5 font-medium">Due Date</label>
            <input
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              className="w-full px-4 py-2.5 text-sm text-gray-700 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-3 bg-gray-50 rounded-b-lg">
          <button
            onClick={onClose}
            className="px-5 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="px-5 py-2.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md flex items-center gap-2 transition-colors disabled:opacity-50 min-w-[80px] justify-center"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
};

// ==================== MAIN COMPONENT ====================
export default function TaskBoard() {
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  // Quick Add States
  const [quickTitle, setQuickTitle] = useState("");
  const [quickDate, setQuickDate] = useState("");
  const [quickAssign, setQuickAssign] = useState("");

  // Modal States
  const [editingTask, setEditingTask] = useState(null);
  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    task: null,
  });

  // ==================== FETCH DATA ====================
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [tasksRes, usersRes] = await Promise.all([
        api.get("/api/v1/tasks"),
        api.get("/api/v1/users/admin/all"),
      ]);

      if (tasksRes.data.success) {
        setTasks(tasksRes.data.data || []);
      }

      const userData = usersRes.data;
      const userList = userData.users || userData.data || [];
      
      const normalizedUsers = Array.isArray(userList)
        ? userList.map((u) => ({
            id: u.id || u._id,
            name: u.name || u.full_name || "Unknown",
            image: u.image || u.avatar || u.profile_image || null,
          }))
        : [];
      
      setUsers(normalizedUsers);
    } catch (err) {
      console.error("Fetch error:", err);
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // ==================== USER MAP ====================
  const userMap = useMemo(() => {
    return users.reduce((acc, user) => {
      acc[user.name] = user;
      return acc;
    }, {});
  }, [users]);

  // ==================== ACTIONS ====================
  const handleQuickAdd = async () => {
    if (!quickTitle.trim()) {
      toast.error("Task title is required");
      return;
    }

    setActionLoading(true);
    try {
      const payload = {
        title: quickTitle,
        date: quickDate || new Date().toISOString().split("T")[0],
        assign: quickAssign || null,
        heading: quickTitle,
        slug: generateSlug(quickTitle),
      };

      const res = await api.post("/api/v1/tasks", payload);

      if (res.data.success) {
        setTasks((prev) => [res.data.data, ...prev]);
        toast.success("Task added successfully");
        setQuickTitle("");
        setQuickDate("");
        setQuickAssign("");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add task");
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdate = async (formData) => {
    if (!editingTask) return;

    setActionLoading(true);
    try {
      const payload = {
        ...formData,
        slug: generateSlug(formData.title),
      };

      const res = await api.put(`/api/v1/tasks/${editingTask.id}`, payload);

      if (res.data.success) {
        setTasks((prev) =>
          prev.map((t) => (t.id === editingTask.id ? res.data.data : t))
        );
        toast.success("Task updated successfully");
        setEditingTask(null);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update task");
    } finally {
      setActionLoading(false);
    }
  };

  const openDeleteModal = (task) => {
    setDeleteModal({
      isOpen: true,
      task: task,
    });
  };

  const closeDeleteModal = () => {
    setDeleteModal({
      isOpen: false,
      task: null,
    });
  };

  const handleDeleteConfirm = async () => {
    if (!deleteModal.task) return;

    setActionLoading(true);
    try {
      const res = await api.delete(`/api/v1/tasks/${deleteModal.task.id}`);
      
      if (res.data.success) {
        setTasks((prev) => prev.filter((t) => t.id !== deleteModal.task.id));
        toast.success("Task deleted successfully");
        closeDeleteModal();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete task");
    } finally {
      setActionLoading(false);
    }
  };

  // ==================== RENDER ====================
  return (
    <div className="bg-gray-50 min-h-screen p-6">
      <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-sm border border-gray-200">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
          <h1 className="text-lg font-semibold text-gray-800">Task Manager</h1>
          <span className="text-xs text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
            Total: {tasks.length}
          </span>
        </div>

        {/* Task List */}
        <div className="min-h-[300px] max-h-[600px] overflow-y-auto">
          {loading ? (
            <div className="flex justify-center items-center h-40">
              <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
            </div>
          ) : tasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 text-gray-400">
              <p className="text-sm">No tasks found</p>
            </div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {tasks.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  userMap={userMap}
                  onEdit={setEditingTask}
                  onDelete={openDeleteModal}
                />
              ))}
            </ul>
          )}
        </div>

        {/* Quick Add Footer */}
        <div className="p-4 border-t border-gray-200 bg-gray-50">
          <div className="flex flex-col sm:flex-row items-center gap-2 bg-white p-2 rounded-lg border border-gray-200 shadow-sm">
            <input
              type="text"
              placeholder="Write a task name..."
              value={quickTitle}
              onChange={(e) => setQuickTitle(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleQuickAdd()}
              className="flex-1 px-3 py-2 text-sm text-gray-700 outline-none bg-transparent placeholder:text-gray-400"
            />

            <div className="flex items-center gap-2">
              <input
                type="date"
                value={quickDate}
                onChange={(e) => setQuickDate(e.target.value)}
                className="w-32 px-3 py-1.5 text-xs text-gray-600 border border-gray-200 rounded-md focus:outline-none focus:border-blue-500 transition-colors"
              />

              <select
                value={quickAssign}
                onChange={(e) => setQuickAssign(e.target.value)}
                className="w-32 px-3 py-1.5 text-xs text-gray-600 border border-gray-200 rounded-md focus:outline-none focus:border-blue-500 bg-white transition-colors"
              >
                <option value="">Assign to</option>
                {users.map((user) => (
                  <option key={user.id} value={user.name}>
                    {user.name}
                  </option>
                ))}
              </select>

              <button
                onClick={handleQuickAdd}
                disabled={actionLoading}
                className="p-2 bg-blue-600 hover:bg-blue-700 rounded-md text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {actionLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <ArrowRight className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      {editingTask && (
        <EditModal
          task={editingTask}
          users={users}
          onClose={() => setEditingTask(null)}
          onSave={handleUpdate}
          loading={actionLoading}
        />
      )}

      {/* Delete Confirmation Modal */}
      <DeleteModal
        isOpen={deleteModal.isOpen}
        onClose={closeDeleteModal}
        onConfirm={handleDeleteConfirm}
        loading={actionLoading}
        title="Delete Task"
        message="Are you sure you want to delete this task?"
        itemName={deleteModal.task?.title}
        warningText="This action cannot be undone."
      />
    </div>
  );
}