import React, { useState } from 'react';
import { 
  Crown, Coins, MapPin, Calendar, FileText, Tag, 
  Headphones, MessageSquare, Info, Shield, RefreshCw, 
  LogOut, ChevronRight, Edit3, Camera, ShieldCheck,
  LogIn, UserPlus, Sparkles, Lock
} from 'lucide-react';
import { usePamwill } from '../../state/store';
import { ClientLocationModal } from '../components/ClientLocationModal';

export const ClientProfileView: React.FC = () => {
  const { 
    user, 
    updateUser, 
    bookings, 
    setClientSubRoute, 
    logout,
    setAuthModalOpen,
    setAuthMode,
    setAuthTargetRole,
    selectedCity
  } = usePamwill();

  const isClientLoggedIn = Boolean(user && user.isAuthenticated && user.id !== 'guest');

  const handleOpenAuth = (mode: 'login' | 'register' = 'login') => {
    setAuthTargetRole('client');
    setAuthMode(mode);
    setAuthModalOpen(true);
  };

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [signOutModalOpen, setSignOutModalOpen] = useState(false);
  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [editName, setEditName] = useState(user?.name || 'Valued Patron');
  const [editPhone, setEditPhone] = useState(user?.phone || '+91 98765 43210');
  const [editAddress, setEditAddress] = useState(user?.address || '');
  const [editCity, setEditCity] = useState(user?.city || selectedCity || 'Bangalore');

  const credits = user?.membershipCredits || 0;
  const myBookings = isClientLoggedIn
    ? bookings.filter(b => 
        (user.id && b.customerId === user.id) || 
        (user.email && (b.customerId === user.email || (b as any).customerEmail === user.email)) ||
        (user.phone && b.customerPhone && b.customerPhone === user.phone) ||
        (user.name && b.customerName && b.customerName.toLowerCase() === user.name.toLowerCase())
      )
    : [];

  const activeBookingsCount = myBookings.filter(b =>
    ['Accepted', 'On the Way', 'Arrived', 'Service Started'].includes(b.status)
  ).length;

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateUser({ name: editName, phone: editPhone, address: editAddress, city: editCity });
    setEditModalOpen(false);
  };

  const handleConfirmSignOut = async () => {
    setSignOutModalOpen(false);
    await logout();
  };

  return (
    <div className="client-profile-container" style={{
      width: '100%',
      maxWidth: '100%',
      margin: '0 auto',
      padding: '24px 32px 40px',
      backgroundColor: '#FAF8F5',
      minHeight: '100%',
      boxSizing: 'border-box'
    }}>
      {/* Top Header */}
      <div style={{
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        marginBottom: '24px'
      }}>
        <div>
          <div style={{
            fontSize: '10px',
            fontWeight: 800,
            color: '#A9812F',
            letterSpacing: '1px',
            textTransform: 'uppercase'
          }}>
            SANCTUARY CONCIERGE
          </div>
          <h1 style={{
            fontSize: '28px',
            fontWeight: 800,
            color: '#1F1B16',
            margin: '2px 0 0 0',
            fontFamily: 'var(--font-sans)',
            letterSpacing: '-0.5px'
          }}>
            Patron Profile
          </h1>
        </div>

        {isClientLoggedIn ? (
          <button
            onClick={() => setEditModalOpen(true)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              backgroundColor: '#FFFFFF',
              border: '1px solid #E4DDD2',
              padding: '7px 14px',
              borderRadius: '20px',
              fontSize: '12px',
              fontWeight: 700,
              color: '#A9812F',
              cursor: 'pointer',
              boxShadow: '0 2px 6px rgba(31, 27, 22, 0.04)'
            }}
          >
            <Edit3 size={14} color="#A9812F" />
            <span>Edit Profile</span>
          </button>
        ) : (
          <button
            onClick={() => handleOpenAuth('login')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              backgroundColor: '#A9812F',
              border: 'none',
              padding: '8px 18px',
              borderRadius: '20px',
              fontSize: '13px',
              fontWeight: 700,
              color: '#FFFFFF',
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(169, 129, 47, 0.25)',
              transition: 'all 0.15s ease'
            }}
          >
            <LogIn size={14} color="#FFFFFF" />
            <span>Sign In / Join</span>
          </button>
        )}
      </div>

      {/* Primary Active Sanctuary Location Card */}
      <div style={{
        backgroundColor: '#FFFFFF',
        borderRadius: '20px',
        border: '1px solid #E4DDD2',
        padding: '20px 24px',
        marginBottom: '24px',
        boxShadow: '0 4px 16px rgba(31, 27, 22, 0.04)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', minWidth: '240px', flex: 1 }}>
          <div style={{
            width: '50px',
            height: '50px',
            borderRadius: '16px',
            backgroundColor: '#F7EEDD',
            border: '1.5px solid #A9812F',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}>
            <MapPin size={24} color="#A9812F" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px', flexWrap: 'wrap' }}>
              <span style={{
                fontSize: '10px',
                fontWeight: 800,
                color: '#A9812F',
                letterSpacing: '0.8px',
                textTransform: 'uppercase'
              }}>
                PRIMARY SANCTUARY LOCATION
              </span>
              <span style={{
                backgroundColor: '#F7EEDD',
                color: '#A9812F',
                fontSize: '11px',
                fontWeight: 800,
                padding: '2px 10px',
                borderRadius: '10px',
                border: '1px solid rgba(169, 129, 47, 0.2)'
              }}>
                📍 {user?.city || selectedCity || 'Bangalore'}
              </span>
            </div>
            <div style={{ fontSize: '15px', fontWeight: 800, color: '#1F1B16', lineHeight: 1.3 }}>
              {user?.address ? user.address : `Active in ${user?.city || selectedCity || 'Bangalore'} – Set primary address for rapid therapist arrival`}
            </div>
            <div style={{ fontSize: '12px', color: '#6B6259', marginTop: '3px' }}>
              Used for door-to-door luxury therapist dispatch, real-time arrival estimates & sanctuary booking.
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setLocationModalOpen(true)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: '#1F1B16',
            color: '#FFFFFF',
            border: 'none',
            padding: '10px 20px',
            borderRadius: '14px',
            fontSize: '13px',
            fontWeight: 700,
            cursor: 'pointer',
            transition: 'all 0.15s ease',
            boxShadow: '0 4px 12px rgba(31, 27, 22, 0.12)',
            whiteSpace: 'nowrap'
          }}
        >
          <MapPin size={15} color="#A9812F" />
          <span>Change Location</span>
        </button>
      </div>

      {/* Responsive 2-Column Grid for Desktop */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 460px), 1fr))',
        gap: '24px',
        alignItems: 'start'
      }}>
        {/* Left Column: Hero Patron Card, Membership, Reservations */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
          {/* Hero Patron Card (Logged In) OR Sanctuary Guest Invitation Card */}
          {isClientLoggedIn ? (
            <div style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '20px',
              border: '1px solid #E4DDD2',
              boxShadow: '0 4px 16px rgba(31, 27, 22, 0.04)',
              overflow: 'hidden'
            }}>
              {/* Gold top bar */}
              <div style={{ height: '4px', backgroundColor: '#A9812F' }} />

              <div style={{ padding: '20px' }}>
                {/* Top row: Avatar + Info */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '18px' }}>
                  <div style={{ position: 'relative' }}>
                    <div style={{
                      width: '64px',
                      height: '64px',
                      borderRadius: '50%',
                      backgroundColor: '#F7EEDD',
                      border: '2px solid #A9812F',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      overflow: 'hidden'
                    }}>
                      {user?.avatarUrl ? (
                        <img src={user.avatarUrl} alt={user.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <span style={{ fontSize: '20px', fontWeight: 800, color: '#A9812F' }}>
                          {user?.name ? user.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase() : 'PW'}
                        </span>
                      )}
                    </div>
                    <div style={{
                      position: 'absolute',
                      bottom: 0,
                      right: 0,
                      width: '20px',
                      height: '20px',
                      borderRadius: '50%',
                      backgroundColor: '#A9812F',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: '1.5px solid #FFFFFF'
                    }}>
                      <Camera size={11} color="#FFFFFF" />
                    </div>
                  </div>

                  <div>
                    <div style={{ fontSize: '18px', fontWeight: 800, color: '#1F1B16' }}>
                      {user?.name || 'Valued Patron'}
                    </div>
                    <div style={{ fontSize: '12px', color: '#6B6259', marginTop: '2px' }}>
                      {user?.email || user?.phone || 'Sanctuary Patron'}
                    </div>
                    <div style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      backgroundColor: '#F7EEDD',
                      color: '#A9812F',
                      fontSize: '10px',
                      fontWeight: 800,
                      padding: '2px 8px',
                      borderRadius: '10px',
                      marginTop: '6px'
                    }}>
                      <span>🪪 PAMWILL PATRON</span>
                    </div>
                  </div>
                </div>

                {/* 4 Stat columns */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(4, 1fr)',
                  borderTop: '1px solid #F1ECE4',
                  paddingTop: '14px',
                  textAlign: 'center'
                }}>
                  <div style={{ borderRight: '1px solid #F1ECE4' }}>
                    <div style={{ fontSize: '18px', fontWeight: 800, color: '#1F1B16' }}>{myBookings.length}</div>
                    <div style={{ fontSize: '9px', fontWeight: 800, color: '#9A8F82', letterSpacing: '0.5px' }}>SESSIONS</div>
                  </div>
                  <div style={{ borderRight: '1px solid #F1ECE4' }}>
                    <div style={{ fontSize: '18px', fontWeight: 800, color: '#1F1B16' }}>🪙 0</div>
                    <div style={{ fontSize: '9px', fontWeight: 800, color: '#9A8F82', letterSpacing: '0.5px' }}>PAMCOINS</div>
                  </div>
                  <div style={{ borderRight: '1px solid #F1ECE4' }}>
                    <div style={{ fontSize: '18px', fontWeight: 800, color: '#1F1B16' }}>Standard</div>
                    <div style={{ fontSize: '9px', fontWeight: 800, color: '#9A8F82', letterSpacing: '0.5px' }}>TIER</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '18px', fontWeight: 800, color: '#4C6B4F' }}>Active</div>
                    <div style={{ fontSize: '9px', fontWeight: 800, color: '#9A8F82', letterSpacing: '0.5px' }}>SOS SAFETY</div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* Guest Sanctuary Invitation Card */
            <div style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '20px',
              border: '1px solid #E4DDD2',
              boxShadow: '0 4px 18px rgba(169, 129, 47, 0.08)',
              overflow: 'hidden',
              background: 'linear-gradient(180deg, #FFFFFF 0%, #FDFBF7 100%)'
            }}>
              {/* Gold gradient top accent */}
              <div style={{ height: '4px', background: 'linear-gradient(90deg, #A9812F, #DFBE82, #A9812F)' }} />

              <div style={{ padding: '24px 22px' }}>
                {/* Header Icon + Title */}
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px', marginBottom: '16px' }}>
                  <div style={{
                    width: '56px',
                    height: '56px',
                    borderRadius: '50%',
                    backgroundColor: '#F7EEDD',
                    border: '2px solid #A9812F',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    boxShadow: '0 4px 12px rgba(169, 129, 47, 0.15)'
                  }}>
                    <Crown size={28} color="#A9812F" />
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      backgroundColor: '#F7EEDD',
                      color: '#A9812F',
                      fontSize: '10px',
                      fontWeight: 800,
                      padding: '3px 9px',
                      borderRadius: '12px',
                      marginBottom: '6px',
                      letterSpacing: '0.5px'
                    }}>
                      <Sparkles size={11} color="#A9812F" />
                      <span>SANCTUARY PATRON ACCESS</span>
                    </div>
                    <h2 style={{
                      fontSize: '20px',
                      fontWeight: 800,
                      color: '#1F1B16',
                      margin: '0 0 4px 0',
                      lineHeight: 1.25,
                      letterSpacing: '-0.3px'
                    }}>
                      Welcome to Pamwill
                    </h2>
                    <p style={{
                      fontSize: '13px',
                      color: '#6B6259',
                      margin: 0,
                      lineHeight: 1.5
                    }}>
                      Sign in or create your profile to access doctor-led physiotherapy and boutique spa rituals, track verified therapists in real-time, and earn PamCoin cashback on every session.
                    </p>
                  </div>
                </div>

                {/* Primary Action Buttons */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                  gap: '10px',
                  marginBottom: '20px'
                }}>
                  <button
                    onClick={() => handleOpenAuth('login')}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      backgroundColor: '#A9812F',
                      color: '#FFFFFF',
                      border: 'none',
                      borderRadius: '12px',
                      padding: '12px 18px',
                      fontSize: '13px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      boxShadow: '0 4px 14px rgba(169, 129, 47, 0.28)',
                      transition: 'transform 0.12s ease'
                    }}
                  >
                    <LogIn size={15} color="#FFFFFF" />
                    <span>Sign In to Pamwill</span>
                  </button>

                  <button
                    onClick={() => handleOpenAuth('register')}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      backgroundColor: '#F7EEDD',
                      color: '#A9812F',
                      border: '1.5px solid rgba(169, 129, 47, 0.35)',
                      borderRadius: '12px',
                      padding: '12px 18px',
                      fontSize: '13px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      transition: 'all 0.12s ease'
                    }}
                  >
                    <UserPlus size={15} color="#A9812F" />
                    <span>Create Account</span>
                  </button>
                </div>

                {/* 4 Patron Privilege Pillars */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(4, 1fr)',
                  borderTop: '1px solid #F1ECE4',
                  paddingTop: '16px',
                  textAlign: 'center',
                  gap: '8px'
                }}>
                  <div style={{ borderRight: '1px solid #F1ECE4', paddingRight: '4px' }}>
                    <div style={{ fontSize: '15px', fontWeight: 800, color: '#A9812F' }}>🪙 10%</div>
                    <div style={{ fontSize: '9px', fontWeight: 800, color: '#9A8F82', letterSpacing: '0.5px', marginTop: '2px' }}>
                      PAMCOIN CASHBACK
                    </div>
                  </div>
                  <div style={{ borderRight: '1px solid #F1ECE4', paddingRight: '4px' }}>
                    <div style={{ fontSize: '15px', fontWeight: 800, color: '#1F1B16' }}>👑 4 Free</div>
                    <div style={{ fontSize: '9px', fontWeight: 800, color: '#9A8F82', letterSpacing: '0.5px', marginTop: '2px' }}>
                      MONTHLY RITUALS
                    </div>
                  </div>
                  <div style={{ borderRight: '1px solid #F1ECE4', paddingRight: '4px' }}>
                    <div style={{ fontSize: '15px', fontWeight: 800, color: '#1F1B16' }}>📍 1-Tap</div>
                    <div style={{ fontSize: '9px', fontWeight: 800, color: '#9A8F82', letterSpacing: '0.5px', marginTop: '2px' }}>
                      SAVED SUITES
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '15px', fontWeight: 800, color: '#4C6B4F' }}>🛡️ Verified</div>
                    <div style={{ fontSize: '9px', fontWeight: 800, color: '#9A8F82', letterSpacing: '0.5px', marginTop: '2px' }}>
                      CIDESCO SAFETY
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Section: SANCTUARY MEMBERSHIP */}
          <div>
            <div style={{
              fontSize: '11px',
              fontWeight: 800,
              color: '#6B6259',
              letterSpacing: '0.8px',
              textTransform: 'uppercase',
              marginBottom: '8px',
              paddingLeft: '4px'
            }}>
              SANCTUARY MEMBERSHIP
            </div>

            <div
              onClick={() => setClientSubRoute('membership')}
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '16px',
                border: '1.5px solid #A9812F',
                padding: '16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer',
                boxShadow: '0 4px 16px rgba(169, 129, 47, 0.08)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: '50%',
                  backgroundColor: '#F7EEDD',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#A9812F',
                  flexShrink: 0
                }}>
                  <Crown size={20} />
                </div>

                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '15px', fontWeight: 800, color: '#1F1B16' }}>
                      Sanctuary Membership
                    </span>
                    <span style={{
                      backgroundColor: '#F7EEDD',
                      color: '#A9812F',
                      fontSize: '10px',
                      fontWeight: 800,
                      padding: '2px 8px',
                      borderRadius: '10px'
                    }}>
                      {isClientLoggedIn ? `${credits} Credits` : 'Exclusive Plans'}
                    </span>
                  </div>
                  <div style={{ fontSize: '11px', color: '#6B6259', marginTop: '2px' }}>
                    Subscribe to Silver, Gold, or Platinum plans for complimentary Spa & Massage sessions
                  </div>
                </div>
              </div>

              <ChevronRight size={18} color="#9A8F82" />
            </div>
          </div>

          {/* Section: RESERVATIONS & STORE */}
          <div>
            <div style={{
              fontSize: '11px',
              fontWeight: 800,
              color: '#6B6259',
              letterSpacing: '0.8px',
              textTransform: 'uppercase',
              marginBottom: '8px',
              paddingLeft: '4px'
            }}>
              RESERVATIONS & STORE
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {/* PamCoin */}
              <div
                onClick={() => {
                  if (!isClientLoggedIn) {
                    handleOpenAuth('login');
                  } else {
                    setClientSubRoute('pamcoin');
                  }
                }}
                style={menuCardStyle}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div style={iconWrapStyle}><Coins size={18} color="#A9812F" /></div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={menuTitleStyle}>PamCoin</span>
                      <span style={{ backgroundColor: '#A9812F', color: '#FFFFFF', fontSize: '9px', fontWeight: 800, padding: '1px 5px', borderRadius: '4px' }}>
                        1 COIN = ₹1
                      </span>
                    </div>
                    <div style={menuSubStyle}>
                      {isClientLoggedIn 
                        ? 'Wallet balance & 1–10% cashback reward transaction details' 
                        : 'Sign in to access your wallet & claim 5–10% cashback'}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ backgroundColor: '#F7EEDD', color: '#A9812F', fontSize: '11px', fontWeight: 800, padding: '2px 8px', borderRadius: '10px' }}>
                    🪙 0
                  </span>
                  <ChevronRight size={16} color="#9A8F82" />
                </div>
              </div>

              {/* Saved Delivery Addresses */}
              <div
                onClick={() => {
                  if (!isClientLoggedIn) {
                    handleOpenAuth('login');
                  } else {
                    setClientSubRoute('addresses');
                  }
                }}
                style={menuCardStyle}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div style={iconWrapStyle}><MapPin size={18} color="#A9812F" /></div>
                  <div>
                    <div style={menuTitleStyle}>Saved Delivery Addresses</div>
                    <div style={menuSubStyle}>
                      {isClientLoggedIn 
                        ? (user?.address ? `${user.city || selectedCity}: ${user.address}` : 'Manage delivery destinations for sanctuary orders')
                        : 'Sign in to save and manage home & office destinations'}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setLocationModalOpen(true);
                    }}
                    style={{
                      backgroundColor: '#F7EEDD',
                      color: '#A9812F',
                      border: 'none',
                      fontSize: '11px',
                      fontWeight: 800,
                      padding: '4px 10px',
                      borderRadius: '8px',
                      cursor: 'pointer'
                    }}
                  >
                    Change
                  </button>
                  <ChevronRight size={16} color="#9A8F82" />
                </div>
              </div>

              {/* Booking History */}
              <div
                onClick={() => {
                  if (!isClientLoggedIn) {
                    handleOpenAuth('login');
                  } else {
                    setClientSubRoute('bookings');
                  }
                }}
                style={menuCardStyle}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div style={iconWrapStyle}><Calendar size={18} color="#A9812F" /></div>
                  <div>
                    <div style={menuTitleStyle}>Booking History</div>
                    <div style={menuSubStyle}>
                      {isClientLoggedIn 
                        ? 'Active sessions, past rituals, and rebooking' 
                        : 'Sign in to view real-time arrival and session history'}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  {isClientLoggedIn && activeBookingsCount > 0 && (
                    <span style={{ backgroundColor: '#EFF6FF', color: '#2563EB', fontSize: '11px', fontWeight: 800, padding: '2px 8px', borderRadius: '10px' }}>
                      {activeBookingsCount} Active
                    </span>
                  )}
                  <ChevronRight size={16} color="#9A8F82" />
                </div>
              </div>

              {/* Order & Invoice History */}
              <div
                onClick={() => {
                  if (!isClientLoggedIn) {
                    handleOpenAuth('login');
                  } else {
                    setClientSubRoute('orders');
                  }
                }}
                style={menuCardStyle}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div style={iconWrapStyle}><FileText size={18} color="#A9812F" /></div>
                  <div>
                    <div style={menuTitleStyle}>Order & Invoice History</div>
                    <div style={menuSubStyle}>
                      {isClientLoggedIn 
                        ? 'Tax invoices, GST receipts, and transaction records' 
                        : 'Sign in to view transaction records & official invoices'}
                    </div>
                  </div>
                </div>
                <ChevronRight size={16} color="#9A8F82" />
              </div>

              {/* Vouchers & Promos */}
              <div
                onClick={() => setClientSubRoute('vouchers')}
                style={menuCardStyle}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div style={iconWrapStyle}><Tag size={18} color="#A9812F" /></div>
                  <div>
                    <div style={menuTitleStyle}>Vouchers & Promos</div>
                    <div style={menuSubStyle}>5 privileges available for instant discount</div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ backgroundColor: '#F7EEDD', color: '#A9812F', fontSize: '11px', fontWeight: 800, padding: '2px 8px', borderRadius: '10px' }}>
                    5 Available
                  </span>
                  <ChevronRight size={16} color="#9A8F82" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Patron Care & Voice, Governance & Platform, Account Actions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
          {/* Section: PATRON CARE & VOICE (Screenshot 2) */}
          <div>
            <div style={{
              fontSize: '11px',
              fontWeight: 800,
              color: '#6B6259',
              letterSpacing: '0.8px',
              textTransform: 'uppercase',
              marginBottom: '8px',
              paddingLeft: '4px'
            }}>
              PATRON CARE & VOICE
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div
                onClick={() => setClientSubRoute('support')}
                style={menuCardStyle}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div style={iconWrapStyle}><Headphones size={18} color="#A9812F" /></div>
                  <div>
                    <div style={menuTitleStyle}>24/7 Concierge & Support</div>
                    <div style={menuSubStyle}>WhatsApp desk, telephone helpline, and SOS</div>
                  </div>
                </div>
                <ChevronRight size={16} color="#9A8F82" />
              </div>

              <div
                onClick={() => setClientSubRoute('feedback')}
                style={menuCardStyle}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div style={iconWrapStyle}><MessageSquare size={18} color="#A9812F" /></div>
                  <div>
                    <div style={menuTitleStyle}>Patron Experience Feedback</div>
                    <div style={menuSubStyle}>Rate therapist expertise and app suggestions</div>
                  </div>
                </div>
                <ChevronRight size={16} color="#9A8F82" />
              </div>
            </div>
          </div>

          {/* Section: GOVERNANCE & PLATFORM (Screenshot 2) */}
          <div>
            <div style={{
              fontSize: '11px',
              fontWeight: 800,
              color: '#6B6259',
              letterSpacing: '0.8px',
              textTransform: 'uppercase',
              marginBottom: '8px',
              paddingLeft: '4px'
            }}>
              GOVERNANCE & PLATFORM
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div
                onClick={() => setClientSubRoute('about')}
                style={menuCardStyle}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div style={iconWrapStyle}><Info size={18} color="#A9812F" /></div>
                  <div>
                    <div style={menuTitleStyle}>About PamWill</div>
                    <div style={menuSubStyle}>CIDESCO accreditation and hygiene standards</div>
                  </div>
                </div>
                <ChevronRight size={16} color="#9A8F82" />
              </div>

              <div
                onClick={() => setClientSubRoute('privacy')}
                style={menuCardStyle}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div style={iconWrapStyle}><Shield size={18} color="#A9812F" /></div>
                  <div>
                    <div style={menuTitleStyle}>Privacy & Security Policy</div>
                    <div style={menuSubStyle}>ISO 27001 data protection and medical confidentiality</div>
                  </div>
                </div>
                <ChevronRight size={16} color="#9A8F82" />
              </div>
            </div>
          </div>

          {/* Section: ACCOUNT ACTIONS (Logged In) OR SANCTUARY ACCESS (Guest) */}
          {isClientLoggedIn ? (
            <div>
              <div style={{
                fontSize: '11px',
                fontWeight: 800,
                color: '#6B6259',
                letterSpacing: '0.8px',
                textTransform: 'uppercase',
                marginBottom: '8px',
                paddingLeft: '4px'
              }}>
                ACCOUNT ACTIONS
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div
                  onClick={() => window.location.href = '/therapist'}
                  style={menuCardStyle}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <div style={iconWrapStyle}><RefreshCw size={18} color="#A9812F" /></div>
                    <div style={menuTitleStyle}>Switch / Relink Account</div>
                  </div>
                  <ChevronRight size={16} color="#9A8F82" />
                </div>

                <button
                  onClick={() => setSignOutModalOpen(true)}
                  style={{
                    backgroundColor: '#F9EFEF',
                    border: '1px solid rgba(140, 58, 43, 0.15)',
                    borderRadius: '16px',
                    padding: '16px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    color: '#8C3A2B',
                    fontSize: '14px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    width: '100%',
                    marginTop: '4px'
                  }}
                >
                  <LogOut size={16} color="#8C3A2B" />
                  <span>Sign Out of Pamwill</span>
                </button>
              </div>
            </div>
          ) : (
            <div>
              <div style={{
                fontSize: '11px',
                fontWeight: 800,
                color: '#6B6259',
                letterSpacing: '0.8px',
                textTransform: 'uppercase',
                marginBottom: '8px',
                paddingLeft: '4px'
              }}>
                SANCTUARY ACCESS
              </div>

              <div style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '16px',
                border: '1px solid #E4DDD2',
                padding: '20px',
                boxShadow: '0 4px 14px rgba(31, 27, 22, 0.04)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                  <div style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    backgroundColor: '#F7EEDD',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#A9812F'
                  }}>
                    <Lock size={16} />
                  </div>
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: 800, color: '#1F1B16' }}>
                      Exclusive Patron Privileges
                    </div>
                    <div style={{ fontSize: '11px', color: '#6B6259' }}>
                      Instant access via mobile OTP or Google
                    </div>
                  </div>
                </div>

                <div style={{ fontSize: '12px', color: '#6B6259', lineHeight: 1.5, marginBottom: '16px' }}>
                  Log in to track your active rituals, access rebooking with previous preferred therapists, view GST invoices, and redeem earned PamCoins.
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <button
                    onClick={() => handleOpenAuth('login')}
                    style={{
                      backgroundColor: '#A9812F',
                      color: '#FFFFFF',
                      border: 'none',
                      borderRadius: '12px',
                      padding: '12px 16px',
                      fontSize: '13px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      boxShadow: '0 3px 10px rgba(169, 129, 47, 0.22)'
                    }}
                  >
                    <LogIn size={15} color="#FFFFFF" />
                    <span>Sign In / Enter OTP</span>
                  </button>

                  <button
                    onClick={() => handleOpenAuth('register')}
                    style={{
                      backgroundColor: '#FFFFFF',
                      color: '#A9812F',
                      border: '1px solid #E4DDD2',
                      borderRadius: '12px',
                      padding: '11px 16px',
                      fontSize: '13px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px'
                    }}
                  >
                    <UserPlus size={15} color="#A9812F" />
                    <span>New to Pamwill? Create Account</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Edit Profile Modal */}
      {editModalOpen && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(0,0,0,0.6)',
          backdropFilter: 'blur(6px)',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px'
        }}>
          <form
            onSubmit={handleSaveProfile}
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '20px',
              border: '1px solid #E4DDD2',
              padding: '24px',
              maxWidth: '440px',
              width: '100%',
              boxShadow: '0 12px 36px rgba(0,0,0,0.2)'
            }}
          >
            <h3 style={{ margin: '0 0 16px 0', fontSize: '18px', fontWeight: 800, color: '#1F1B16' }}>
              Edit Patron Profile
            </h3>

            <div style={{ marginBottom: '12px' }}>
              <label style={{ fontSize: '12px', fontWeight: 700, color: '#6B6259', display: 'block', marginBottom: '4px' }}>
                Full Name
              </label>
              <input
                type="text"
                value={editName}
                onChange={e => setEditName(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: '10px',
                  border: '1px solid #E4DDD2',
                  fontSize: '14px',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            <div style={{ marginBottom: '14px' }}>
              <label style={{ fontSize: '12px', fontWeight: 700, color: '#6B6259', display: 'block', marginBottom: '4px' }}>
                Phone Number
              </label>
              <input
                type="text"
                value={editPhone}
                onChange={e => setEditPhone(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: '10px',
                  border: '1px solid #E4DDD2',
                  fontSize: '14px',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            <div style={{ marginBottom: '14px' }}>
              <label style={{ fontSize: '12px', fontWeight: 700, color: '#6B6259', display: 'block', marginBottom: '4px' }}>
                Primary City
              </label>
              <input
                type="text"
                value={editCity}
                onChange={e => setEditCity(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: '10px',
                  border: '1px solid #E4DDD2',
                  fontSize: '14px',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ fontSize: '12px', fontWeight: 700, color: '#6B6259', display: 'block', marginBottom: '4px' }}>
                Primary Delivery Address / Landmark
              </label>
              <input
                type="text"
                value={editAddress}
                onChange={e => setEditAddress(e.target.value)}
                placeholder="e.g. Penthouse 4B, Prestige Kingfisher Towers"
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: '10px',
                  border: '1px solid #E4DDD2',
                  fontSize: '14px',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => setEditModalOpen(false)}
                style={{
                  padding: '9px 16px',
                  borderRadius: '10px',
                  backgroundColor: '#F1ECE4',
                  border: 'none',
                  color: '#6B6259',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                style={{
                  padding: '9px 18px',
                  borderRadius: '10px',
                  backgroundColor: '#A9812F',
                  border: 'none',
                  color: '#FFFFFF',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Luxury Sign Out Confirmation Modal */}
      {signOutModalOpen && (
        <div 
          onClick={() => setSignOutModalOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.6)',
            backdropFilter: 'blur(6px)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px'
          }}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '24px',
              border: '1px solid #E4DDD2',
              padding: '28px 24px',
              maxWidth: '380px',
              width: '100%',
              boxShadow: '0 16px 40px rgba(0,0,0,0.25)',
              textAlign: 'center',
              animation: 'fadeIn 0.2s ease-out'
            }}
          >
            {/* Icon */}
            <div style={{
              width: '60px',
              height: '60px',
              borderRadius: '50%',
              backgroundColor: '#F9EFEF',
              border: '1.5px solid rgba(140, 58, 43, 0.15)',
              color: '#8C3A2B',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px'
            }}>
              <LogOut size={26} color="#8C3A2B" />
            </div>

            <h3 style={{ margin: '0 0 8px 0', fontSize: '19px', fontWeight: 800, color: '#1F1B16' }}>
              Sign Out of Pamwill?
            </h3>
            <p style={{ margin: '0 0 24px 0', fontSize: '13px', color: '#6B6259', lineHeight: 1.5 }}>
              Are you sure you want to end your current patron session? You will need to sign back in to access your sanctuary bookings and membership credits.
            </p>

            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                type="button"
                onClick={() => setSignOutModalOpen(false)}
                style={{
                  flex: 1,
                  padding: '12px 16px',
                  borderRadius: '12px',
                  backgroundColor: '#F1ECE4',
                  border: 'none',
                  color: '#6B6259',
                  fontSize: '14px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  transition: 'background-color 0.15s ease'
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmSignOut}
                style={{
                  flex: 1,
                  padding: '12px 16px',
                  borderRadius: '12px',
                  backgroundColor: '#8C3A2B',
                  border: 'none',
                  color: '#FFFFFF',
                  fontSize: '14px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  boxShadow: '0 4px 14px rgba(140, 58, 43, 0.25)',
                  transition: 'opacity 0.15s ease'
                }}
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Sanctuary Location Selection Modal */}
      <ClientLocationModal
        isOpen={locationModalOpen}
        onClose={() => setLocationModalOpen(false)}
      />
    </div>
  );
};

const menuCardStyle: React.CSSProperties = {
  backgroundColor: '#FFFFFF',
  borderRadius: '16px',
  border: '1px solid #E4DDD2',
  padding: '14px 16px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  cursor: 'pointer',
  boxShadow: '0 2px 8px rgba(31, 27, 22, 0.03)',
  transition: 'transform 120ms ease'
};

const iconWrapStyle: React.CSSProperties = {
  width: '36px',
  height: '36px',
  borderRadius: '50%',
  backgroundColor: '#F7EEDD',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0
};

const menuTitleStyle: React.CSSProperties = {
  fontSize: '14px',
  fontWeight: 700,
  color: '#1F1B16'
};

const menuSubStyle: React.CSSProperties = {
  fontSize: '11px',
  color: '#6B6259',
  marginTop: '2px',
  lineHeight: '14px'
};
