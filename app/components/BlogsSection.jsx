"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import toast from "react-hot-toast";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Eye,
  RotateCcw,
  Heart,
  Loader2,
  ImageOff,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

// Image URL builder - extension add karega
const getImageUrl = (blog) => {
  const img = blog.imageurl || blog.image || blog.featured_image || blog.thumbnail;
  
  if (!img) return null;
  
  // Already full URL
  if (img.startsWith("http") || img.startsWith("data:")) return img;
  
  // Clean path
  let cleanPath = img.replace(/^\/+/, "");
  
  // Check if already has extension
  const hasExtension = /\.(jpg|jpeg|png|gif|webp|svg)$/i.test(cleanPath);
  
  // Add .webp if no extension
  if (!hasExtension) {
    cleanPath = `${cleanPath}.webp`;
  }
  
  let finalUrl = "";
  
  if (cleanPath.startsWith("uploads/")) {
    finalUrl = `${API_URL}/${cleanPath}`;
  } else if (cleanPath.startsWith("blogs/")) {
    finalUrl = `${API_URL}/uploads/${cleanPath}`;
  } else {
    finalUrl = `${API_URL}/uploads/blogs/${cleanPath}`;
  }
  
  console.log("Image URL:", finalUrl);
  return finalUrl;
};

// Format date
const formatDate = (date) => {
  if (!date) return "";
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

// Generate slug
const generateSlug = (title) => {
  if (!title) return "";
  return title.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-");
};

// Blog Card Component
const BlogCard = ({ blog, onFavorite, isFavorite, onClick }) => {
  const [imageUrl, setImageUrl] = useState(getImageUrl(blog));
  const [imgLoading, setImgLoading] = useState(!!imageUrl);
  const [imgError, setImgError] = useState(false);
  const [triedExtensions, setTriedExtensions] = useState([]);

  // Try different extensions if image fails
  const tryNextExtension = () => {
    const extensions = [".webp", ".jpg", ".jpeg", ".png"];
    const img = blog.imageurl || blog.image || blog.featured_image || blog.thumbnail;
    
    if (!img) return;
    
    const nextExt = extensions.find(ext => !triedExtensions.includes(ext));
    
    if (nextExt) {
      const cleanPath = img.replace(/^\/+/, "");
      const newUrl = `${API_URL}/uploads/blogs/${cleanPath}${nextExt}`;
      console.log("Trying extension:", nextExt, "URL:", newUrl);
      setTriedExtensions([...triedExtensions, nextExt]);
      setImageUrl(newUrl);
      setImgLoading(true);
      setImgError(false);
    } else {
      // All extensions failed
      setImgError(true);
      setImgLoading(false);
    }
  };

  return (
    <article
      onClick={() => onClick(blog)}
      className="group bg-white rounded-xl overflow-hidden shadow-sm border border-gray-200 cursor-pointer hover:shadow-md transition-shadow"
    >
      {/* Image */}
      <div className="relative h-56 bg-gray-100">
        {/* Category */}
        {blog.category && (
          <span className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded-full text-[10px] bg-white/95 text-gray-800 border border-gray-200">
            {blog.category}
          </span>
        )}

        {/* Loading */}
        {imgLoading && imageUrl && (
          <div className="absolute inset-0 flex items-center justify-center">
            <Loader2 size={24} className="text-gray-400 animate-spin" />
          </div>
        )}

        {/* No Image or Error */}
        {(!imageUrl || imgError) && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-100">
            <ImageOff size={32} className="text-gray-300 mb-2" />
            <span className="text-xs text-gray-400">No Image</span>
          </div>
        )}

        {/* Image */}
        {imageUrl && !imgError && (
          <img
            src={imageUrl}
            alt={blog.title}
            className="w-full h-full object-cover transition-opacity"
            style={{ opacity: imgLoading ? 0 : 1 }}
            onLoad={() => {
              console.log("✅ Image loaded:", imageUrl);
              setImgLoading(false);
            }}
            onError={() => {
              console.log("❌ Image failed:", imageUrl);
              tryNextExtension();
            }}
          />
        )}

        {/* Action Buttons */}
        <div className="absolute top-3 right-3 flex gap-2 z-10">
          <button 
            onClick={(e) => e.stopPropagation()}
            className="w-8 h-8 rounded-full bg-white/95 flex items-center justify-center border border-gray-200"
          >
            <Eye size={15} className="text-gray-700" />
          </button>
          <button 
            onClick={(e) => e.stopPropagation()}
            className="w-8 h-8 rounded-full bg-white/95 flex items-center justify-center border border-gray-200"
          >
            <RotateCcw size={15} className="text-gray-700" />
          </button>
        </div>

        {/* Nav Buttons */}
        <button 
          onClick={(e) => e.stopPropagation()}
          className="absolute left-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/95 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <ChevronLeft size={14} className="text-gray-700" />
        </button>
        <button 
          onClick={(e) => e.stopPropagation()}
          className="absolute right-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/95 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <ChevronRight size={14} className="text-gray-700" />
        </button>

        {/* Date */}
        {blog.createdAt && (
          <div className="absolute bottom-3 left-3 bg-white/95 px-2.5 py-1 rounded-lg text-[11px] text-gray-800 z-10">
            {formatDate(blog.createdAt)}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-5">
        <h3 className="text-sm font-medium text-gray-900 line-clamp-2">{blog.title}</h3>
        
        {blog.description && (
          <p className="mt-2 text-xs text-gray-600 line-clamp-2">{blog.description}</p>
        )}

        <div className="mt-3 flex items-center justify-between">
          <p className="text-xs text-gray-500">
            {blog.author ? <>By <span className="font-medium text-gray-900">{blog.author}</span></> : "Read More"}
          </p>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onFavorite(blog.id);
            }}
            className="hover:scale-110 transition-transform"
          >
            <Heart
              size={22}
              className={isFavorite ? "text-gray-900 fill-gray-900" : "text-gray-800"}
            />
          </button>
        </div>
      </div>
    </article>
  );
};

// Main Component
export default function BlogsSection() {
  const router = useRouter();
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [favorites, setFavorites] = useState(new Set());

  // Fetch blogs
  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const { data } = await axios.get(`${API_URL}/api/v1/blogs/all`, {
          params: { status: 1, limit: 20 },
        });

        let blogsData = data.data || data.blogs || data || [];
        
        if (Array.isArray(blogsData)) {
          const formatted = blogsData
            .filter((b) => b.status === 1 || b.status === "published")
            .map((b) => ({
              id: b.id || b._id,
              title: b.title || "Untitled",
              slug: b.slug || b.seo_slug || generateSlug(b.title),
              description: (b.descriptions || b.description || "").replace(/<[^>]*>/g, ""),
              imageurl: b.imageurl,
              image: b.image,
              featured_image: b.featured_image,
              thumbnail: b.thumbnail,
              author: b.writer || b.author || "",
              category: b.category || "",
              createdAt: b.publish_date || b.created_at || b.createdAt,
            }));
          
          setBlogs(formatted);
        }
      } catch (err) {
        console.error("Error fetching blogs:", err);
        toast.error("Failed to load blogs");
      } finally {
        setLoading(false);
      }
    };

    fetchBlogs();
  }, []);

  // Toggle favorite
  const toggleFavorite = (id) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
        toast.success("Removed from favorites");
      } else {
        next.add(id);
        toast.success("Added to favorites!");
      }
      return next;
    });
  };

  // Navigation
  const visibleBlogs = blogs.slice(currentIndex, currentIndex + 3);
  const canPrev = currentIndex > 0;
  const canNext = currentIndex < blogs.length - 3;

  if (loading) {
    return (
      <section className="bg-gray-50 py-12 px-4 md:px-10">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-xs md:text-sm font-normal tracking-[0.4em] text-gray-900 uppercase mb-8">Blogs</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-200">
                <div className="h-56 bg-gray-200 animate-pulse" />
                <div className="p-4 space-y-3">
                  <div className="h-4 bg-gray-200 rounded w-3/4 animate-pulse" />
                  <div className="h-3 bg-gray-200 rounded w-1/2 animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (blogs.length === 0) {
    return (
      <section className="bg-gray-50 py-12 px-4 md:px-10">
        <div className="max-w-7xl mx-auto text-center py-16">
          <BookOpen size={40} className="mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg text-gray-700">No Blogs Available</h3>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-gray-50 py-12 px-4 md:px-10">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-xs md:text-sm font-normal tracking-[0.4em] text-gray-900 uppercase">
            Blogs
          </h2>

          {blogs.length > 3 && (
            <div className="flex gap-2">
              <button
                onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                disabled={!canPrev}
                className={`w-9 h-9 rounded-full border border-gray-300 bg-white flex items-center justify-center ${!canPrev ? "opacity-40" : "hover:border-gray-500"}`}
              >
                <ChevronLeft size={18} className="text-gray-700" />
              </button>
              <button
                onClick={() => setCurrentIndex((i) => Math.min(blogs.length - 3, i + 1))}
                disabled={!canNext}
                className={`w-9 h-9 rounded-full border border-gray-300 bg-white flex items-center justify-center ${!canNext ? "opacity-40" : "hover:border-gray-500"}`}
              >
                <ChevronRight size={18} className="text-gray-700" />
              </button>
            </div>
          )}
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleBlogs.map((blog) => (
            <BlogCard
              key={blog.id}
              blog={blog}
              isFavorite={favorites.has(blog.id)}
              onFavorite={toggleFavorite}
              onClick={(b) => router.push(`/blogs/${b.slug || b.id}`)}
            />
          ))}
        </div>

        {/* View All */}
        {blogs.length > 3 && (
          <div className="mt-10 text-center">
            <button
              onClick={() => router.push("/blogs")}
              className="px-10 py-3 text-sm text-black border border-transparent hover:border-black rounded-full transition-colors"
            >
              All Blogs
            </button>
          </div>
        )}
      </div>
    </section>
  );
}