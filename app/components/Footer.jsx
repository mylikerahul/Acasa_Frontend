"use client";

import { useState } from "react";
import Image from "next/image";
import toast, { Toaster } from "react-hot-toast";
import {
  Instagram,
  Facebook,
  Youtube,
  Linkedin,
  Link2,
  Mail,
  MapPin,
  Loader2,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function Footer() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const popularLocations = [
    "Palm Jumeirah",
    "Downtown Dubai",
    "Dubai Hills Estate",
    "Dubai Marina",
    "Arabian Ranches",
    "Dubai Harbour",
  ];

  const exploreLinks = [
    { label: "All Projects", href: "/projects" },
    { label: "Sell Properties", href: "/sell" },
    { label: "Blogs", href: "/blogs" },
    { label: "Developers", href: "/developers" },
    { label: "Archive Properties", href: "/archive-properties" },
    { label: "Archive Projects", href: "/archive-projects" },
  ];

  const companyLinks = [
    { label: "About us", href: "/about" },
    { label: "Contact us", href: "/contact" },
    { label: "Career", href: "/career", highlight: true },
    { label: "Buyer Guide", href: "/buyer-guide" },
    { label: "Seller Guide", href: "/seller-guide" },
  ];

  const socialLinks = [
    { Icon: Instagram, href: "https://instagram.com", label: "Instagram" },
    { Icon: Facebook, href: "https://facebook.com", label: "Facebook" },
    { Icon: Youtube, href: "https://youtube.com", label: "YouTube" },
    { Icon: Linkedin, href: "https://linkedin.com", label: "LinkedIn" },
    { Icon: Link2, href: "#", label: "Website" },
  ];

  const handleSubscribe = async (e) => {
    e.preventDefault();

    if (!email.trim()) {
      toast.error("Please enter your email address");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast.error("Please enter a valid email address");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/v1/subscribe`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success("Successfully subscribed! Check your email.");
        setEmail("");
      } else {
        toast.error(data.message || "Something went wrong. Please try again.");
      }
    } catch (error) {
      console.error("Subscribe error:", error);
      toast.error("Failed to subscribe. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: { 
            background: "#222", 
            color: "#fff", 
            fontSize: "13px",
            padding: "12px 16px",
          },
        }}
      />

      <footer className="bg-[#0b0b0b] text-gray-300 text-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 lg:px-12 pt-8 sm:pt-10 md:pt-12 pb-6">
          {/* ═══════════════════════════════════════════════════════
              TOP GRID - RESPONSIVE LAYOUT
              ═══════════════════════════════════════════════════════ */}
          <div className="grid gap-8 sm:gap-10 grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 mb-8">
            
            {/* ─────────────────────────────────────────────────────
                BRAND SECTION
                ───────────────────────────────────────────────────── */}
            <div className="sm:col-span-2 lg:col-span-1">
              <div className="mb-4">
                <Image
                  src="/logo.svg"
                  alt="A Casa logo"
                  width={140}
                  height={30}
                  className="h-5 sm:h-6 w-auto invert"
                  priority
                />
              </div>

              <p className="text-xs sm:text-[13px] text-gray-400 mb-4 leading-relaxed max-w-xs">
                Acasa is all set to help you find a dream home in Dubai, one of
                the world&apos;s most dynamic hotspots known for its diverse
                cultural conglomeration.
              </p>

              {/* Social Links */}
              <div className="flex items-center gap-2 sm:gap-3 mt-3">
                {socialLinks.map(({ Icon, href, label }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-7 w-7 sm:h-8 sm:w-8 rounded-full border border-gray-600 flex items-center justify-center text-gray-300 hover:text-white hover:border-white transition-colors"
                    aria-label={label}
                  >
                    <Icon size={14} className="sm:w-[15px] sm:h-[15px]" />
                  </a>
                ))}
              </div>
            </div>

            {/* ─────────────────────────────────────────────────────
                POPULAR LOCATIONS
                ───────────────────────────────────────────────────── */}
            <div>
              <h3 className="text-xs sm:text-[13px] font-semibold text-white mb-3">
                Popular Locations
              </h3>
              <ul className="space-y-1.5 sm:space-y-2">
                {popularLocations.map((loc) => (
                  <li key={loc}>
                    <a
                      href={`/properties?location=${encodeURIComponent(loc)}`}
                      className="text-xs sm:text-[13px] text-gray-400 hover:text-white transition-colors inline-block"
                    >
                      {loc}
                    </a>
                  </li>
                ))}
              </ul>
              <a
                href="/properties"
                className="mt-2 inline-flex items-center gap-1 text-xs sm:text-[13px] text-[#fbbf24] hover:text-[#f59e0b] transition-colors"
              >
                View all locations →
              </a>
            </div>

            {/* ─────────────────────────────────────────────────────
                EXPLORE
                ───────────────────────────────────────────────────── */}
            <div>
              <h3 className="text-xs sm:text-[13px] font-semibold text-white mb-3">
                Explore
              </h3>
              <ul className="space-y-1.5 sm:space-y-2">
                {exploreLinks.map(({ label, href }) => (
                  <li key={label}>
                    <a
                      href={href}
                      className="text-xs sm:text-[13px] text-gray-400 hover:text-white transition-colors inline-block"
                    >
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* ─────────────────────────────────────────────────────
                COMPANY
                ───────────────────────────────────────────────────── */}
            <div>
              <h3 className="text-xs sm:text-[13px] font-semibold text-white mb-3">
                Company
              </h3>
              <ul className="space-y-1.5 sm:space-y-2">
                {companyLinks.map(({ label, href, highlight }) => (
                  <li key={label}>
                    <a
                      href={href}
                      className={`text-xs sm:text-[13px] transition-colors inline-block ${
                        highlight
                          ? "text-[#fbbf24] hover:text-[#f59e0b]"
                          : "text-gray-400 hover:text-white"
                      }`}
                    >
                      {label}
                      {highlight && (
                        <span className="ml-1.5 text-[10px] sm:text-[11px] text-[#fbbf24]">
                          We&apos;re hiring
                        </span>
                      )}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* ─────────────────────────────────────────────────────
                NEWSLETTER & CONTACT
                ───────────────────────────────────────────────────── */}
            <div className="sm:col-span-2 lg:col-span-1">
              <h3 className="text-xs sm:text-[13px] font-semibold text-white mb-3">
                Stay up to date
              </h3>

              {/* Newsletter Form */}
              <form
                onSubmit={handleSubscribe}
                className="flex items-stretch mb-4"
              >
                <input
                  type="email"
                  placeholder="Your Email Address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                  className="flex-1 bg-transparent border border-gray-600 text-xs sm:text-[13px] px-3 py-2 text-gray-200 placeholder-gray-500 rounded-l-full outline-none focus:border-gray-400 transition-colors disabled:opacity-50"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="px-3 sm:px-4 text-xs sm:text-[13px] font-semibold bg-[#fbbf24] text-black rounded-r-full hover:bg-[#f59e0b] transition-colors disabled:opacity-50 disabled:cursor-not-allowed min-w-[80px] flex items-center justify-center"
                >
                  {loading ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    "Subscribe"
                  )}
                </button>
              </form>

              {/* Contact Info */}
              <div className="space-y-2">
                <a 
                  href="mailto:marketing@acasa.ae"
                  className="flex items-center gap-2 text-[11px] sm:text-[12px] text-gray-400 hover:text-gray-300 transition-colors"
                >
                  <Mail size={13} className="flex-shrink-0" />
                  <span>marketing@acasa.ae</span>
                </a>
                
                <div className="flex items-start gap-2 text-[11px] sm:text-[12px] text-gray-400">
                  <MapPin size={13} className="mt-[2px] flex-shrink-0" />
                  <address className="not-italic leading-relaxed">
                    RNA RESOURCES BUILDING
                    <br />
                    Al Quoz Third 104-B – Dubai
                  </address>
                </div>
              </div>
            </div>
          </div>

          {/* ═══════════════════════════════════════════════════════
              DIVIDER
              ═══════════════════════════════════════════════════════ */}
          <div className="border-t border-gray-700 my-6 sm:my-8" />

          {/* ═══════════════════════════════════════════════════════
              BOTTOM SECTION - COPYRIGHT & LEGAL LINKS
              ═══════════════════════════════════════════════════════ */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 text-[10px] sm:text-[11px] text-gray-500">
            <p className="text-center sm:text-left">
              Copyright © {new Date().getFullYear()} Acasa. All rights reserved.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
              <a 
                href="/terms" 
                className="hover:text-gray-300 transition-colors whitespace-nowrap"
              >
                Terms &amp; Conditions
              </a>
              <a 
                href="/privacy" 
                className="hover:text-gray-300 transition-colors whitespace-nowrap"
              >
                Privacy Policy
              </a>
              <a 
                href="/sitemap" 
                className="hover:text-gray-300 transition-colors whitespace-nowrap"
              >
                Sitemap
              </a>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}