import React, { useState } from 'react';
import { MapPin, Bell, ChevronDown, Sparkles, User } from 'lucide-react';
import { usePamwill } from '../../state/store';
import { INDIAN_CITIES } from '../../data/indianCities';

export const ClientHeader: React.FC = () => {
  const { user, setAuthModalOpen, setAuthMode, setAuthTargetRole, setActiveClientTab } = usePamwill();

  return (
    <header style={{
      padding: '16px 20px 12px 20px',
      backgroundColor: 'var(--bg-primary)',
      borderBottom: '1px solid var(--border-hairline)',
      position: 'sticky',
      top: 0,
      zIndex: 50,
      backdropFilter: 'blur(8px)',
      background: 'rgba(250, 248, 245, 0.95)'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        {/* Brand Logo & Tagline */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <img 
            src="/assets/pamwill-icon.png" 
            alt="PamWill Icon" 
            style={{ width: '36px', height: '36px', borderRadius: '50%', border: '1px solid var(--border-hairline)' }} 
          />
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ 
                fontFamily: 'var(--font-serif)', 
                fontSize: '20px', 
                fontWeight: 600, 
                letterSpacing: '-0.02em', 
                color: 'var(--text-primary)' 
              }}>
                Pamwill
              </span>
              <span style={{ 
                fontSize: '9px', 
                fontWeight: 700, 
                backgroundColor: 'var(--accent-gold-light)', 
                color: 'var(--accent-gold-hover)', 
                padding: '2px 6px', 
                borderRadius: '4px',
                letterSpacing: '0.05em'
              }}>
                BOUTIQUE
              </span>
            </div>
            <p style={{ fontSize: '10px', color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              Wellness Comes Home
            </p>
          </div>
        </div>

        {/* Right Actions: User Profile / Login Trigger */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>

          {/* User Profile / Login Trigger */}
          <button
            onClick={() => {
              if (user.isAuthenticated) {
                // When logged in, navigate straight to Profile tab!
                setActiveClientTab('profile');
              } else {
                setAuthTargetRole('client');
                setAuthMode('login');
                setAuthModalOpen(true);
              }
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '4px 10px',
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-hairline)',
              borderRadius: 'var(--radius-pill)',
              cursor: 'pointer',
              fontSize: '11px',
              fontWeight: 600,
              color: 'var(--text-primary)'
            }}
            title={user.isAuthenticated ? "View My Profile & Settings" : "Click to sign in with Google or Phone OTP"}
          >
            {user.isAuthenticated && user.avatarUrl ? (
              <div style={{
                width: '22px',
                height: '22px',
                minWidth: '22px',
                minHeight: '22px',
                borderRadius: '50%',
                overflow: 'hidden',
                border: '1.5px solid var(--accent-gold)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>
                <img 
                  src={user.avatarUrl} 
                  alt={user.name} 
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} 
                />
              </div>
            ) : user.isAuthenticated ? (
              <div style={{
                width: '22px',
                height: '22px',
                minWidth: '22px',
                minHeight: '22px',
                borderRadius: '50%',
                backgroundColor: 'var(--accent-gold-light)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '10px',
                fontWeight: 700,
                color: 'var(--accent-gold-hover)',
                flexShrink: 0
              }}>
                {user.name.charAt(0)}
              </div>
            ) : (
              <User size={13} color="var(--accent-gold)" />
            )}
            <span style={{ maxWidth: '75px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {user.isAuthenticated ? user.name.split(' ')[0] : 'Sign In'}
            </span>
          </button>
        </div>
      </div>

    </header>
  );
};
