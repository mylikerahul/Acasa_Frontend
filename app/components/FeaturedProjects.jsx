"use client";

import { useEffect, useState, useCallback, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import axios from "axios";
import toast from "react-hot-toast";
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  MapPin,
  Loader2,
  Building2,
  Calendar,
  Sparkles,
  Navigation,
  X,
  Eye,
  RotateCcw,
} from "lucide-react";

const CONFIG = {
  API_URL: process.env.NEXT_PUBLIC_API_URL,
};

const UI_CONFIG = {
  VISIBLE_CARDS: 3,
  SKELETON_COUNT: 3,
  NEARBY_RADIUS_KM: 20,
};

const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&h=600&fit=crop&q=80&auto=format";

const GEOLOCATION_OPTIONS = {
  timeout: 10000,
  enableHighAccuracy: false,
  maximumAge: 300000,
};

const Utils = {
  formatPrice: (value) => {
    if (!value || value <= 0) return "Price on Request";
    return new Intl.NumberFormat("en-US", {
      maximumFractionDigits: 0,
    }).format(value);
  },

  buildImageUrl: (project) => {
    const imagePath =
      project.primaryImage ||
      project.display_image ||
      project.featured_image ||
      project.gallery_thumb ||
      project.media_thumb ||
      project.image ||
      null;

    if (!imagePath) return FALLBACK_IMAGE;

    if (imagePath.startsWith("http://") || imagePath.startsWith("https://")) {
      return imagePath;
    }

    const cleanPath = imagePath
      .replace(/^\/+/, "")
      .replace(/^uploads\//, "")
      .replace(/^projects\//, "");

    if (cleanPath.startsWith("gallery-") || cleanPath.startsWith("gallery/")) {
      return `${CONFIG.API_URL}/uploads/projects/gallery/${cleanPath.replace(/^gallery\//, "")}`;
    }

    return `${CONFIG.API_URL}/uploads/projects/${cleanPath}`;
  },

  formatBedrooms: (from, to) => {
    if (!from && !to) return null;
    const fromText = from === 0 ? "Studio" : from;
    const toText = to > from ? ` - ${to}` : "";
    return `${fromText}${toText}`;
  },

  calculateDistance: (lat1, lon1, lat2, lon2) => {
    if (!lat1 || !lon1 || !lat2 || !lon2) return null;
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  },

  formatDistance: (km) => {
    if (km === null || km === undefined) return null;
    if (km < 1) return `${Math.round(km * 1000)}m`;
    if (km < 10) return `${km.toFixed(1)}km`;
    return `${Math.round(km)}km`;
  },

  transformProject: (project) => ({
    id: project.id,
    title: project.ProjectName?.trim() || "Untitled Project",
    slug: project.project_slug || project.id?.toString(),
    location: project.LocationName || project.CityName || project.community || "",
    latitude: Number(project.Latitude) || null,
    longitude: Number(project.Longitude) || null,
    price: Number(project.price) || 0,
    primaryImage: project.primaryImage,
    display_image: project.display_image,
    featured_image: project.featured_image,
    gallery_thumb: project.gallery_thumb,
    media_thumb: project.media_thumb,
    bedroomsFrom: Number(project.bedroom) || 0,
    bedroomsTo: Number(project.bedroom) || 0,
    handoverDate: project.completion_date || "",
    featured: project.featured_project === "1" || project.featured_project === 1,
    developerName: project.developer_name?.trim() || "",
    distance: null,
    status: project.status || 1,
  }),
};

const SavedPropertyAPI = {
  toggle: async (propertyId, type = "wishlist") => {
    try {
      const { data } = await axios.post(
        `${CONFIG.API_URL}/api/v1/saved-property/toggle`,
        { property_id: propertyId, type },
        { withCredentials: true }
      );
      return {
        success: true,
        data,
        action: data.action,
        isSaved: data.is_saved,
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || error.message,
      };
    }
  },

  getSaved: async (type = "wishlist") => {
    try {
      const { data } = await axios.get(
        `${CONFIG.API_URL}/api/v1/saved-property`,
        {
          params: { type },
          withCredentials: true,
        }
      );
      return {
        success: true,
        properties: data.properties || [],
        count: data.count || 0,
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || error.message,
        properties: [],
        count: 0,
      };
    }
  },
};

const useMounted = () => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);
  return mounted;
};

const useProjects = () => {
  const [state, setState] = useState({
    projects: [],
    loading: true,
    error: null,
  });

  const fetchedRef = useRef(false);

  const fetchProjects = useCallback(async () => {
    if (fetchedRef.current) return;

    setState((prev) => ({ ...prev, loading: true, error: null }));

    try {
      const { data } = await axios.get(`${CONFIG.API_URL}/api/v1/projects`, {
        params: { limit: 20 },
        withCredentials: true,
      });

      if (!data.success || !Array.isArray(data.data)) {
        throw new Error("Invalid API response format");
      }

      const activeListings = data.data.filter((p) => p.status !== 0);
      const projects = activeListings.map(Utils.transformProject);

      setState({ projects, loading: false, error: null });
      fetchedRef.current = true;
    } catch (err) {
      const message = err.response?.data?.message || err.message || "Failed to load projects";
      setState((prev) => ({ ...prev, loading: false, error: message }));
      toast.error(message);
    }
  }, []);

  const refetch = useCallback(() => {
    fetchedRef.current = false;
    fetchProjects();
  }, [fetchProjects]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  return { ...state, refetch };
};

const useCarousel = (totalItems, visibleCount = UI_CONFIG.VISIBLE_CARDS) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const maxIndex = useMemo(
    () => Math.max(0, totalItems - visibleCount),
    [totalItems, visibleCount]
  );

  const canGoPrev = currentIndex > 0;
  const canGoNext = currentIndex < maxIndex;
  const showNavigation = totalItems > visibleCount;

  const goToPrev = useCallback(() => {
    setCurrentIndex((prev) => Math.max(0, prev - 1));
  }, []);

  const goToNext = useCallback(() => {
    setCurrentIndex((prev) => Math.min(maxIndex, prev + 1));
  }, [maxIndex]);

  const reset = useCallback(() => {
    setCurrentIndex(0);
  }, []);

  useEffect(() => {
    if (currentIndex > maxIndex) {
      setCurrentIndex(0);
    }
  }, [maxIndex, currentIndex]);

  return {
    currentIndex,
    canGoPrev,
    canGoNext,
    showNavigation,
    goToPrev,
    goToNext,
    reset,
  };
};

const useFavorites = () => {
  const [favorites, setFavorites] = useState(new Set());
  const [savingId, setSavingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const fetchedRef = useRef(false);

  useEffect(() => {
    const loadSavedProperties = async () => {
      if (fetchedRef.current) return;

      try {
        const result = await SavedPropertyAPI.getSaved("wishlist");
        if (result.success && result.properties) {
          const savedIds = new Set(result.properties.map((p) => p.property_id));
          setFavorites(savedIds);
        }
      } catch (error) {
        // Silent fail
      } finally {
        setLoading(false);
        fetchedRef.current = true;
      }
    };

    loadSavedProperties();
  }, []);

  const toggleFavorite = useCallback(async (projectId) => {
    setSavingId(projectId);

    try {
      const result = await SavedPropertyAPI.toggle(projectId, "wishlist");

      if (result.success) {
        setFavorites((prev) => {
          const next = new Set(prev);

          if (result.action === "added" || result.isSaved) {
            next.add(projectId);
            toast.success("Added to favorites!", { icon: "❤️", duration: 2000 });
          } else {
            next.delete(projectId);
            toast.success("Removed from favorites", { icon: "💔", duration: 2000 });
          }

          return next;
        });
      } else {
        throw new Error(result.error || "Failed to update favorites");
      }
    } catch (error) {
      toast.error(error.message || "Failed to update favorites", { duration: 3000 });
    } finally {
      setTimeout(() => setSavingId(null), 300);
    }
  }, []);

  const isFavorite = useCallback((id) => favorites.has(id), [favorites]);

  return {
    favorites,
    savingId,
    toggleFavorite,
    isFavorite,
    loading,
    count: favorites.size,
  };
};

const useGeolocation = () => {
  const [state, setState] = useState({
    location: null,
    loading: false,
    error: null,
    isActive: false,
  });

  const isMounted = useMounted();

  const requestLocation = useCallback(() => {
    if (typeof window === "undefined" || !navigator?.geolocation) {
      toast.error("Geolocation not supported");
      return;
    }

    setState((prev) => ({ ...prev, loading: true, error: null }));

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setState({
          location: { lat: latitude, lng: longitude },
          loading: false,
          error: null,
          isActive: true,
        });
        toast.success("Showing nearby projects!");
      },
      (error) => {
        setState((prev) => ({
          ...prev,
          loading: false,
          error: error.message,
        }));
        toast.error("Location access denied");
      },
      GEOLOCATION_OPTIONS
    );
  }, []);

  const clearLocation = useCallback(() => {
    setState({
      location: null,
      loading: false,
      error: null,
      isActive: false,
    });
    toast.success("Filter cleared");
  }, []);

  const toggleLocation = useCallback(() => {
    if (state.isActive) {
      clearLocation();
    } else {
      requestLocation();
    }
  }, [state.isActive, clearLocation, requestLocation]);

  return {
    ...state,
    requestLocation,
    clearLocation,
    toggleLocation,
    isSupported: isMounted && typeof navigator !== "undefined" && !!navigator?.geolocation,
  };
};

const ProjectImage = ({ project }) => {
  const [imgSrc, setImgSrc] = useState(FALLBACK_IMAGE);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const url = Utils.buildImageUrl(project);
    setImgSrc(url);
    setLoading(true);
  }, [project]);

  return (
    <div className="relative w-full h-full bg-gray-100">
      {loading && (
        <div className="absolute inset-0 bg-gradient-to-br from-gray-200 to-gray-300 animate-pulse" />
      )}

      <Image
        src={imgSrc}
        alt={project.title || "Project"}
        fill
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        className={`object-cover transition-opacity duration-300 ${loading ? "opacity-0" : "opacity-100"}`}
        quality={75}
        priority={false}
        loading="lazy"
        onLoad={() => setLoading(false)}
        onError={() => {
          setLoading(false);
          setImgSrc(FALLBACK_IMAGE);
        }}
      />
    </div>
  );
};

const SkeletonCard = () => (
  <div className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-200">
    <div className="h-48 sm:h-52 md:h-56 bg-gradient-to-br from-gray-100 via-gray-200 to-gray-100 animate-pulse" />
    <div className="p-4 space-y-3">
      <div className="h-4 bg-gray-200 rounded w-1/3 animate-pulse" />
      <div className="h-4 bg-gray-200 rounded w-1/4 animate-pulse" />
      <div className="h-3 bg-gray-200 rounded w-1/2 animate-pulse" />
    </div>
  </div>
);

const LoadingState = () => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 md:gap-6">
    {Array.from({ length: UI_CONFIG.SKELETON_COUNT }, (_, i) => (
      <SkeletonCard key={i} />
    ))}
  </div>
);

const EmptyState = ({ hasNearby, onClearNearby }) => (
  <div className="text-center py-12 sm:py-16 px-4">
    <Building2 size={40} className="mx-auto text-gray-400 mb-4" />
    <h3 className="text-base sm:text-lg font-normal text-gray-700 mb-2">
      {hasNearby ? "No Nearby Projects Found" : "No Projects Available"}
    </h3>
    <p className="text-sm text-gray-500 mb-4 max-w-md mx-auto">
      {hasNearby ? "Try increasing the search radius or clear the filter" : "Check back soon for new developments"}
    </p>
    {hasNearby && (
      <button
        onClick={onClearNearby}
        className="inline-flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 text-xs sm:text-sm font-normal text-gray-800 bg-white border border-gray-300 rounded-full hover:bg-gray-50 transition-colors"
      >
        <X size={16} className="flex-shrink-0" />
        Clear Nearby Filter
      </button>
    )}
  </div>
);

const NearMeButton = ({ isActive, isLoading, onClick, isSupported }) => (
  <button
    onClick={onClick}
    disabled={isLoading || !isSupported}
    className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full border bg-white flex items-center justify-center transition-colors ${
      isActive ? "bg-black text-white border-black" : "border-gray-300 text-gray-500 hover:border-gray-500"
    } ${isLoading ? "opacity-60 cursor-wait" : ""} ${!isSupported ? "opacity-40 cursor-not-allowed" : ""}`}
  >
    {isLoading ? <Loader2 size={16} className="animate-spin" /> : <Navigation size={16} />}
  </button>
);

const DistanceBadge = ({ distance }) => {
  if (!distance) return null;
  const formattedDistance = Utils.formatDistance(distance);
  if (!formattedDistance) return null;

  return (
    <div className="absolute top-2 sm:top-3 left-2 sm:left-3 z-10 flex items-center gap-1 bg-white/95 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full shadow-sm border border-gray-200">
      <Navigation size={11} className="text-gray-700 flex-shrink-0" />
      <span className="text-[9px] sm:text-[10px] font-medium text-gray-800">{formattedDistance}</span>
    </div>
  );
};

const NearbyBanner = ({ count, radius, onClear }) => (
  <div className="mb-4 sm:mb-6 p-3 sm:p-4 bg-white border border-gray-200 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
    <div className="flex items-center gap-2 sm:gap-3">
      <div className="w-8 h-8 sm:w-9 sm:h-9 bg-gray-900 rounded-full flex items-center justify-center flex-shrink-0">
        <MapPin size={16} className="sm:w-[18px] sm:h-[18px] text-white" />
      </div>
      <div>
        <p className="text-xs sm:text-sm font-medium text-gray-900">
          {count} projects within {radius}km
        </p>
        <p className="text-[10px] sm:text-xs text-gray-500">Sorted by distance</p>
      </div>
    </div>
    <button
      onClick={onClear}
      className="flex items-center gap-1 px-2.5 sm:px-3 py-1 sm:py-1.5 text-[10px] sm:text-xs text-gray-700 hover:bg-gray-100 rounded-lg border border-gray-200 transition-colors"
    >
      <X size={13} className="flex-shrink-0" />
      Clear
    </button>
  </div>
);

const NavButton = ({ direction, onClick, disabled }) => {
  const Icon = direction === "prev" ? ChevronLeft : ChevronRight;

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full border border-gray-300 bg-white flex items-center justify-center shadow-sm transition-all ${
        disabled ? "opacity-40 cursor-not-allowed" : "hover:border-gray-500"
      }`}
    >
      <Icon size={18} className="text-gray-700" />
    </button>
  );
};

const SectionHeader = ({
  showNav,
  canPrev,
  canNext,
  onPrev,
  onNext,
  nearbyActive,
  nearbyLoading,
  onNearbyClick,
  isGeolocationSupported,
}) => (
  <div className="flex items-center justify-between mb-6 sm:mb-8">
    <h2 className="text-[10px] sm:text-xs md:text-sm font-normal tracking-[0.3em] sm:tracking-[0.4em] text-gray-900 uppercase">
      Featured Projects
    </h2>

    <div className="flex items-center gap-2 sm:gap-3">
      <NearMeButton
        isActive={nearbyActive}
        isLoading={nearbyLoading}
        onClick={onNearbyClick}
        isSupported={isGeolocationSupported}
      />
      {showNav && (
        <>
          <NavButton direction="prev" onClick={onPrev} disabled={!canPrev} />
          <NavButton direction="next" onClick={onNext} disabled={!canNext} />
        </>
      )}
    </div>
  </div>
);

const ErrorState = ({ message, onRetry }) => (
  <div className="mb-6 p-3 sm:p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-xs sm:text-sm">
    <p className="font-medium mb-1">Error: {message}</p>
    <button onClick={onRetry} className="mt-2 px-3 sm:px-4 py-1 sm:py-1.5 text-xs bg-red-100 rounded hover:bg-red-200 transition-colors">
      Retry
    </button>
  </div>
);

const CardActionButton = ({ icon: Icon, onClick, label }) => (
  <button
    className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/95 flex items-center justify-center shadow-sm border border-gray-200 hover:bg-white transition-colors"
    onClick={(e) => {
      e.stopPropagation();
      onClick?.();
    }}
  >
    <Icon size={15} className="text-gray-700" />
  </button>
);

const ImageNavButton = ({ direction, onClick }) => {
  const Icon = direction === "prev" ? ChevronLeft : ChevronRight;
  const position = direction === "prev" ? "left-2 sm:left-3" : "right-2 sm:right-3";

  return (
    <button
      className={`absolute ${position} top-1/2 -translate-y-1/2 w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-white/95 flex items-center justify-center shadow-sm border border-gray-200 opacity-0 group-hover:opacity-100 transition-opacity`}
      onClick={(e) => {
        e.stopPropagation();
        onClick?.();
      }}
    >
      <Icon size={14} className="text-gray-700" />
    </button>
  );
};

const ProjectCard = ({
  project,
  isLiked,
  isSaving,
  onFavoriteClick,
  onClick,
  showDistance = false,
}) => {
  const hasDistance = showDistance && project.distance !== null;
  const bedroomText = Utils.formatBedrooms(project.bedroomsFrom, project.bedroomsTo);

  const handleCardClick = useCallback(() => {
    onClick(project);
  }, [onClick, project]);

  const handleFavoriteClick = useCallback(
    (e) => {
      e.stopPropagation();
      onFavoriteClick(project.id);
    },
    [onFavoriteClick, project.id]
  );

  return (
    <article
      onClick={handleCardClick}
      className="group bg-white rounded-xl overflow-hidden shadow-sm border border-gray-200 cursor-pointer hover:shadow-md transition-shadow duration-200 flex flex-col"
    >
      <div className="relative h-48 sm:h-52 md:h-56 bg-gray-100 overflow-hidden">
        {hasDistance && <DistanceBadge distance={project.distance} />}

        {project.featured && (
          <div
            className={`absolute ${hasDistance ? "top-8 sm:top-9" : "top-2 sm:top-3"} left-2 sm:left-3 z-10 flex items-center gap-1 sm:gap-1.5 bg-black text-white px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full text-[9px] sm:text-[10px] shadow-sm`}
          >
            <Sparkles size={11} />
            <span>Featured</span>
          </div>
        )}

        <ProjectImage project={project} />

        <div className="absolute top-2 sm:top-3 right-2 sm:right-3 flex items-center gap-1.5 sm:gap-2 z-10">
          <CardActionButton icon={Eye} label="Quick view" />
          <CardActionButton icon={RotateCcw} label="Compare" />
        </div>

        <ImageNavButton direction="prev" />
        <ImageNavButton direction="next" />

        {project.handoverDate && (
          <div className="absolute bottom-2 sm:bottom-3 left-2 sm:left-3 z-10 flex items-center gap-1 sm:gap-1.5 bg-white/95 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-lg shadow-sm border border-gray-200">
            <Calendar size={12} className="text-gray-600" />
            <span className="text-[10px] sm:text-[11px] font-normal text-gray-800">{project.handoverDate}</span>
          </div>
        )}
      </div>

      <div className="flex-1 flex flex-col justify-between px-4 sm:px-5 pt-3 sm:pt-4 pb-3 sm:pb-4">
        <div>
          <h3 className="text-sm sm:text-[15px] font-medium text-gray-900 line-clamp-2 leading-snug">
            {project.title}
          </h3>
          <p className="mt-1 text-[11px] sm:text-xs text-gray-500 flex items-center gap-1">
            <MapPin size={12} className="flex-shrink-0" />
            <span className="truncate">{project.location || "Location TBA"}</span>
          </p>
          {bedroomText && (
            <p className="mt-2 text-[11px] sm:text-xs text-gray-600">{bedroomText} Bedrooms</p>
          )}
        </div>

        <div className="mt-2 sm:mt-3 flex items-center justify-between gap-2">
          <p className="text-[10px] sm:text-xs text-gray-500 leading-tight">
            Start Price –{" "}
            <span className="font-medium text-gray-900 block sm:inline mt-0.5 sm:mt-0">
              AED {Utils.formatPrice(project.price)}
            </span>
          </p>

          <button
            onClick={handleFavoriteClick}
            disabled={isSaving}
            className={`transition-transform hover:scale-110 ${isSaving ? "cursor-wait opacity-60" : ""}`}
          >
            {isSaving ? (
              <Loader2 size={20} className="text-gray-400 animate-spin" />
            ) : (
              <Heart
                size={22}
                className={isLiked ? "text-gray-900 fill-gray-900" : "text-gray-800 hover:fill-gray-800 transition-all"}
              />
            )}
          </button>
        </div>
      </div>
    </article>
  );
};

export default function FeaturedProjects() {
  const router = useRouter();

  const { projects, loading, error, refetch } = useProjects();
  const { savingId, toggleFavorite, isFavorite, loading: favoritesLoading } = useFavorites();
  const {
    location: userLocation,
    loading: nearbyLoading,
    isActive: nearbyActive,
    toggleLocation,
    clearLocation,
    isSupported: isGeolocationSupported,
  } = useGeolocation();

  const projectsWithDistance = useMemo(() => {
    if (!nearbyActive || !userLocation) {
      return [...projects].sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    }

    return projects
      .map((project) => ({
        ...project,
        distance: Utils.calculateDistance(
          userLocation.lat,
          userLocation.lng,
          project.latitude,
          project.longitude
        ),
      }))
      .filter((p) => p.distance !== null && p.distance <= UI_CONFIG.NEARBY_RADIUS_KM)
      .sort((a, b) => (a.distance || 0) - (b.distance || 0));
  }, [projects, nearbyActive, userLocation]);

  const carousel = useCarousel(projectsWithDistance.length);

  const visibleProjects = useMemo(
    () => projectsWithDistance.slice(carousel.currentIndex, carousel.currentIndex + UI_CONFIG.VISIBLE_CARDS),
    [projectsWithDistance, carousel.currentIndex]
  );

  useEffect(() => {
    carousel.reset();
  }, [nearbyActive]);

  const handleProjectClick = useCallback(
    (project) => {
      router.push(`/projects/${project.slug || project.id}`);
    },
    [router]
  );

  const handleViewAll = useCallback(() => {
    if (nearbyActive && userLocation) {
      router.push(`/projects?nearby=true&lat=${userLocation.lat}&lng=${userLocation.lng}`);
    } else {
      router.push("/projects");
    }
  }, [router, nearbyActive, userLocation]);

  return (
    <section className="bg-gray-50 py-8 sm:py-10 md:py-12 px-4 sm:px-6 md:px-8 lg:px-10">
      <div className="max-w-7xl mx-auto">
        <SectionHeader
          showNav={carousel.showNavigation}
          canPrev={carousel.canGoPrev}
          canNext={carousel.canGoNext}
          onPrev={carousel.goToPrev}
          onNext={carousel.goToNext}
          nearbyActive={nearbyActive}
          nearbyLoading={nearbyLoading}
          onNearbyClick={toggleLocation}
          isGeolocationSupported={isGeolocationSupported}
        />

        {error && <ErrorState message={error} onRetry={refetch} />}

        {nearbyActive && projectsWithDistance.length > 0 && (
          <NearbyBanner count={projectsWithDistance.length} radius={UI_CONFIG.NEARBY_RADIUS_KM} onClear={clearLocation} />
        )}

        {loading || favoritesLoading ? (
          <LoadingState />
        ) : projectsWithDistance.length === 0 ? (
          <EmptyState hasNearby={nearbyActive} onClearNearby={clearLocation} />
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 md:gap-6">
              {visibleProjects.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  isLiked={isFavorite(project.id)}
                  isSaving={savingId === project.id}
                  onFavoriteClick={toggleFavorite}
                  onClick={handleProjectClick}
                  showDistance={nearbyActive}
                />
              ))}
            </div>

            <div className="mt-8 sm:mt-10 text-center">
              <button
                onClick={handleViewAll}
                className="inline-flex items-center justify-center px-8 sm:px-10 py-2.5 sm:py-3 text-xs sm:text-sm font-normal bg-transparent text-black border border-transparent hover:border-black rounded-full transition-colors"
              >
                All Projects
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}