"use client";

import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { Loader2, Activity, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";
import { getAdminToken } from "../../../../utils/auth"; 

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

export default function RecentActivityBoard() {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  // ==================== FETCH ACTIVITIES ====================
  const fetchActivities = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get("/api/v1/recent-activity");
      
      if (res.data.success) {
        setActivities(res.data.data || []);
      }
    } catch (err) {
      console.error("Fetch error:", err);
      // Agar API fail ho to chupchap raho ya toast dikha do
      // toast.error("Could not load activities");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchActivities();
  }, [fetchActivities]);

  // ==================== DATE FORMATTER (Image style: 23-2-2022 • 14:22) ====================
  const formatDateTime = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    
    const day = date.getDate();
    const month = date.getMonth() + 1;
    const year = date.getFullYear();
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');

    return `${day}-${month}-${year} • ${hours}:${minutes}`;
  };

  // ==================== RENDER ====================
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden font-sans">
      
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-white">
        <h2 className="text-lg font-bold text-gray-800">Recent Activity</h2>
        
        {/* Refresh Button (Optional - Chota sa rakha hai bas update dekhne ke liye) */}
        <button 
          onClick={fetchActivities} 
          disabled={loading}
          className="text-gray-400 hover:text-gray-600 transition-colors"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Activity List */}
      <div className="p-6">
        {loading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="w-6 h-6 text-gray-400 animate-spin" />
          </div>
        ) : activities.length === 0 ? (
          <div className="text-center py-8 text-gray-400 text-sm">
            No recent activity found.
          </div>
        ) : (
          <div className="relative">
            {/* List */}
            <ul className="space-y-6">
              {activities.map((activity, index) => (
                <li key={activity.id || index} className="relative flex gap-4">
                  
                  {/* Timeline Logic */}
                  {/* Vertical Line (Last item me line nahi dikhegi) */}
                  {index !== activities.length - 1 && (
                    <div className="absolute left-[9px] top-7 bottom-[-24px] w-[2px] bg-gray-100"></div>
                  )}

                  {/* Circle (Timeline Dot) */}
                  <div className="flex-shrink-0 mt-3">
                    <div className="w-5 h-5 rounded-full border-2 border-gray-200 bg-white shadow-sm z-10 relative"></div>
                  </div>

                  {/* Content Card (Box jesa UI) */}
                  <div className="flex-1 border border-gray-100 rounded-lg p-3 bg-white hover:bg-gray-50 transition-colors shadow-sm">
                    <p className="text-sm text-gray-700">
                      <span className="font-semibold text-blue-500 cursor-pointer hover:underline">
                        {activity.user_name || "Unknown User"}
                      </span>
                      <span className="text-gray-600 mx-1">
                         {/* Action aur Title ko combine kar diya hai natural sentence ke liye */}
                         {activity.action ? `performed ${activity.action} on` : "updated"} 
                      </span>
                      <span className="font-medium text-gray-800">
                        {activity.activity_title || activity.module || "Item"}
                      </span>
                    </p>
                    
                    <p className="text-xs text-gray-400 mt-1.5 flex items-center gap-1 font-medium">
                      {formatDateTime(activity.created_at)}
                    </p>
                  </div>

                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}