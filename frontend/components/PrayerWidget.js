'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';

export default function PrayerWidget() {
  const [mounted, setMounted] = useState(false);
  const [isFooterVisible, setIsFooterVisible] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [preloaderDone, setPreloaderDone] = useState(false);

  // Mount + footer visibility
  useEffect(() => {
    setMounted(true);
    const footerElement = document.querySelector('footer');
    if (footerElement) {
      const observer = new IntersectionObserver(
        ([entry]) => setIsFooterVisible(entry.isIntersecting),
        { root: null, threshold: 0.1 }
      );
      observer.observe(footerElement);
      return () => observer.disconnect();
    }
  }, []);

  // Wait for preloader before showing
  useEffect(() => {
    if (window.__preloaderDone) {
      setPreloaderDone(true);
      return;
    }
    const handler = () => setPreloaderDone(true);
    window.addEventListener('preloader-complete', handler);
    return () => window.removeEventListener('preloader-complete', handler);
  }, []);

  // Listen for mobile nav open/close
  useEffect(() => {
    const handler = (e) => {
      setIsMobileNavOpen(e.detail.open);
    };
    window.addEventListener('mobilemenu', handler);
    return () => window.removeEventListener('mobilemenu', handler);
  }, []);

  return (
    <>
      <style>{`
        .prayer-widget-wrapper {
          position: fixed;
          bottom: 110px; /* Above chatbot which is at 30px + 65px */
          right: 30px;
          z-index: 2000001; /* Just below chatbot window if it opens, but above everything else */
          transition: opacity 0.3s ease, visibility 0.3s ease;
          display: flex;
          flex-direction: column;
          align-items: flex-end;
        }
        .prayer-widget-wrapper.hidden-footer {
          opacity: 0;
          visibility: hidden;
          pointer-events: none;
        }
        .prayer-widget-btn {
          width: 65px;
          height: 65px;
          border-radius: 50%;
          background-color: #991b1b;
          border: none;
          box-shadow: 0 8px 30px rgba(0,0,0,0.15);
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          padding: 0;
          color: white;
          overflow: hidden;
        }
        .prayer-widget-btn:hover { 
          transform: scale(1.05); 
          background-color: #b91c1c;
        }

        @media (max-width: 768px) {
          .prayer-widget-wrapper {
            bottom: 80px; /* Above chatbot which is at 16px + 54px */
            right: 16px;
          }
          .prayer-widget-btn {
            width: 54px;
            height: 54px;
          }
        }

        @media (max-width: 375px) {
          .prayer-widget-btn {
            width: 50px;
            height: 50px;
          }
        }
      `}</style>

      {mounted && preloaderDone && typeof window !== 'undefined'
        ? createPortal(
          <div className={`prayer-widget-wrapper ${isFooterVisible ? 'hidden-footer' : ''} ${isMobileNavOpen ? 'hidden-footer' : ''}`}>
            <Link href="/prayer#prayer-request" aria-label="Submit Prayer Request">
              <button
                title="Need prayer request?"
                className="prayer-widget-btn"
              >
                <img
                  src="/prayer_request_icon.png"
                  alt="Prayer Request"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </button>
            </Link>
          </div>,
          document.body
        )
        : null}
    </>
  );
}
