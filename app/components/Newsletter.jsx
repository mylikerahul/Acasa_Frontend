"use client";

import { useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { Loader2 } from "lucide-react";

export default function Newsletter() {
  const [email, setEmail] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubscribe = async (e) => {
    e.preventDefault();

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim() || !emailRegex.test(email)) {
      return toast.error("Please enter a valid email address");
    }

    if (!acceptedTerms) {
      return toast.error("Please accept the Terms & Conditions");
    }

    setLoading(true);

    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/api/v1/subscribe`,
        { email },
        { withCredentials: true }
      );

      if (response.data.success) {
        toast.success("Successfully subscribed! Check your email.");
        setEmail("");
        setAcceptedTerms(false);
      } else {
        toast.error(response.data.message || "Subscription failed");
      }
    } catch (error) {
      const errorMessage = error?.response?.data?.message || "Failed to subscribe. Please try again.";
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="bg-white py-10 sm:py-12 md:py-16 px-4 sm:px-6 md:px-8 border-t border-gray-100">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 sm:gap-8">
        
        {/* ═══════════════════════════════════════════════════════
            LEFT SIDE: TEXT CONTENT
            ═══════════════════════════════════════════════════════ */}
        <div className="w-full lg:w-1/2">
          {/* Title - Responsive Font Sizes */}
          <h2 className="text-lg sm:text-xl md:text-2xl font-serif font-bold uppercase tracking-wide text-black mb-2 sm:mb-3">
            Subscribe to our Newsletter
          </h2>
          
          {/* Description - Responsive Font Sizes */}
          <p className="text-gray-500 text-base sm:text-lg md:text-xl font-light leading-relaxed">
            Stay up to date with the latest news and updates
          </p>
        </div>

        {/* ═══════════════════════════════════════════════════════
            RIGHT SIDE: SUBSCRIPTION FORM
            ═══════════════════════════════════════════════════════ */}
        <form onSubmit={handleSubscribe} className="w-full lg:w-1/2">
          
          {/* ───────────────────────────────────────────────────
              INPUT & BUTTON ROW
              ─────────────────────────────────────────────────── */}
          <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3 mb-3">
            {/* Email Input */}
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              className="w-full px-3.5 sm:px-4 py-2.5 sm:py-3 border border-gray-300 rounded-md text-sm sm:text-base text-gray-800 
                placeholder:text-gray-400 
                focus:outline-none focus:border-black focus:ring-1 focus:ring-black 
                disabled:opacity-50 disabled:cursor-not-allowed 
                transition-all"
              aria-label="Email address"
              required
            />
            
            {/* Subscribe Button */}
            <button
              type="submit"
              disabled={loading}
              className="bg-black text-white px-6 sm:px-8 py-2.5 sm:py-3 rounded-full text-sm font-medium 
                hover:bg-gray-800 active:scale-95
                disabled:opacity-70 disabled:cursor-not-allowed 
                transition-all min-w-[110px] sm:min-w-[120px] 
                flex justify-center items-center whitespace-nowrap"
              aria-label="Subscribe to newsletter"
            >
              {loading ? (
                <Loader2 size={18} className="animate-spin" aria-hidden="true" />
              ) : (
                "Subscribe"
              )}
            </button>
          </div>

          {/* ───────────────────────────────────────────────────
              TERMS & CONDITIONS CHECKBOX
              ─────────────────────────────────────────────────── */}
          <div className="flex items-start gap-2">
            {/* Checkbox Input */}
            <input
              id="terms-checkbox"
              type="checkbox"
              checked={acceptedTerms}
              onChange={(e) => setAcceptedTerms(e.target.checked)}
              className="mt-0.5 sm:mt-1 w-4 h-4 border-gray-300 rounded cursor-pointer accent-black flex-shrink-0"
              aria-label="Accept terms and conditions"
              required
            />
            
            {/* Checkbox Label */}
            <label 
              htmlFor="terms-checkbox" 
              className="text-xs sm:text-sm text-gray-600 cursor-pointer select-none leading-relaxed"
            >
              I accept all the{" "}
              <a 
                href="/terms" 
                className="underline hover:text-black transition-colors"
                target="_blank"
                rel="noopener noreferrer"
              >
                Terms & Conditions
              </a>
              {" "}and{" "}
              <a 
                href="/privacy" 
                className="underline hover:text-black transition-colors"
                target="_blank"
                rel="noopener noreferrer"
              >
                Privacy Policy
              </a>
            </label>
          </div>
          
        </form>
      </div>
    </section>
  );
}