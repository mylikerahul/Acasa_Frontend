"use client";

import { useState, useEffect, useCallback, useRef, memo, useMemo } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
  Phone,
  Heart,
  User,
  LogOut,
  Menu,
  X,
  Loader2,
  ChevronDown,
  Home,
  Building,
  Newspaper,
  Settings,
  HelpCircle,
  MapPin,
} from "lucide-react";
import toast from "react-hot-toast";

// ═══════════════════════════════════════════════════════════════════════════════
// CONSTANTS & CONFIG (SAME AS BEFORE)
// ═══════════════════════════════════════════════════════════════════════════════

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

const NAV_LINKS = Object.freeze([
  { name: "Buy", href: "/buy", icon: Building },
  { name: "Sell", href: "/sell", icon: Home },
  { name: "Off Plan", href: "/off-plan", icon: Building },
  { name: "Properties in UAE", href: "/uaeproperties", icon: MapPin },
  { name: "Blogs", href: "/blogs", icon: Newspaper },
]);

const PROFILE_MENU_ITEMS = Object.freeze([
  { name: "Dashboard", href: "/dashboard", icon: Home },
  { name: "My Profile", href: "/profile", icon: User },
  { name: "My Properties", href: "/my-properties", icon: Building },
  { name: "Saved Searches", href: "/saved-searches", icon: Heart },
  { name: "Settings", href: "/settings", icon: Settings },
  { name: "Help", href: "/help", icon: HelpCircle },
]);

const USER_TYPE_CONFIG = Object.freeze({
  agent: { label: "Agent", badge: "🏢", color: "bg-blue-50 text-blue-700" },
  developer: { label: "Developer", badge: "🏗️", color: "bg-green-50 text-green-700" },
  user: { label: "User", badge: "👤", color: "bg-gray-50 text-gray-700" },
});

const DEFAULT_LOGO = "/logo.svg";
const CACHE_DURATION = 60000;

// ═══════════════════════════════════════════════════════════════════════════════
// LOGIC: CACHE & UTILS
// ═══════════════════════════════════════════════════════════════════════════════

class CacheManager {
  constructor() { this.cache = new Map(); }
  get(key) {
    const cached = this.cache.get(key);
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) return cached.data;
    this.cache.delete(key); return null;
  }
  set(key, data) { this.cache.set(key, { data, timestamp: Date.now() }); }
}
const apiCache = new CacheManager();

const showSuccess = (msg) => toast.success(msg, { duration: 3000, position: "top-right", style: { background: '#10B981', color: '#fff', fontWeight: '500' } });
const showError = (msg) => toast.error(msg, { duration: 4000, position: "top-right", style: { background: '#EF4444', color: '#fff', fontWeight: '500' } });
const showLoading = (msg) => toast.loading(msg, { position: "top-right" });

const getAvatarUrl = (user) => {
  if (!user) return null;
  const avatar = user.avatarUrl || user.image_icon || user.picture || user.image;
  if (!avatar) return null;
  return (avatar.startsWith("http") || avatar.startsWith("https")) ? avatar : `${API_URL}/uploads/avatars/${avatar}`;
};

const getSettingsImageUrl = (path) => {
  if (!path) return null;
  if (path.startsWith("http") || path.startsWith("https")) return path;
  return path.startsWith("/") ? `${API_URL}${path}` : `${API_URL}/uploads/settings/${path}`;
};

const getUserDisplayInfo = (user) => {
  if (!user) return { name: "User", initials: "U", details: null };
  const displayName = user.name || user.firstName || user.email?.split("@")[0] || "User";
  return { name: displayName, initials: displayName.charAt(0).toUpperCase(), details: USER_TYPE_CONFIG[user.usertype] || null };
};

// ═══════════════════════════════════════════════════════════════════════════════
// LOGIC: HOOKS
// ═══════════════════════════════════════════════════════════════════════════════

function useAPI() {
  const abortControllerRef = useRef(null);
  const request = useCallback(async (endpoint, options = {}) => {
    if (options.cancelPrevious && abortControllerRef.current) abortControllerRef.current.abort();
    if (options.cancelPrevious) abortControllerRef.current = new AbortController();
    try {
      const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        signal: options.cancelPrevious ? abortControllerRef.current.signal : options.signal,
        credentials: "include",
        headers: { "Content-Type": "application/json", ...options.headers },
      });
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      return response.json();
    } catch (error) { if (error.name === "AbortError") throw error; throw error; }
  }, []);
  const cleanup = useCallback(() => { if (abortControllerRef.current) abortControllerRef.current.abort(); }, []);
  return { request, cleanup };
}

function usePublicSettings() {
  const [settings, setSettings] = useState({ logo: null, favicon: null, site_name: "", site_email: "", contact_phone: "" });
  const [loading, setLoading] = useState(true);
  const { request, cleanup } = useAPI();
  
  const fetchSettings = useCallback(async () => {
    const cached = apiCache.get("publicSettings");
    if (cached) { setSettings(cached); setLoading(false); return; }
    try {
      setLoading(true);
      const data = await request("/api/v1/settings/public");
      if (data.success && data.settings) {
        const newSettings = {
          logo: data.settings.general?.logo || null,
          favicon: data.settings.general?.favicon || null,
          site_name: data.settings.general?.site_name || "",
          site_email: data.settings.general?.site_email || "",
          contact_phone: data.settings.contact?.contact_phone || "",
        };
        setSettings(newSettings);
        apiCache.set("publicSettings", newSettings);
      }
    } catch (error) { 
      if (error.name !== "AbortError") {
        // ✅ Silently fail and use defaults
        console.warn("Settings not available, using defaults");
      }
    }
    finally { setLoading(false); }
  }, [request]);
  
  useEffect(() => { fetchSettings(); return cleanup; }, [fetchSettings, cleanup]);
  const logoUrl = useMemo(() => settings.logo ? getSettingsImageUrl(settings.logo) : DEFAULT_LOGO, [settings.logo]);
  const faviconUrl = useMemo(() => settings.favicon ? getSettingsImageUrl(settings.favicon) : null, [settings.favicon]);
  return { ...settings, logoUrl, faviconUrl, loading, refetch: fetchSettings };
}

function useAuth() {
  const [state, setState] = useState({ user: null, isAuthenticated: false, loading: true, logoutLoading: false, googleLoading: false });
  const router = useRouter();
  const { request, cleanup } = useAPI();
  
  const fetchUser = useCallback(async () => {
    try {
      setState(s => ({ ...s, loading: true }));
      const data = await request("/api/v1/users/profile");
      const userData = data.user || data.data || data;
      if (userData.usertype === "admin") { setState(s => ({ ...s, user: null, isAuthenticated: false, loading: false })); return; }
      setState(s => ({ ...s, user: userData, isAuthenticated: true, loading: false }));
    } catch (error) { 
      if (error.name !== "AbortError") {
        // ✅ Silently handle 401 - user not logged in
        setState(s => ({ ...s, user: null, isAuthenticated: false, loading: false }));
      }
    }
  }, [request]);
  
  const logout = useCallback(async () => {
    if (state.logoutLoading) return false;
    setState(s => ({ ...s, logoutLoading: true }));
    const toastId = showLoading("Logging out...");
    try {
      await request("/api/v1/users/logout", { method: "POST" });
      setState(s => ({ ...s, user: null, isAuthenticated: false }));
      if (typeof window !== "undefined") { localStorage.removeItem("cartItems"); localStorage.removeItem("user"); }
      toast.dismiss(toastId);
      showSuccess("Logged out successfully!");
      return true;
    } catch (error) { toast.dismiss(toastId); setState(s => ({ ...s, user: null, isAuthenticated: false })); return false; }
    finally { setState(s => ({ ...s, logoutLoading: false })); }
  }, [state.logoutLoading, request]);
  
  const handleGoogleAuth = useCallback(async (googleToken) => {
    setState(s => ({ ...s, googleLoading: true }));
    try {
      const data = await request("/api/v1/users/google", { method: "POST", body: JSON.stringify({ token: googleToken }) });
      if (data.success) {
        const userData = data.user;
        if (userData.usertype === "admin") { showError("Admins cannot login here"); await logout(); return { success: false }; }
        setState(s => ({ ...s, user: userData, isAuthenticated: true, googleLoading: false }));
        showSuccess("Signed in with Google!");
        router.push("/dashboard");
        return { success: true };
      }
      throw new Error(data.message || "Google auth failed");
    } catch (error) { showError(error?.message || "Google auth failed"); return { success: false }; }
    finally { setState(s => ({ ...s, googleLoading: false })); }
  }, [request, logout, router]);
  
  const setGoogleLoading = useCallback((loading) => { setState(s => ({ ...s, googleLoading: loading })); }, []);
  useEffect(() => { fetchUser(); return cleanup; }, [fetchUser, cleanup]);
  const displayInfo = useMemo(() => getUserDisplayInfo(state.user), [state.user]);
  const avatarUrl = useMemo(() => getAvatarUrl(state.user), [state.user]);
  return { ...state, logout, handleGoogleAuth, setGoogleLoading, displayName: displayInfo.name, initials: displayInfo.initials, userDetails: displayInfo.details, avatarUrl, refetch: fetchUser };
}

function useWishlist() {
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const { request, cleanup } = useAPI();

  const fetchCount = useCallback(async () => {
    try {
      setLoading(true);
      const data = await request("/api/v1/saved-property/count", { cancelPrevious: true });
      if (data.success && data.counts) {
        setCount(data.counts.wishlist || 0);
      }
    } catch (error) {
      if (error.name !== "AbortError") {
        setCount(0);
      }
    } finally {
      setLoading(false);
    }
  }, [request]);

  useEffect(() => {
    fetchCount();
    return cleanup;
  }, [fetchCount, cleanup]);

  useEffect(() => {
    const handleUpdate = () => fetchCount();
    if (typeof window !== "undefined") {
      window.addEventListener("wishlistUpdated", handleUpdate);
      window.addEventListener("cartUpdated", handleUpdate);
      window.addEventListener("storage", handleUpdate);
    }
    return () => {
      if (typeof window !== "undefined") {
        window.removeEventListener("wishlistUpdated", handleUpdate);
        window.removeEventListener("cartUpdated", handleUpdate);
        window.removeEventListener("storage", handleUpdate);
      }
    };
  }, [fetchCount]);

  return { count, loading, refetch: fetchCount };
}

function useScrollDirection() {
  const [scrollDirection, setScrollDirection] = useState("up");
  const prevScrollRef = useRef(0);
  useEffect(() => {
    const handleScroll = () => {
      const currentScroll = window.scrollY;
      setScrollDirection(currentScroll > prevScrollRef.current && currentScroll > 100 ? "down" : "up");
      prevScrollRef.current = currentScroll;
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);
  return scrollDirection;
}

function useGoogleAuth(onSuccess, onError) {
  const [isGoogleLoaded, setIsGoogleLoaded] = useState(false);
  const initializedRef = useRef(false);
  
  const initializeGoogle = useCallback(() => {
    if (typeof window === "undefined" || !window.google?.accounts?.id || !GOOGLE_CLIENT_ID || initializedRef.current) return;
    initializedRef.current = true;
    window.google.accounts.id.initialize({
      client_id: GOOGLE_CLIENT_ID,
      callback: (response) => response.credential ? onSuccess?.(response.credential) : onError?.("No credential received"),
    });
  }, [onSuccess, onError]);
  
  useEffect(() => {
    if (typeof window !== "undefined" && window.google?.accounts?.id) { setIsGoogleLoaded(true); initializeGoogle(); return; }
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = () => { setIsGoogleLoaded(true); initializeGoogle(); };
    script.onerror = () => { onError?.("Failed to load Google SDK"); };
    document.body.appendChild(script);
    return () => { document.querySelector('script[src="https://accounts.google.com/gsi/client"]')?.remove(); };
  }, [initializeGoogle, onError]);
  
  const triggerGoogleSignIn = useCallback(() => {
    if (typeof window === "undefined" || !window.google?.accounts?.id) { onError?.("Google SDK not loaded"); return; }
    window.google.accounts.id.prompt((notification) => {
      if (notification.isNotDisplayed?.() || notification.isSkippedMoment?.()) {
        const buttonDiv = document.getElementById("navbar-google-btn");
        if (buttonDiv) {
          window.google.accounts.id.renderButton(buttonDiv, { theme: "outline", size: "large" });
          setTimeout(() => buttonDiv.querySelector("div[role='button']")?.click(), 100);
        }
      }
    });
  }, [onError]);
  
  return { isGoogleLoaded, triggerGoogleSignIn };
}

// ═══════════════════════════════════════════════════════════════════════════════
// UI COMPONENTS
// ═══════════════════════════════════════════════════════════════════════════════

const DynamicLogo = memo(function DynamicLogo({ logoUrl, siteName, loading }) {
  const [imageState, setImageState] = useState({ loaded: false, error: false });
  if (loading) return <div className="w-24 h-8 bg-gray-100 animate-pulse rounded" />;
  if (imageState.error || !logoUrl) return <span className="text-3xl font-serif font-bold text-black tracking-tight">{siteName || "ACASA"}</span>;
  return (
    <div className="relative h-10 w-auto">
      <img
        src={logoUrl}
        alt={siteName || "Logo"}
        className={`h-full w-auto object-contain ${imageState.loaded ? "opacity-100" : "opacity-0"}`}
        onLoad={() => setImageState(s => ({ ...s, loaded: true }))}
        onError={() => setImageState(s => ({ ...s, error: true }))}
      />
    </div>
  );
});

const UserAvatar = memo(function UserAvatar({ src, alt, initials, size = "sm" }) {
  const sizeClasses = { sm: "w-6 h-6 text-[10px]", md: "w-8 h-8 text-xs", lg: "w-10 h-10 text-sm" };
  const [loaded, setLoaded] = useState(false);
  if (src) {
    return (
      <div className={`relative ${sizeClasses[size]} rounded-full overflow-hidden border border-gray-200`}>
         <img src={src} alt={alt} className={`w-full h-full object-cover transition-opacity ${loaded ? "opacity-100" : "opacity-0"}`} onLoad={() => setLoaded(true)} />
         {!loaded && <div className="absolute inset-0 bg-gray-100" />}
      </div>
    );
  }
  return <div className={`${sizeClasses[size]} rounded-full bg-black flex items-center justify-center text-white font-medium`}>{initials}</div>;
});

const GoogleIcon = memo(() => (
  <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" /><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" /><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" /><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" /></svg>
));

const WhatsAppIcon = memo(() => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
  </svg>
));

const NavLink = memo(function NavLink({ href, name, isActive }) {
  return (
    <Link href={href} className={`text-base font-normal hover:text-gray-600 transition-colors ${isActive ? "text-black font-medium" : "text-black"}`}>
      {name}
    </Link>
  );
});

const WishlistButton = memo(function WishlistButton({ count, loading, onClick }) {
  return (
    <button onClick={onClick} className="relative group ml-4" aria-label="Wishlist">
      <Heart className="w-6 h-6 text-black group-hover:text-gray-600 transition-colors" />
      {loading ? (
        <div className="absolute -top-1.5 -right-2 bg-gray-200 h-5 w-5 rounded-full border-2 border-white animate-pulse" />
      ) : count > 0 ? (
        <span className="absolute -top-1.5 -right-2 bg-[#d4a017] text-white text-[10px] font-bold h-5 w-5 flex items-center justify-center rounded-full border-2 border-white">
          {count > 99 ? '99+' : count}
        </span>
      ) : null}
    </button>
  );
});

const AuthButtons = memo(function AuthButtons({ auth, onGoogleSignIn, isGoogleLoaded, onOpenProfile, contactPhone }) {
  const whatsappNumber = contactPhone?.replace(/[^0-9]/g, "") || "97141234567";

  if (auth.loading) return <div className="h-8 w-32 bg-gray-200 animate-pulse rounded-full" />;

  if (auth.isAuthenticated && auth.user) {
    return (
      <div className="flex items-center gap-4">
        <a href={`tel:${contactPhone}`} className="hidden sm:flex items-center gap-2 px-4 py-1.5 rounded-full border border-gray-300 text-sm font-medium hover:bg-gray-50 transition-colors">
          <Phone size={14} /> Call
        </a>
        <div className="h-4 w-px bg-gray-300 hidden sm:block"></div>
        <button onClick={onOpenProfile} className="flex items-center gap-2 hover:opacity-80 transition-opacity">
          <UserAvatar src={auth.avatarUrl} alt={auth.displayName} initials={auth.initials} size="sm" />
          <span className="text-sm font-medium text-gray-800 hidden md:block">{auth.displayName}</span>
          <ChevronDown size={14} className="text-gray-500" />
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <button
        onClick={onGoogleSignIn}
        disabled={!isGoogleLoaded || auth.googleLoading}
        className="hidden md:flex items-center bg-white border border-gray-300 rounded px-3 py-1.5 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 transition-colors"
      >
        {auth.googleLoading ? <Loader2 size={16} className="animate-spin mr-2" /> : <GoogleIcon />}
        Sign in with Google
      </button>

      <a href={`tel:${contactPhone}`} className="hidden sm:flex items-center gap-2 px-4 py-1.5 rounded-full border border-gray-300 bg-white text-sm font-bold text-gray-800 hover:bg-gray-50 transition-colors">
        <Phone size={14} /> Call
      </a>

      <div className="flex items-center gap-3">
        <span className="text-gray-300 text-lg font-light hidden sm:block">|</span>
        <a 
          href={`https://wa.me/${whatsappNumber}`} 
          target="_blank" 
          rel="noopener noreferrer" 
          className="text-black hover:text-green-600 transition-colors"
          aria-label="Contact on WhatsApp"
        >
           <WhatsAppIcon />
        </a>
        <span className="text-gray-300 text-lg font-light hidden sm:block">|</span>
        <Link href="/login" className="text-sm font-medium text-black hover:underline hidden sm:block">
          Login
        </Link>
        <Link href="/register" className="bg-black text-white text-sm font-medium px-5 py-1.5 rounded-full hover:bg-gray-800 transition-colors">
          Sign up
        </Link>
      </div>
    </div>
  );
});

const TopStrip = memo(function TopStrip({ auth, onGoogleSignIn, isGoogleLoaded, contactPhone, onOpenProfile }) {
  return (
    <div className="bg-[#f8f9fa] border-b border-gray-200">
      <div className="mx-auto flex h-12 max-w-7xl items-center justify-end px-6 md:px-12">
        <AuthButtons
          auth={auth}
          onGoogleSignIn={onGoogleSignIn}
          isGoogleLoaded={isGoogleLoaded}
          onOpenProfile={onOpenProfile}
          contactPhone={contactPhone}
        />
      </div>
    </div>
  );
});

const MobileMenu = memo(function MobileMenu({ isOpen, onClose, links, pathname, wishlistCount, wishlistLoading, auth }) {
  const router = useRouter();
  const handleNavigation = (href) => { onClose(); router.push(href); };
  const handleLogout = async () => { await auth.logout(); onClose(); };
  
  if (!isOpen) return null;
  
  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div 
        className="absolute right-0 top-0 h-full w-[280px] bg-white shadow-2xl"
        style={{ animation: 'slideIn 0.3s ease-out forwards' }}
      >
        <div className="flex items-center justify-between border-b border-gray-100 p-5">
           {auth.isAuthenticated ? <span className="font-bold">{auth.displayName}</span> : <span className="font-serif font-bold text-xl">ACASA</span>}
           <button onClick={onClose}><X size={24} /></button>
        </div>
        <nav className="p-5 space-y-2">
          {links.map(({ name, href, icon: Icon }) => (
            <Link key={href} href={href} onClick={onClose} className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 text-gray-800">
              <Icon size={18} /> {name}
            </Link>
          ))}
          <div className="border-t border-gray-100 my-2 pt-2">
             <button onClick={() => handleNavigation("/wishlist")} className="flex items-center justify-between w-full p-3 text-gray-800">
                <span className="flex items-center gap-3"><Heart size={18}/> Wishlist</span>
                {wishlistLoading ? (
                  <div className="w-5 h-5 bg-gray-200 rounded-full animate-pulse" />
                ) : wishlistCount > 0 ? (
                  <span className="bg-[#d4a017] text-white text-xs px-2 py-0.5 rounded-full">{wishlistCount}</span>
                ) : null}
             </button>
             {auth.isAuthenticated && (
               <button onClick={handleLogout} className="flex items-center gap-3 w-full p-3 text-red-600">
                 <LogOut size={18} /> Logout
               </button>
             )}
          </div>
        </nav>
      </div>
    </div>
  );
});

const ProfileSidebar = memo(function ProfileSidebar({ isOpen, onClose, auth, pathname }) {
  const router = useRouter();
  const handleLogout = async () => { await auth.logout(); onClose(); router.push("/"); };
  
  if (!isOpen) return null;
  
  return (
    <div className="fixed inset-0 z-[9999]" onClick={onClose}>
      <div className="absolute inset-0 bg-black/20" />
      <aside 
        className="absolute right-0 top-0 h-full w-80 bg-white shadow-xl p-6 flex flex-col" 
        onClick={e => e.stopPropagation()}
      >
         <div className="flex justify-between items-center mb-6">
           <h2 className="text-xl font-bold font-serif">My Account</h2>
           <button onClick={onClose}><X size={24} className="text-gray-400 hover:text-black" /></button>
         </div>
         <div className="flex items-center gap-3 mb-8">
            <UserAvatar src={auth.avatarUrl} alt={auth.displayName} initials={auth.initials} size="lg" />
            <div>
              <p className="font-semibold">{auth.displayName}</p>
              <p className="text-sm text-gray-500">{auth.user?.email}</p>
            </div>
         </div>
         <nav className="flex-1 space-y-1">
            {PROFILE_MENU_ITEMS.map((item) => (
               <Link 
                 key={item.href} 
                 href={item.href} 
                 onClick={onClose} 
                 className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${pathname === item.href ? 'bg-black text-white' : 'hover:bg-gray-50 text-gray-700'}`}
               >
                  <item.icon size={18} /> {item.name}
               </Link>
            ))}
         </nav>
         <button 
           onClick={handleLogout} 
           className="flex items-center justify-center gap-2 w-full mt-6 py-3 border border-gray-200 rounded-lg hover:bg-gray-50 text-gray-700 font-medium"
         >
           <LogOut size={18} /> Sign Out
         </button>
      </aside>
    </div>
  );
});

// ═══════════════════════════════════════════════════════════════════════════════
// ✅ MAIN COMPONENT WITH HYDRATION FIX
// ═══════════════════════════════════════════════════════════════════════════════

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const scrollDirection = useScrollDirection();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  
  const publicSettings = usePublicSettings();
  const auth = useAuth();
  const wishlist = useWishlist();
  
  const { isGoogleLoaded, triggerGoogleSignIn } = useGoogleAuth(
    async (credential) => { auth.setGoogleLoading(true); await auth.handleGoogleAuth(credential); },
    (error) => { console.error("Google Auth Error:", error); showError(error); auth.setGoogleLoading(false); }
  );

  // ✅ HYDRATION FIX - Wait for client mount
  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => { 
    setMobileMenuOpen(false); 
    setProfileOpen(false); 
  }, [pathname]);
  
  const handleGoogleSignIn = () => { 
    if (!isGoogleLoaded) return showError("Google SDK Loading..."); 
    auth.setGoogleLoading(true); 
    triggerGoogleSignIn(); 
  };

  // ✅ STATIC PLACEHOLDER DURING SSR
  if (!mounted) {
    return (
      <header className="sticky top-0 z-50">
        <div className="bg-[#f8f9fa] border-b border-gray-200">
          <div className="mx-auto flex h-12 max-w-7xl items-center justify-end px-6 md:px-12">
            <div className="h-8 w-32 bg-gray-200 animate-pulse rounded-full" />
          </div>
        </div>
        <div className="bg-white border-b border-gray-200">
          <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 md:px-12">
            <div className="w-24 h-8 bg-gray-100 animate-pulse rounded" />
            <div className="flex items-center gap-8">
              <div className="hidden lg:flex items-center gap-8">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="w-16 h-4 bg-gray-100 animate-pulse rounded" />
                ))}
              </div>
              <div className="w-6 h-6 bg-gray-100 animate-pulse rounded" />
            </div>
          </div>
        </div>
      </header>
    );
  }

  return (
    <>
      <header className={`sticky top-0 z-50 transition-transform duration-300 ${scrollDirection === "down" ? "-translate-y-full" : "translate-y-0"}`}>
        <TopStrip 
          auth={auth} 
          onGoogleSignIn={handleGoogleSignIn} 
          isGoogleLoaded={isGoogleLoaded} 
          contactPhone={publicSettings.contact_phone} 
          onOpenProfile={() => setProfileOpen(true)} 
        />
        <div className="bg-white border-b border-gray-200">
          <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 md:px-12">
            <Link href="/" className="hover:opacity-80">
              <DynamicLogo 
                logoUrl={publicSettings.logoUrl} 
                siteName={publicSettings.site_name} 
                loading={publicSettings.loading} 
              />
            </Link>
            <div className="flex items-center">
              <nav className="hidden lg:flex items-center gap-8 mr-6">
                {NAV_LINKS.map((link) => (
                  <NavLink key={link.href} {...link} isActive={pathname === link.href} />
                ))}
              </nav>
              <WishlistButton 
                count={wishlist.count} 
                loading={wishlist.loading}
                onClick={() => router.push("/wishlist")} 
              />
              <button 
                onClick={() => setMobileMenuOpen(true)} 
                className="lg:hidden ml-4 p-2"
                aria-label="Open menu"
              >
                <Menu size={24} />
              </button>
            </div>
          </div>
        </div>
        <div id="navbar-google-btn" className="hidden" />
      </header>
      
      {auth.isAuthenticated && (
        <ProfileSidebar 
          isOpen={profileOpen} 
          onClose={() => setProfileOpen(false)} 
          auth={auth} 
          pathname={pathname} 
        />
      )}
      
      <MobileMenu 
        isOpen={mobileMenuOpen} 
        onClose={() => setMobileMenuOpen(false)} 
        links={NAV_LINKS} 
        pathname={pathname} 
        wishlistCount={wishlist.count}
        wishlistLoading={wishlist.loading}
        auth={auth}
      />
      
      {/* ✅ MOVED STYLES TO REGULAR CSS INSTEAD OF styled-jsx */}
      <style dangerouslySetInnerHTML={{
        __html: `
          @keyframes slideIn {
            from { transform: translateX(100%); }
            to { transform: translateX(0); }
          }
        `
      }} />
    </>
  );
}