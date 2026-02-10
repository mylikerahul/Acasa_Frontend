"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { toast, Toaster } from "react-hot-toast";
import axios from "axios";
import {
  RefreshCw,
  LogOut,
  Calendar,
  Clock,
  TrendingUp,
  BarChart3,
  Users,
  Loader2,
  Building2,
  Globe,
  MapPin,
  Activity,
  Shield,
  Mail,
  Circle
} from "lucide-react";

import {
  getAdminToken,
  isAdminTokenValid,
  clearAdminTokens,
  decodeToken,
  getAdminUser,
  setAdminUser,
  setAuthTimestamp,
} from "../../../utils/auth";

// Components
import AdminNavbar from "./header/DashboardNavbar";
import StatsGrid from "./stats/StatsGrid";
import TaskManager from "./task-manager/TaskManager";
import RecentActivity from "./recent-activity/RecentActivity";
import NoticeBoard from "./noticeboard/NoticeBoard";
import InternationalPropertiesChart from "./charts/InternationalPropertiesChart";
import InternationalProjectsChart from "./charts/InternationalProjectsChart";
import IndianPropertiesChart from "./charts/IndianPropertiesChart";
import ProjectGrowthChart from "./charts/ProjectGrowthChart";
import UserAnalyticsChart from "./charts/UserDetail";
import DashboardSection from "./layout/DashboardSection";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export default function DashboardPage() {
  // ============================================
  // STATE MANAGEMENT
  // ============================================
  const [admin, setAdmin] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [dashboardAnalytics, setDashboardAnalytics] = useState(null);
  const [analyticsStats, setAnalyticsStats] = useState(null);
  const [isLoadingAnalytics, setIsLoadingAnalytics] = useState(false);
  const [isLoadingAnalyticsStats, setIsLoadingAnalyticsStats] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);

  // ============================================
  // REFS FOR SECURITY & PERFORMANCE
  // ============================================
  const isFetchingAnalytics = useRef(false);
  const isFetchingAnalyticsStats = useRef(false);
  const authCheckDone = useRef(false);
  const isRedirecting = useRef(false);
  const redirectTimeout = useRef(null);

  // ============================================
  // AXIOS CLIENT
  // ============================================
  const apiClient = useRef(
    axios.create({
      baseURL: API_BASE_URL,
      withCredentials: true,
      timeout: 15000,
    })
  );

  // ============================================
  // TOAST HELPER FUNCTIONS
  // ============================================
  const showSuccess = useCallback((message) => {
    toast.success(message, {
      duration: 3000,
      position: "top-right",
      style: {
        background: "#10B981",
        color: "#fff",
        fontWeight: "500",
      },
      iconTheme: {
        primary: "#fff",
        secondary: "#10B981",
      },
    });
  }, []);

  const showError = useCallback((message) => {
    toast.error(message, {
      duration: 4000,
      position: "top-right",
      style: {
        background: "#EF4444",
        color: "#fff",
        fontWeight: "500",
      },
      iconTheme: {
        primary: "#fff",
        secondary: "#EF4444",
      },
    });
  }, []);

  const showLoadingToast = useCallback((message) => {
    return toast.loading(message, {
      position: "top-right",
    });
  }, []);

  // ============================================
  // LOAD DASHBOARD ANALYTICS
  // ============================================
  const loadDashboardAnalytics = useCallback(async (token) => {
    if (isFetchingAnalytics.current || !token) return;

    isFetchingAnalytics.current = true;
    setIsLoadingAnalytics(true);

    try {
      console.log("[Dashboard] Loading dashboard analytics...");

      const response = await apiClient.current.get(
        "/api/v1/dashboard/analytics",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const data = response?.data?.data || response?.data || null;
      setDashboardAnalytics(data);

      console.log("[Dashboard] Analytics loaded");
    } catch (error) {
      console.error("[Dashboard] Analytics failed:", error.message);
      if (error.response?.status === 401) {
        showError("Session expired");
        clearAdminTokens();
        isRedirecting.current = true;
        redirectTimeout.current = setTimeout(() => {
          window.location.replace("/admin/login");
        }, 500);
      }
    } finally {
      setIsLoadingAnalytics(false);
      isFetchingAnalytics.current = false;
    }
  }, [showError]);

  // ============================================
  // LOAD ANALYTICS STATS
  // ============================================
  const loadAnalyticsStats = useCallback(async (token) => {
    if (isFetchingAnalyticsStats.current || !token) return;

    isFetchingAnalyticsStats.current = true;
    setIsLoadingAnalyticsStats(true);

    try {
      console.log("[Dashboard] Loading stats...");

      const response = await apiClient.current.get(
        "/api/v1/analytics/stats",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.data.success) {
        setAnalyticsStats(response.data.data);
        console.log("[Dashboard] Stats loaded");
      }
    } catch (error) {
      console.error("[Dashboard] Stats failed:", error.message);
    } finally {
      setIsLoadingAnalyticsStats(false);
      isFetchingAnalyticsStats.current = false;
    }
  }, []);

  // ============================================
  // MAIN AUTH CHECK - RUNS ONCE
  // ============================================
  useEffect(() => {
    if (authCheckDone.current || isRedirecting.current) return;
    authCheckDone.current = true;

    const checkAuth = async () => {
      console.log("[Dashboard] Auth check starting...");

      try {
        const token = getAdminToken();

        if (!token) {
          console.log("[Dashboard] No token found");
          setAuthLoading(false);
          isRedirecting.current = true;
          redirectTimeout.current = setTimeout(() => {
            window.location.replace("/admin/login");
          }, 100);
          return;
        }

        if (!isAdminTokenValid()) {
          console.log("[Dashboard] Token expired");
          showError("Session expired. Please login again.");
          clearAdminTokens();
          setAuthLoading(false);
          isRedirecting.current = true;
          redirectTimeout.current = setTimeout(() => {
            window.location.replace("/admin/login");
          }, 500);
          return;
        }

        const decoded = decodeToken(token);
        
        if (!decoded?.id || !decoded?.email) {
          console.log("[Dashboard] Invalid token payload");
          showError("Invalid session. Please login again.");
          clearAdminTokens();
          setAuthLoading(false);
          isRedirecting.current = true;
          redirectTimeout.current = setTimeout(() => {
            window.location.replace("/admin/login");
          }, 500);
          return;
        }

        let cachedUser = getAdminUser();
        if (cachedUser) {
          setAdmin({
            id: cachedUser.id,
            name: cachedUser.name,
            email: cachedUser.email,
            role: "admin",
            userType: cachedUser.usertype,
            avatar: cachedUser.image_icon,
          });
          setIsAuthenticated(true);
          setAuthLoading(false);
        } else {
          setAdmin({
            id: decoded.id,
            name: decoded.name || "Admin",
            email: decoded.email,
            role: "admin",
            userType: decoded.usertype,
          });
          setIsAuthenticated(true);
          setAuthLoading(false);
        }

        try {
          const verifyResponse = await apiClient.current.get(
            "/api/v1/users/admin/verify-token",
            {
              headers: { Authorization: `Bearer ${token}` },
              timeout: 8000,
            }
          );

          if (verifyResponse.data.success && verifyResponse.data.admin) {
            const userData = verifyResponse.data.admin;
            setAdmin({
              id: userData.id,
              name: userData.full_name || userData.name,
              email: userData.email,
              role: "admin",
              userType: userData.usertype,
              avatar: userData.image_icon,
            });
            setAdminUser(userData);
            setAuthTimestamp();
          }
        } catch (verifyError) {
           if (verifyError.response?.status === 401) {
            clearAdminTokens();
            isRedirecting.current = true;
            redirectTimeout.current = setTimeout(() => {
              window.location.replace("/admin/login");
            }, 500);
            return;
           }
        }

        await Promise.all([
          loadDashboardAnalytics(token),
          loadAnalyticsStats(token),
        ]);

      } catch (error) {
        console.error("[Dashboard] Unexpected error:", error);
        showError("Authentication failed. Please login again.");
        clearAdminTokens();
        setAuthLoading(false);
        isRedirecting.current = true;
        redirectTimeout.current = setTimeout(() => {
          window.location.replace("/admin/login");
        }, 500);
      }
    };

    setTimeout(checkAuth, 100);

    return () => {
      if (redirectTimeout.current) clearTimeout(redirectTimeout.current);
    };
  }, [loadDashboardAnalytics, loadAnalyticsStats, showError]);

  const refreshAllAnalytics = useCallback(async () => {
    const token = getAdminToken();
    if (!token) return;

    if (isLoadingAnalytics || isLoadingAnalyticsStats) return;

    const promises = [
      loadDashboardAnalytics(token),
      loadAnalyticsStats(token),
    ];
    await Promise.all(promises);
    showSuccess("Dashboard refreshed");
  }, [isLoadingAnalytics, isLoadingAnalyticsStats, loadDashboardAnalytics, loadAnalyticsStats, showSuccess]);

  const handleLogout = useCallback(async () => {
    if (logoutLoading || isRedirecting.current) return;

    setLogoutLoading(true);
    const logoutToastId = showLoadingToast("Logging out...");

    try {
      const token = getAdminToken();
      if (token) {
        try {
          await apiClient.current.post("/api/v1/users/logout", {}, { headers: { Authorization: `Bearer ${token}` } });
        } catch (err) {}
      }

      clearAdminTokens();
      setAdmin(null);
      setIsAuthenticated(false);
      toast.dismiss(logoutToastId);
      showSuccess("Logged out successfully");

      isRedirecting.current = true;
      redirectTimeout.current = setTimeout(() => {
        window.location.replace("/admin/login");
      }, 500);
    } catch (err) {
      toast.dismiss(logoutToastId);
      showError("Logout failed.");
      setLogoutLoading(false);
    }
  }, [logoutLoading, showLoadingToast, showSuccess, showError]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#f5f5f7] flex items-center justify-center font-apple">
        <Toaster />
        <div className="text-center">
          <div className="w-14 h-14 border-[3px] border-gray-200 border-t-blue-500 rounded-full animate-spin mx-auto mb-5" />
          <p className="text-gray-600 text-[17px] font-medium tracking-tight">Loading Dashboard...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !admin) {
    return (
      <div className="min-h-screen bg-[#f5f5f7] flex items-center justify-center font-apple">
        <Toaster />
        <Loader2 className="w-10 h-10 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <>
      <style jsx global>{`
        .font-apple {
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Helvetica Neue", Arial, sans-serif;
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
          letter-spacing: -0.022em;
        }
        
        body {
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Helvetica Neue", Arial, sans-serif;
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }
        
        * {
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }
      `}</style>
      
      <Toaster position="top-right" />
      <AdminNavbar admin={admin} isAuthenticated={isAuthenticated} onLogout={handleLogout} logoutLoading={logoutLoading} />

      <div className="min-h-screen bg-[#f5f5f7] font-apple">
        <div className="max-w-[1920px] mx-auto px-5 md:px-7 py-5 space-y-7">
          
          {/* 1. QUICK STATS (GRID) */}
          <div className="mt-3">
             <StatsGrid />
          </div>

          {/* 2. OPERATIONAL AREA - Task Manager & Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <DashboardSection title="Task Manager" description="" icon={Activity}>
                <TaskManager />
              </DashboardSection>
            </div>
            <div className="space-y-6">
              <DashboardSection title="Recent Activity" icon={Activity}>
                <RecentActivity />
              </DashboardSection>
              <DashboardSection title="Notice Board" icon={Activity}>
                <NoticeBoard />
              </DashboardSection>
            </div>
          </div>


          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <DashboardSection title="International Distribution" icon={Globe}>
              <InternationalPropertiesChart />
            </DashboardSection>
            <DashboardSection title="Indian Distribution" icon={MapPin}>
              <IndianPropertiesChart />
            </DashboardSection>
          </div>

          {/* FOOTER */}
          <p className="text-center text-[13px] text-gray-500 mt-10 pb-5 tracking-tight">
            Admin Dashboard · Manage your platform efficiently
          </p>
        </div>
      </div>
    </>
  );
}

// ============================================
// SUB COMPONENTS
// ============================================

function AnalyticsOverviewWidget({ stats }) {
  if (!stats?.overview) return null;
  const { overview } = stats;

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
      <WidgetCard title="Total Events" value={overview.total_events} color="blue" icon={Activity} />
      <WidgetCard title="Unique Users" value={overview.unique_users} color="green" icon={Users} />
      <WidgetCard title="Sessions" value={overview.total_sessions} color="purple" icon={Activity} />
      <WidgetCard title="Today" value={overview.today_events} color="orange" icon={TrendingUp} />
    </div>
  );
}

function WidgetCard({ title, value, color, icon: Icon }) {
  const colors = {
    blue: "bg-blue-50/80 border-blue-200/60 text-blue-700",
    green: "bg-green-50/80 border-green-200/60 text-green-700",
    purple: "bg-purple-50/80 border-purple-200/60 text-purple-700",
    orange: "bg-orange-50/80 border-orange-200/60 text-orange-700",
  };
  
  const iconBgClass = `bg-${color}-500`; 

  return (
    <div className={`rounded-2xl p-5 border-[1.5px] shadow-sm backdrop-blur-sm ${colors[color]} transition-all duration-200 hover:shadow-md`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider opacity-75 mb-1">{title}</p>
          <p className="text-[32px] font-semibold text-gray-900 mt-1 tracking-tight leading-none">{(value || 0).toLocaleString()}</p>
        </div>
        <div className={`w-[52px] h-[52px] ${iconBgClass} rounded-2xl flex items-center justify-center shadow-md`}>
          <Icon className="w-[26px] h-[26px] text-white" strokeWidth={2.5} />
        </div>
      </div>
    </div>
  );
}