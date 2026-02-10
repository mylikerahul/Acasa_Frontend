"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export default function MobileBottomNav() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    // Screen size check karne ka logic
    const checkScreenSize = () => {
      // 768px standard mobile breakpoint hai
      if (window.innerWidth < 768) {
        setIsMobile(true);
      } else {
        setIsMobile(false);
      }
    };

    // Initial check jab component load ho
    checkScreenSize();

    // Resize listener (agar user browser chota/bada kare to update ho)
    window.addEventListener("resize", checkScreenSize);

    // Cleanup function
    return () => window.removeEventListener("resize", checkScreenSize);
  }, []);

  // AGAR MOBILE NAHI HAI, TO KUCH RETURN MAT KARO (Null)
  // Isse PC par ye code execute hi nahi hoga
  if (!isMobile) return null;

  return (
    <>
      {/* --- FLOATING CHAT BUTTON (Solid & Bright) --- */}
      <div 
        // md:hidden ab zaroori nahi hai kyunki hum JS se rok rahe hain, 
        // par safety ke liye rehne diya hai.
        className="md:hidden"
        style={{
          position: 'fixed',
          bottom: '90px',
          right: '20px',
          zIndex: 99999
        }}
      >
        <button className="bg-blue-600 text-white p-0 rounded-full shadow-[0_4px_14px_rgba(37,99,235,0.4)] flex items-center justify-center w-14 h-14 active:scale-95 transition-transform">
          {/* Filled Message Icon */}
          <svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 24 24" fill="currentColor" stroke="none">
            <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/>
          </svg>
        </button>
      </div>

      {/* --- BOTTOM NAVIGATION BAR --- */}
      <div 
        className="md:hidden bg-white border-t border-gray-100"
        style={{
          position: 'fixed',
          bottom: '0',
          left: '0',
          right: '0',
          height: '70px',
          zIndex: 99999,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          paddingBottom: 'safe-area-inset-bottom', // iPhone X+ safe area
          boxShadow: '0 -4px 20px rgba(0,0,0,0.08)'
        }}
      >
        <div className="flex justify-around items-center w-full max-w-md px-6">
          
          {/* HOME LINK (Solid Blue) */}
          <Link href="/" className="flex flex-col items-center justify-center w-full">
            <div className="text-blue-600 mb-1">
              {/* Solid Home Icon */}
              <svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 24 24" fill="currentColor" stroke="none">
                <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/>
              </svg>
            </div>
            <span className="text-[11px] font-bold text-gray-700">Home</span>
          </Link>

          {/* WHATSAPP LINK (Solid Green) */}
          <a 
            href="https://wa.me/1234567890" 
            target="_blank" 
            rel="noopener noreferrer" 
            className="flex flex-col items-center justify-center w-full"
          >
            <div className="text-green-500 mb-1">
              {/* Solid WhatsApp Icon */}
              <svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 24 24" fill="currentColor" stroke="none">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
              </svg>
            </div>
            <span className="text-[11px] font-bold text-gray-700">Chat</span>
          </a>

          {/* CALL LINK (Solid Dark) */}
          <a href="tel:+919876543210" className="flex flex-col items-center justify-center w-full">
            <div className="text-gray-900 mb-1">
              {/* Solid Phone Icon */}
              <svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 24 24" fill="currentColor" stroke="none">
                 <path d="M20.01 15.38c-1.23 0-2.42-.2-3.53-.56-.35-.12-.74-.03-1.01.24l-2.2 2.2c-3.23-1.61-5.81-4.19-7.41-7.41l2.2-2.2c.27-.27.35-.66.24-1.01-.36-1.11-.56-2.3-.56-3.53 0-.54-.45-.99-.99-.99H4.19C3.65 2.01 3 2.45 3 3.01 3 12.41 10.59 20 20 20c.55 0 .99-.45.99-.99v-2.64c0-.54-.45-.99-.99-.99z"/>
              </svg>
            </div>
            <span className="text-[11px] font-bold text-gray-700">Call</span>
          </a>

        </div>
      </div>
    </>
  );
}