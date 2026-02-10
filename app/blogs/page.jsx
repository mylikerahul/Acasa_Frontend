"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import axios from "axios";
import {
  ArrowUpRight, // Arrow Icon
  Loader2,
  ChevronLeft,
  ChevronRight
} from "lucide-react";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

// ═══════════════════════════════════════════════════════════════════════════════
// CONSTANTS
// ═══════════════════════════════════════════════════════════════════════════════

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const FALLBACK_IMAGE = "https://via.placeholder.com/800x600?text=No+Image";
const ITEMS_PER_PAGE = 9; // Adjust based on your UI

// ═══════════════════════════════════════════════════════════════════════════════
// UTILITIES
// ═══════════════════════════════════════════════════════════════════════════════

const utils = {
  getImageUrl: (imagePath) => {
    if (!imagePath) return FALLBACK_IMAGE;
    if (/^https?:\/\//i.test(imagePath)) return imagePath;
    const cleanPath = imagePath.replace(/^\/+/, "");
    const baseUrl = API_URL.replace(/\/api\/v1\/?$/, "");
    return `${baseUrl}/${cleanPath}`;
  },

  stripHtml: (html) => {
    if (!html) return "";
    return html.replace(/<[^>]*>/g, "").trim();
  },

  truncate: (text, length = 150) => {
    if (!text) return "";
    if (text.length <= length) return text;
    return text.substring(0, length) + "...";
  }
};

// ═══════════════════════════════════════════════════════════════════════════════
// HOOKS
// ═══════════════════════════════════════════════════════════════════════════════

const useBlogs = (page) => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  const fetchBlogs = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await axios.get(`${API_URL}/api/v1/blogs/all`, {
        params: { 
          status: 1, 
          page: page, 
          limit: ITEMS_PER_PAGE 
        },
      });

      if (data.success) {
        // Handle different API response structures
        const posts = data.blogs || data.data || [];
        const count = data.total || data.count || posts.length;
        
        setBlogs(posts);
        setTotal(count);
      }
    } catch (error) {
      console.error("Failed to load blogs", error);
      setBlogs([]);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => { fetchBlogs(); }, [fetchBlogs]);

  return { blogs, total, loading };
};

// ═══════════════════════════════════════════════════════════════════════════════
// UI COMPONENTS
// ═══════════════════════════════════════════════════════════════════════════════

const BlogCard = ({ blog, onClick }) => {
  const imageUrl = utils.getImageUrl(blog.image || blog.featured_image || blog.thumbnail);
  const description = utils.stripHtml(blog.description || blog.content || "");

  return (
    <article 
      className="group cursor-pointer bg-white rounded-lg overflow-hidden border border-gray-100 hover:shadow-lg transition-all duration-300 flex flex-col h-full"
      onClick={() => onClick(blog)}
    >
      {/* Image */}
      <div className="relative h-64 w-full overflow-hidden bg-gray-50">
        <Image
          src={imageUrl}
          alt={blog.title}
          fill
          className="object-cover transition-transform duration-700 group-hover:scale-105"
          unoptimized={true}
        />
        {/* Arrow Badge on Image */}
        <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm p-2 rounded-full shadow-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <ArrowUpRight size={18} className="text-black" />
        </div>
      </div>

      {/* Content */}
      <div className="p-6 flex-1 flex flex-col">
        <h3 className="text-xl font-serif font-medium text-gray-900 mb-3 line-clamp-2 leading-tight group-hover:text-gray-600 transition-colors">
          {blog.title}
        </h3>
        
        <p className="text-gray-500 text-sm leading-relaxed line-clamp-3 mb-4 flex-grow">
          {utils.truncate(description, 120)}
        </p>

        {/* Read More Link style */}
        <div className="mt-auto pt-4 border-t border-gray-50 flex justify-between items-center">
          <span className="text-xs font-medium uppercase tracking-wider text-gray-400 group-hover:text-black transition-colors">
            Read Article
          </span>
          <ArrowUpRight size={16} className="text-gray-300 group-hover:text-black transition-colors" />
        </div>
      </div>
    </article>
  );
};

const Pagination = ({ currentPage, totalPages, onPageChange }) => {
  // Logic to show limited page numbers (1, 2, 3 ... 26)
  const getPageNumbers = () => {
    const delta = 2;
    const range = [];
    for (let i = Math.max(2, currentPage - delta); i <= Math.min(totalPages - 1, currentPage + delta); i++) {
      range.push(i);
    }

    if (currentPage - delta > 2) range.unshift("...");
    if (currentPage + delta < totalPages - 1) range.push("...");

    range.unshift(1);
    if (totalPages > 1) range.push(totalPages);

    return range;
  };

  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-center gap-2 mt-16">
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="flex items-center gap-1 px-4 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-200 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        <ChevronLeft size={16} />
        Previous
      </button>

      {getPageNumbers().map((page, idx) => (
        <button
          key={idx}
          onClick={() => typeof page === "number" && onPageChange(page)}
          disabled={page === "..."}
          className={`w-10 h-10 flex items-center justify-center text-sm font-medium rounded-md transition-colors
            ${page === currentPage 
              ? "bg-black text-white" 
              : page === "..." 
                ? "text-gray-400 cursor-default" 
                : "text-gray-600 hover:bg-gray-100 border border-gray-200"
            }`}
        >
          {page}
        </button>
      ))}

      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="flex items-center gap-1 px-4 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-200 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        Next
        <ChevronRight size={16} />
      </button>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN PAGE
// ═══════════════════════════════════════════════════════════════════════════════

export default function BlogPage() {
  const router = useRouter();
  const [currentPage, setCurrentPage] = useState(1);
  const { blogs, total, loading } = useBlogs(currentPage);

  const totalPages = Math.ceil(total / ITEMS_PER_PAGE);

  const handleBlogClick = (blog) => {
    const slug = blog.slug || blog.seo_url || blog.id;
    router.push(`/blogs/${slug}`);
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="flex flex-col min-h-screen bg-white">
      <Navbar />

      <main className="flex-grow">
        {/* Header Section */}
        <div className="bg-gray-50 py-16 md:py-24 border-b border-gray-100">
          <div className="max-w-[1400px] mx-auto px-4 md:px-8 text-center">
            <h1 className="text-4xl md:text-5xl font-serif text-gray-900 mb-4">
              Latest Insights & News
            </h1>
            <p className="text-gray-500 max-w-2xl mx-auto text-lg font-light">
              Stay updated with the latest trends in Dubai real estate market, investment tips, and property news.
            </p>
          </div>
        </div>

        {/* Blog Grid Section */}
        <div className="max-w-[1400px] mx-auto px-4 md:px-8 py-16">
          
          <div className="mb-8 flex items-center justify-between">
            <h2 className="text-sm font-semibold tracking-widest text-gray-400 uppercase">
              All Blog Posts
            </h2>
            <div className="text-sm text-gray-500">
              Showing {blogs.length} of {total} articles
            </div>
          </div>

          {loading ? (
            <div className="min-h-[400px] flex flex-col items-center justify-center">
              <Loader2 className="w-10 h-10 text-gray-300 animate-spin mb-4" />
              <p className="text-gray-500 text-sm">Loading articles...</p>
            </div>
          ) : blogs.length === 0 ? (
            <div className="text-center py-20 bg-gray-50 rounded-lg">
              <p className="text-gray-500">No blog posts found.</p>
            </div>
          ) : (
            <>
              {/* Featured / First Blog (Optional: Full Width) */}
              {/* If you want the first blog to be big, you can separate it here */}
              
              {/* Standard Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
                {blogs.map((blog) => (
                  <BlogCard
                    key={blog.id}
                    blog={blog}
                    onClick={handleBlogClick}
                  />
                ))}
              </div>

              {/* Pagination */}
              <Pagination 
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
              />
            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}