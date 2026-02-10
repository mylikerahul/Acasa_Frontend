"use client";

import { useEffect } from "react";

const StickyMobileFooter = () => {
  useEffect(() => {
    // Mobile check
    if (window.innerWidth >= 768) {
      console.log("❌ Desktop view - skipping footer");
      return;
    }

    console.log("🔥 Mounting mobile footer...");

    // Remove any existing sticky footers
    document.querySelectorAll('[id*="sticky-footer"]').forEach(el => {
      el.remove();
      console.log("🗑️ Removed old footer");
    });

    // Create footer element
    const footer = document.createElement('div');
    footer.id = 'sticky-mobile-footer-v2';
    
    footer.innerHTML = `
      <div style="
        display: flex; 
        justify-content: space-around; 
        align-items: center;
        padding: 14px 8px;
        background: white;
        border-top: 1px solid #e5e7eb;
        box-shadow: 0 -2px 10px rgba(0,0,0,0.1);
      ">
        
        <!-- HOME -->
        <a href="/" style="
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
          text-decoration: none;
          color: inherit;
        ">
          <div style="
            width: 48px;
            height: 48px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 50%;
            background: #f3f4f6;
          ">
            <svg width="22" height="22" fill="#374151" viewBox="0 0 20 20">
              <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z"></path>
            </svg>
          </div>
          <span style="font-size: 10px; color: #6b7280; font-weight: 500;">Home</span>
        </a>

        <!-- CALL -->
        <a href="tel:+971501234567" style="
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
          text-decoration: none;
          color: inherit;
        ">
          <div style="
            width: 48px;
            height: 48px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 50%;
            background: #dbeafe;
          ">
            <svg width="22" height="22" fill="#2563eb" viewBox="0 0 20 20">
              <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z"></path>
            </svg>
          </div>
          <span style="font-size: 10px; color: #2563eb; font-weight: 500;">Call</span>
        </a>

        <!-- WHATSAPP -->
        <a href="https://wa.me/971501234567" target="_blank" rel="noopener noreferrer" style="
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 2px;
          text-decoration: none;
          color: inherit;
          margin-top: -18px;
        ">
          <div style="
            width: 58px;
            height: 58px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 50%;
            background: linear-gradient(135deg, #25D366 0%, #128C7E 100%);
            box-shadow: 0 4px 12px rgba(37, 211, 102, 0.4);
          ">
            <svg width="30" height="30" fill="white" viewBox="0 0 24 24">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
            </svg>
          </div>
          <span style="font-size: 10px; color: #128C7E; font-weight: 600; margin-top: 2px;">WhatsApp</span>
        </a>
        
      </div>
    `;

    // Apply fixed positioning
    footer.style.cssText = `
      position: fixed !important;
      bottom: 0 !important;
      left: 0 !important;
      right: 0 !important;
      width: 100% !important;
      z-index: 999999 !important;
      margin: 0 !important;
      padding: 0 !important;
      box-sizing: border-box !important;
    `;

    // Append to body
    document.body.appendChild(footer);
    console.log("✅ Footer mounted successfully");

    // Verify position
    setTimeout(() => {
      const rect = footer.getBoundingClientRect();
      console.log(`📍 Footer position: top=${Math.round(rect.top)}, bottom=${Math.round(rect.bottom)}, viewport=${window.innerHeight}`);
    }, 300);

    // Add padding to body for content
    document.body.style.paddingBottom = '90px';

    // Cleanup on unmount
    return () => {
      footer.remove();
      document.body.style.paddingBottom = '0';
      console.log("🗑️ Footer unmounted");
    };
  }, []);

  return null;
};

export default StickyMobileFooter;