'use client';

import { useState, useEffect } from 'react';

export default function PrivacyBanner() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Check if the user has already consented
    const hasConsented = localStorage.getItem('dpdp_consent');
    if (!hasConsented) {
      setIsVisible(true);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem('dpdp_consent', 'true');
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div style={{
      position: 'fixed',
      bottom: '16px',
      left: '16px',
      maxWidth: 'calc(100% - 100px)',
      backgroundColor: 'rgba(0, 0, 0, 0.9)',
      color: 'white',
      padding: '1rem',
      display: 'flex',
      flexDirection: 'column',
      gap: '10px',
      alignItems: 'flex-start',
      zIndex: 9999,
      boxShadow: '0 4px 15px rgba(0,0,0,0.5)',
      borderRadius: '12px'
    }}>
      <p style={{ margin: 0, fontSize: '0.9rem', lineHeight: '1.4' }}>
        We value your privacy. We don't collect personal data unnecessarily. By continuing to use our site, you agree to our <a href="/privacy-policy" style={{ textDecoration: 'underline', color: '#4da6ff' }}>Privacy Policy</a>.
      </p>
      <button 
        onClick={handleAccept} 
        style={{
          padding: '0.5rem 1rem',
          backgroundColor: '#4da6ff',
          color: 'white',
          border: 'none',
          borderRadius: '6px',
          cursor: 'pointer',
          fontWeight: 'bold',
          alignSelf: 'flex-end'
        }}
      >
        Got it
      </button>
    </div>
  );
}
