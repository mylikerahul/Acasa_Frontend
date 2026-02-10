"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";

const GUIDES = [
  {
    id: "buyer",
    title: "Buyer Guide",
    description: "Complete guide for property buyers in Dubai",
    image: "https://images.pexels.com/photos/2089698/pexels-photo-2089698.jpeg",
    href: "/buyer-guide",
  },
  {
    id: "seller",
    title: "Seller Guide",
    description: "Essential tips for selling your property",
    image: "https://images.pexels.com/photos/275484/pexels-photo-275484.jpeg",
    href: "/seller-guide",
  },
];

export default function BuyerSellerGuide() {
  const router = useRouter();

  const handleClick = useCallback(
    (href) => {
      if (!href) return;
      router.push(href);
    },
    [router]
  );

  const handleKeyDown = useCallback(
    (e, href) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        handleClick(href);
      }
    },
    [handleClick]
  );

  return (
    <section
      className="bg-gradient-to-r from-white via-white to-[#ffe9c4] py-8 sm:py-10 md:py-12 px-4 sm:px-6 md:px-8 lg:px-10"
      aria-label="Buyer and seller guides"
    >
      <div className="max-w-7xl mx-auto">
        {/* Optional Section Header */}
        <div className="mb-6 sm:mb-8 text-center md:text-left">
          <h2 className="text-[10px] sm:text-xs md:text-sm font-semibold tracking-[0.2em] sm:tracking-[0.25em] uppercase text-black mb-2">
            Expert Guides
          </h2>
          <p className="text-sm sm:text-base text-gray-600">
            Everything you need to know about buying and selling in Dubai
          </p>
        </div>

        {/* Grid Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 md:gap-6">
          {GUIDES.map((guide) => (
            <article
              key={guide.id}
              onClick={() => handleClick(guide.href)}
              onKeyDown={(e) => handleKeyDown(e, guide.href)}
              role="button"
              tabIndex={0}
              aria-label={`View ${guide.title}`}
              className="group flex items-center bg-white rounded-2xl sm:rounded-3xl shadow-sm 
                overflow-hidden cursor-pointer transition-all duration-200 
                hover:shadow-md hover:-translate-y-1 active:scale-[0.98]
                focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2"
            >
              {/* ═══════════════════════════════════════════════════
                  LEFT SIDE: IMAGE
                  ═══════════════════════════════════════════════════ */}
              <div className="relative w-32 sm:w-40 md:w-48 lg:w-56 h-20 sm:h-24 md:h-28 lg:h-32 flex-shrink-0">
                <Image
                  src={guide.image}
                  alt={guide.title}
                  fill
                  sizes="(max-width: 640px) 128px, (max-width: 768px) 160px, (max-width: 1024px) 192px, 224px"
                  className="object-cover"
                  quality={80}
                  priority={false}
                  loading="lazy"
                  placeholder="blur"
                  blurDataURL="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mN8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg=="
                />

                {/* Hover Overlay */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-200" />
              </div>

              {/* ═══════════════════════════════════════════════════
                  RIGHT SIDE: TEXT CONTENT
                  ═══════════════════════════════════════════════════ */}
              <div className="flex-1 px-4 sm:px-5 md:px-6 lg:px-7 py-3 sm:py-4">
                {/* Title */}
                <h3 className="text-sm sm:text-base md:text-lg font-semibold text-black mb-1 sm:mb-1.5 group-hover:text-[#6b5cff] transition-colors">
                  {guide.title}
                </h3>

                {/* Description - Hidden on very small screens */}
                <p className="hidden sm:block text-xs md:text-sm text-gray-600 mb-2 line-clamp-1">
                  {guide.description}
                </p>

                {/* CTA Button */}
                <button
                  type="button"
                  className="inline-flex items-center gap-1 text-xs sm:text-sm text-[#6b5cff] 
                    hover:text-[#5a4ce6] transition-colors group-hover:gap-2"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleClick(guide.href);
                  }}
                  aria-label={`View ${guide.title}`}
                >
                  <span className="font-medium">View more</span>
                  <ArrowUpRight 
                    size={14} 
                    className="sm:w-4 sm:h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" 
                    aria-hidden="true" 
                  />
                </button>
              </div>
            </article>
          ))}
        </div>

        {/* Optional Footer CTA */}
        <div className="mt-8 sm:mt-10 text-center">
          <p className="text-xs sm:text-sm text-gray-600 mb-3">
            Need personalized assistance?
          </p>
          <button
            onClick={() => router.push('/contact')}
            className="inline-flex items-center justify-center px-6 sm:px-8 py-2 sm:py-2.5 
              text-xs sm:text-sm font-medium bg-[#6b5cff] text-white rounded-full 
              hover:bg-[#5a4ce6] transition-colors 
              focus:outline-none focus:ring-2 focus:ring-[#6b5cff] focus:ring-offset-2"
          >
            Talk to an Expert
          </button>
        </div>
      </div>
    </section>
  );
}