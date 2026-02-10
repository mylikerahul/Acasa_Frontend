"use client";

import Image from "next/image";

export default function ExpertAdvice() {
  return (
    <section className="bg-[#f5f5f5] px-4 sm:px-6 md:px-8 lg:px-10 py-8 sm:py-10 md:py-12">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-0">
          
          {/* ═══════════════════════════════════════════════════════
              LEFT SIDE: TEXT CONTENT
              ═══════════════════════════════════════════════════════ */}
          <div className="flex items-center py-6 sm:py-8 md:py-10 pr-0 md:pr-8 lg:pr-10">
            <div className="w-full">
              {/* Heading */}
              <h2 className="text-[10px] sm:text-xs md:text-sm font-semibold tracking-[0.2em] sm:tracking-[0.25em] uppercase text-black mb-3 sm:mb-4">
                Want Advice from Our Experts?
              </h2>
              
              {/* Description */}
              <p className="text-sm sm:text-base md:text-[15px] text-gray-700 leading-relaxed max-w-xl">
                Operating from Dubai, one of the world&apos;s most dynamic cities
                for real estate, we have the expertise and contacts to source
                those properties.
              </p>

              {/* Optional CTA Button */}
              <button className="mt-6 sm:mt-8 inline-flex items-center justify-center px-6 sm:px-8 py-2.5 sm:py-3 text-xs sm:text-sm font-medium bg-black text-white rounded-full hover:bg-gray-800 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2">
                Get Expert Advice
              </button>
            </div>
          </div>

          {/* ═══════════════════════════════════════════════════════
              RIGHT SIDE: IMAGE
              ═══════════════════════════════════════════════════════ */}
          <div className="relative h-48 sm:h-56 md:h-72 lg:h-80 w-full overflow-hidden rounded-lg md:rounded-none">
            <Image
              src="https://images.unsplash.com/photo-1554995207-c18c203602cb?auto=format&fit=crop&w=1600&q=80"
              alt="Modern office workspace"
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
              quality={80}
              priority={false}
              loading="lazy"
              placeholder="blur"
              blurDataURL="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mN8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg=="
            />

            {/* Optional Overlay for Better Text Contrast */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent md:hidden" />
          </div>
        </div>
      </div>
    </section>
  );
}