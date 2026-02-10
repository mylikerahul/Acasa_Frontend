"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { Roboto } from "next/font/google";
import {
  Home,
  Building2,
  Newspaper,
  MapPin,
  Phone,
  MessageSquare,
  Users,
  UserCircle,
  Mail,
  FileCheck,
  FileText,
  TrendingUp,
  Heart,
  Briefcase,
  Inbox,
  Activity,
  Loader2,
} from "lucide-react";
import { getAdminToken } from "../../../../utils/auth";

const roboto = Roboto({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
  variable: "--font-roboto",
});

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

const STATS_CONFIG = [
  {
    id: "properties",
    label: "Properties",
    icon: Home,
    gradient: "from-violet-500 to-purple-600",
    iconBg: "bg-violet-50",
    iconColor: "text-violet-600",
    link: "/admin/properties",
    endpoint: "/api/v1/properties",
    dummyCount: 1923,
  },
  {
    id: "projects",
    label: "Projects",
    icon: Building2,
    gradient: "from-rose-500 to-pink-600",
    iconBg: "bg-rose-50",
    iconColor: "text-rose-600",
    link: "/admin/projects",
    endpoint: "/api/v1/projects",
    dummyCount: 707,
  },
  {
    id: "blogs",
    label: "Blogs",
    icon: Newspaper,
    gradient: "from-sky-500 to-blue-600",
    iconBg: "bg-sky-50",
    iconColor: "text-sky-600",
    link: "/admin/blogs",
    endpoint: "/api/v1/blogs/all",
    dummyCount: 384,
  },
  {
    id: "locations",
    label: "Locations",
    icon: MapPin,
    gradient: "from-blue-500 to-indigo-600",
    iconBg: "bg-blue-50",
    iconColor: "text-blue-600",
    link: "/admin/locations",
    endpoint: "/api/v1/locations",
    dummyCount: 97,
  },
  {
    id: "contacts",
    label: "Contacts",
    icon: Phone,
    gradient: "from-cyan-500 to-teal-600",
    iconBg: "bg-cyan-50",
    iconColor: "text-cyan-600",
    link: "/admin/contacts",
    endpoint: "/api/v1/contacts",
    dummyCount: 39415,
  },
  {
    id: "inquiries",
    label: "Inquiries",
    icon: MessageSquare,
    gradient: "from-amber-500 to-orange-600",
    iconBg: "bg-amber-50",
    iconColor: "text-amber-600",
    link: "/admin/inquiries",
    endpoint: "/api/v1/inquiries",
    dummyCount: 69421,
  },
  {
    id: "users",
    label: "Users",
    icon: Users,
    gradient: "from-indigo-500 to-purple-600",
    iconBg: "bg-indigo-50",
    iconColor: "text-indigo-600",
    link: "/admin/users",
    endpoint: "/api/v1/users",
    dummyCount: 268,
  },
  {
    id: "agents",
    label: "Agents",
    icon: UserCircle,
    gradient: "from-purple-500 to-fuchsia-600",
    iconBg: "bg-purple-50",
    iconColor: "text-purple-600",
    link: "/admin/agents",
    endpoint: "/api/v1/agents",
    dummyCount: 1,
  },
  {
    id: "subscribers",
    label: "Subscribers",
    icon: Mail,
    gradient: "from-green-500 to-emerald-600",
    iconBg: "bg-green-50",
    iconColor: "text-green-600",
    link: "/admin/subscribers",
    endpoint: "/api/v1/subscribers",
    dummyCount: 322,
  },
  {
    id: "leads",
    label: "Leads",
    icon: FileCheck,
    gradient: "from-gray-500 to-slate-600",
    iconBg: "bg-gray-100",
    iconColor: "text-gray-700",
    link: "/admin/leads",
    endpoint: "/api/v1/leads",
    dummyCount: 8,
  },
  {
    id: "pages",
    label: "Pages",
    icon: FileText,
    gradient: "from-slate-500 to-gray-600",
    iconBg: "bg-slate-50",
    iconColor: "text-slate-600",
    link: "/admin/pages",
    endpoint: "/api/v1/pages",
    dummyCount: 25,
  },
  {
    id: "deals",
    label: "Deals",
    icon: TrendingUp,
    gradient: "from-fuchsia-500 to-pink-600",
    iconBg: "bg-fuchsia-50",
    iconColor: "text-fuchsia-600",
    link: "/admin/deals",
    endpoint: "/api/v1/deals",
    dummyCount: 2,
  },
  {
    id: "lifestyle",
    label: "Lifestyle",
    icon: Heart,
    gradient: "from-pink-500 to-rose-600",
    iconBg: "bg-pink-50",
    iconColor: "text-pink-600",
    link: "/admin/lifestyle",
    endpoint: "/api/v1/lifestyle",
    dummyCount: 18,
  },
  {
    id: "jobs",
    label: "Jobs",
    icon: Briefcase,
    gradient: "from-teal-500 to-cyan-600",
    iconBg: "bg-teal-50",
    iconColor: "text-teal-600",
    link: "/admin/jobs",
    endpoint: "/api/v1/jobs",
    dummyCount: 6,
  },
  {
    id: "communities",
    label: "Communities",
    icon: MapPin,
    gradient: "from-orange-500 to-red-600",
    iconBg: "bg-orange-50",
    iconColor: "text-orange-600",
    link: "/admin/communities",
    endpoint: "/api/v1/communities/all",
    dummyCount: 45,
  },
  {
    id: "agencies",
    label: "Agencies",
    icon: Building2,
    gradient: "from-emerald-500 to-green-600",
    iconBg: "bg-emerald-50",
    iconColor: "text-emerald-600",
    link: "/admin/agencies",
    endpoint: "/api/v1/agency/all",
    dummyCount: 12,
  },
  {
    id: "tasks",
    label: "Tasks",
    icon: FileCheck,
    gradient: "from-indigo-500 to-blue-600",
    iconBg: "bg-indigo-50",
    iconColor: "text-indigo-600",
    link: "/admin/tasks",
    endpoint: "/api/v1/tasks",
    dummyCount: 36,
  },
  {
    id: "notices",
    label: "Notices",
    icon: Inbox,
    gradient: "from-yellow-500 to-amber-600",
    iconBg: "bg-yellow-50",
    iconColor: "text-yellow-700",
    link: "/admin/notices",
    endpoint: "/api/v1/notices",
    dummyCount: 4,
  },
  {
    id: "analytics",
    label: "Analytics",
    icon: TrendingUp,
    gradient: "from-blue-500 to-cyan-600",
    iconBg: "bg-blue-50",
    iconColor: "text-blue-600",
    link: "/admin/dashboard?tab=analytics",
    endpoint: "/api/v1/analytics/stats",
    countKey: "data.overview.total_events",
    dummyCount: 15420,
  },
  {
    id: "activity",
    label: "Activity",
    icon: Activity,
    gradient: "from-purple-500 to-violet-600",
    iconBg: "bg-purple-50",
    iconColor: "text-purple-600",
    link: "/admin/dashboard?tab=activity",
    endpoint: "/api/v1/activity/stats",
    countKey: "data.overview.total",
    dummyCount: 8750,
  },
];

const extractCount = (data, countKey) => {
  if (!data) return null;
  if (data.success === false) return null;
  if (countKey) {
    try {
      const keys = countKey.split(".");
      let value = data;
      for (const key of keys) {
        value = value?.[key];
        if (value === undefined) break;
      }
      if (typeof value === "number") return value;
    } catch (err) {}
  }
  if (typeof data.total === "number") return data.total;
  if (typeof data.count === "number") return data.count;
  if (typeof data.totalCount === "number") return data.totalCount;
  if (data.data) {
    if (typeof data.data.total === "number") return data.data.total;
    if (typeof data.data.count === "number") return data.data.count;
    if (Array.isArray(data.data)) return data.data.length;
    if (data.data.overview) {
      if (typeof data.data.overview.total === "number")
        return data.data.overview.total;
      if (typeof data.data.overview.total_events === "number")
        return data.data.overview.total_events;
    }
  }
  if (Array.isArray(data)) return data.length;
  return null;
};

const StatCard = ({ item, statData, onClick }) => {
  const Icon = item.icon;
  const count = statData?.count ?? item.dummyCount;
  const loading = statData?.loading ?? false;

  return (
    <div onClick={onClick} className={`relative group cursor-pointer ${roboto.className}`}>
      <div className="absolute -inset-[1px] bg-gradient-to-br from-gray-200 via-gray-100 to-gray-200 rounded-[18px] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

      <div className="relative bg-white/80 backdrop-blur-xl rounded-2xl border border-gray-200/60 shadow-sm px-5 py-5 min-h-[130px] flex flex-col justify-between hover:shadow-xl hover:border-gray-300/80 hover:-translate-y-1 transition-all duration-300">
        <div className="flex items-start justify-between mb-4">
          <div className="relative">
            <div className={`absolute inset-0 bg-gradient-to-br ${item.gradient} rounded-2xl blur-sm opacity-20 group-hover:opacity-30 transition-opacity`} />
            <div className={`relative w-12 h-12 rounded-2xl flex items-center justify-center ${item.iconBg} shadow-sm group-hover:scale-110 group-hover:shadow-md transition-all duration-300`}>
              <Icon className={`w-6 h-6 ${item.iconColor}`} strokeWidth={2.5} />
            </div>
          </div>

          {loading && (
            <div className="flex items-center gap-1.5">
              <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />
              <span className="text-[10px] text-blue-600 font-medium uppercase tracking-wider">
                Live
              </span>
            </div>
          )}

          {!loading && statData?.isReal && (
            <div className="flex items-center gap-1 px-2 py-1 bg-green-50 rounded-lg border border-green-200/50">
              <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              <span className="text-[10px] text-green-700 font-medium uppercase tracking-wider">
                Live
              </span>
            </div>
          )}
        </div>

        <div className="space-y-2">
          <p className="text-[13px] text-gray-600 font-medium tracking-tight uppercase">
            {item.label}
          </p>

          {loading ? (
            <div className="space-y-2">
              <div className="h-8 w-24 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 rounded-lg animate-pulse" />
              <div className="h-2 w-16 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 rounded animate-pulse" />
            </div>
          ) : (
            <p className="text-[32px] font-normal text-gray-900 tracking-tight leading-none group-hover:text-gray-700 transition-colors">
              {count.toLocaleString()}
            </p>
          )}
        </div>

        <div className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${item.gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-300 pointer-events-none`} />
      </div>
    </div>
  );
};

export default function StatsGrid() {
  const router = useRouter();

  const [stats, setStats] = useState(() => {
    const initial = {};
    STATS_CONFIG.forEach((item) => {
      initial[item.id] = {
        count: item.dummyCount,
        loading: true,
        isReal: false,
      };
    });
    return initial;
  });

  const [lastUpdate, setLastUpdate] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchStat = useCallback(async (item) => {
    try {
      const token = getAdminToken();

      if (!token) {
        setStats((prev) => ({
          ...prev,
          [item.id]: { count: item.dummyCount, loading: false, isReal: false },
        }));
        return;
      }

      const response = await axios.get(`${API_BASE_URL}${item.endpoint}`, {
        withCredentials: true,
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        timeout: 10000,
      });

      const count = extractCount(response.data, item.countKey);

      if (count !== null) {
        setStats((prev) => ({
          ...prev,
          [item.id]: { count, loading: false, isReal: true },
        }));
      } else {
        setStats((prev) => ({
          ...prev,
          [item.id]: { count: item.dummyCount, loading: false, isReal: false },
        }));
      }
    } catch (error) {
      setStats((prev) => ({
        ...prev,
        [item.id]: { count: item.dummyCount, loading: false, isReal: false },
      }));
    }
  }, []);

  const fetchAllStats = useCallback(async () => {
    setIsRefreshing(true);
    setStats((prev) => {
      const updated = { ...prev };
      STATS_CONFIG.forEach((item) => {
        updated[item.id] = { ...updated[item.id], loading: true };
      });
      return updated;
    });

    const batchSize = 5;
    for (let i = 0; i < STATS_CONFIG.length; i += batchSize) {
      const batch = STATS_CONFIG.slice(i, i + batchSize);
      await Promise.allSettled(batch.map((item) => fetchStat(item)));
    }

    setLastUpdate(new Date());
    setIsRefreshing(false);
  }, [fetchStat]);

  useEffect(() => {
    fetchAllStats();
  }, [fetchAllStats]);

  useEffect(() => {
    const interval = setInterval(fetchAllStats, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [fetchAllStats]);

  const handleCardClick = useCallback(
    (link) => {
      router.push(link);
    },
    [router]
  );

  return (
    <div className={`space-y-6 ${roboto.className}`}>
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700&display=swap');

        * {
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }
      `}</style>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-7 gap-5">
        {STATS_CONFIG.slice(0, 14).map((item) => (
          <StatCard
            key={item.id}
            item={item}
            statData={stats[item.id]}
            onClick={() => handleCardClick(item.link)}
          />
        ))}
      </div>

      {lastUpdate && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <div className="flex items-center gap-2 px-4 py-2 bg-white/60 backdrop-blur-xl rounded-xl border border-gray-200/60 shadow-sm">
            <span className="text-[13px] text-gray-600 font-medium">
              Last updated: {lastUpdate.toLocaleTimeString()}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}