import React, { useState, useEffect } from 'react';
import { 
  MapPin, Navigation, Check, X, Search, Sparkles, Building, CheckCircle2, AlertCircle, Loader2 
} from 'lucide-react';
import { usePamwill } from '../../state/store';
import { INDIAN_CITIES } from '../../data/indianCities';
import { reverseGeocodeCoords } from '../../services/googleMaps';

interface ClientLocationModalProps {
  isOpen: boolean;
  onClose: () => void;
  canDismiss?: boolean;
}

export const ClientLocationModal: React.FC<ClientLocationModalProps> = ({
  isOpen,
  onClose,
  canDismiss = true
}) => {
  const { user, updateUser, selectedCity, setSelectedCity } = usePamwill();

  const [selectedCityName, setSelectedCityName] = useState<string>(
    user.city || selectedCity || 'Delhi NCR (Gurugram / Noida)'
  );
  const [addressInput, setAddressInput] = useState<string>(user.address || '');
  const [searchCityQuery, setSearchCityQuery] = useState('');
  const [isDetecting, setIsDetecting] = useState(false);
  const [gpsNotice, setGpsNotice] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      if (user.city) setSelectedCityName(user.city);
      if (user.address) setAddressInput(user.address);
      setGpsNotice(null);
      setErrorMessage(null);
    }
  }, [isOpen, user.city, user.address]);

  if (!isOpen) return null;

  const filteredCities = INDIAN_CITIES.filter(c =>
    c.name.toLowerCase().includes(searchCityQuery.toLowerCase()) ||
    c.state.toLowerCase().includes(searchCityQuery.toLowerCase())
  );

  const handleDetectGpsLocation = () => {
    if (!navigator.geolocation) {
      setErrorMessage("Geolocation is not supported by your browser. Please select your city below.");
      return;
    }

    setIsDetecting(true);
    setErrorMessage(null);
    setGpsNotice(null);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const detectedAddr = await reverseGeocodeCoords(latitude, longitude);
          
          // Match nearest known Indian city or default
          const lower = detectedAddr.toLowerCase();
          const matchedCity = INDIAN_CITIES.find(c => 
            lower.includes(c.id) || 
            lower.includes(c.state.toLowerCase()) || 
            lower.includes(c.name.split(' ')[0].toLowerCase())
          );

          const cityName = matchedCity ? matchedCity.name : (user.city || 'Delhi NCR (Gurugram / Noida)');
          setSelectedCityName(cityName);
          setAddressInput(detectedAddr);
          setGpsNotice(`✓ Live GPS Location Detected (${latitude.toFixed(4)}° N, ${longitude.toFixed(4)}° E)`);
          
          // Auto-save to store & local storage
          const updated = {
            city: cityName,
            address: detectedAddr
          };
          updateUser(updated);
          setSelectedCity(cityName);
          if (typeof window !== 'undefined') {
            try {
              localStorage.setItem('pamwill_user_location_set', 'true');
            } catch (e) {}
          }
          
          setTimeout(() => {
            setIsDetecting(false);
            onClose();
          }, 900);
        } catch (err: any) {
          setIsDetecting(false);
          setErrorMessage("Failed to resolve GPS coordinates into a street address. Please pick your city below.");
        }
      },
      (err) => {
        setIsDetecting(false);
        if (err.code === err.PERMISSION_DENIED) {
          setErrorMessage("Location permission was denied. Please select your city and area below.");
        } else {
          setErrorMessage("Could not detect GPS location. Please choose your city manually.");
        }
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  const handleConfirmLocation = () => {
    const finalAddress = addressInput.trim() || `${selectedCityName} Sanctuary Base`;
    const updated = {
      city: selectedCityName,
      address: finalAddress
    };
    updateUser(updated);
    setSelectedCity(selectedCityName);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('pamwill_user_location_set', 'true');
      } catch (e) {}
    }
    onClose();
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(18, 16, 14, 0.75)',
      backdropFilter: 'blur(8px)',
      zIndex: 9999,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '16px'
    }}>
      <div 
        onClick={e => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '480px',
          backgroundColor: '#FFFFFF',
          borderRadius: '24px',
          border: '1px solid #E4DDD2',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.35)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          maxHeight: '90vh'
        }}
      >
        {/* Gold Accent Bar */}
        <div style={{ height: '4px', background: 'linear-gradient(90deg, #A9812F, #DFBE82, #A9812F)' }} />

        {/* Modal Header */}
        <div style={{
          padding: '20px 24px 16px',
          borderBottom: '1px solid #F1ECE4',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start'
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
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
                <MapPin size={16} />
              </div>
              <span style={{ fontSize: '11px', fontWeight: 800, letterSpacing: '0.08em', color: '#A9812F', textTransform: 'uppercase' }}>
                PAMWILL SANCTUARY LOCATION
              </span>
            </div>
            <h2 style={{ fontSize: '20px', fontWeight: 800, margin: 0, color: '#1F1B16' }}>
              Where Should We Dispatch?
            </h2>
            <p style={{ fontSize: '12px', color: '#6B6259', margin: '4px 0 0 0', lineHeight: 1.4 }}>
              Set your location to view certified luxury practitioners within your serviceable radius.
            </p>
          </div>

          {canDismiss && (
            <button
              onClick={onClose}
              style={{
                background: 'none',
                border: 'none',
                color: '#9A8F82',
                cursor: 'pointer',
                padding: '4px'
              }}
              aria-label="Close"
            >
              <X size={20} />
            </button>
          )}
        </div>

        {/* Modal Body */}
        <div style={{ padding: '20px 24px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          {/* 1. Detect Live GPS Button */}
          <button
            onClick={handleDetectGpsLocation}
            disabled={isDetecting}
            style={{
              width: '100%',
              padding: '14px 18px',
              borderRadius: '16px',
              border: '1.5px solid #A9812F',
              backgroundColor: '#F7EEDD',
              color: '#A9812F',
              fontSize: '14px',
              fontWeight: 700,
              cursor: isDetecting ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px',
              boxShadow: '0 2px 8px rgba(169, 129, 47, 0.12)',
              transition: 'all 150ms ease'
            }}
          >
            {isDetecting ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                <span>Locating Your Sanctuary via GPS...</span>
              </>
            ) : (
              <>
                <Navigation size={18} />
                <span>Use Current Live GPS Location</span>
              </>
            )}
          </button>

          {/* GPS Success or Error notices */}
          {gpsNotice && (
            <div style={{
              padding: '10px 14px',
              borderRadius: '12px',
              backgroundColor: '#EDF7ED',
              border: '1px solid #4C6B4F',
              color: '#4C6B4F',
              fontSize: '12px',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <CheckCircle2 size={16} />
              <span>{gpsNotice}</span>
            </div>
          )}

          {errorMessage && (
            <div style={{
              padding: '10px 14px',
              borderRadius: '12px',
              backgroundColor: '#FDF2F2',
              border: '1px solid #EF4444',
              color: '#B91C1C',
              fontSize: '12px',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <AlertCircle size={16} />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Divider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: '4px 0' }}>
            <div style={{ flex: 1, height: '1px', backgroundColor: '#E4DDD2' }} />
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#9A8F82', letterSpacing: '0.05em' }}>
              OR SELECT CITY & LOCALITY
            </span>
            <div style={{ flex: 1, height: '1px', backgroundColor: '#E4DDD2' }} />
          </div>

          {/* Address / Society Input */}
          <div>
            <label style={{ fontSize: '12px', fontWeight: 700, color: '#1F1B16', marginBottom: '6px', display: 'block' }}>
              Sanctuary Society, Residence, or Landmark
            </label>
            <input
              type="text"
              value={addressInput}
              onChange={(e) => setAddressInput(e.target.value)}
              placeholder="e.g. Villa 42, The Magnolias, Golf Course Road"
              style={{
                width: '100%',
                padding: '11px 14px',
                borderRadius: '12px',
                border: '1px solid #E4DDD2',
                backgroundColor: '#FAF8F5',
                fontSize: '13px',
                color: '#1F1B16',
                boxSizing: 'border-box',
                outline: 'none'
              }}
            />
          </div>

          {/* City Selection Grid */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <label style={{ fontSize: '12px', fontWeight: 700, color: '#1F1B16' }}>
                Service City ({INDIAN_CITIES.length} Available)
              </label>
              <span style={{ fontSize: '11px', color: '#A9812F', fontWeight: 700 }}>
                Selected: {selectedCityName.split(' ')[0]}
              </span>
            </div>

            {/* City Search Bar */}
            <div style={{ position: 'relative', marginBottom: '8px' }}>
              <Search size={14} color="#9A8F82" style={{ position: 'absolute', left: '12px', top: '11px' }} />
              <input
                type="text"
                value={searchCityQuery}
                onChange={(e) => setSearchCityQuery(e.target.value)}
                placeholder="Search city..."
                style={{
                  width: '100%',
                  padding: '8px 12px 8px 34px',
                  borderRadius: '10px',
                  border: '1px solid #E4DDD2',
                  backgroundColor: '#FFFFFF',
                  fontSize: '12px',
                  color: '#1F1B16',
                  boxSizing: 'border-box',
                  outline: 'none'
                }}
              />
            </div>

            <div style={{
              maxHeight: '160px',
              overflowY: 'auto',
              borderRadius: '12px',
              border: '1px solid #E4DDD2',
              backgroundColor: '#FAF8F5',
              padding: '4px'
            }}>
              {filteredCities.map(city => {
                const isSelected = selectedCityName === city.name;
                return (
                  <button
                    key={city.id}
                    onClick={() => setSelectedCityName(city.name)}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: 'none',
                      backgroundColor: isSelected ? '#F7EEDD' : 'transparent',
                      color: isSelected ? '#A9812F' : '#1F1B16',
                      fontWeight: isSelected ? 800 : 500,
                      fontSize: '12px',
                      textAlign: 'left',
                      cursor: 'pointer',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      transition: 'background 120ms ease'
                    }}
                  >
                    <span>{city.name}</span>
                    {isSelected && <Check size={14} color="#A9812F" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div style={{
          padding: '16px 24px',
          borderTop: '1px solid #F1ECE4',
          backgroundColor: '#FFFFFF',
          display: 'flex',
          gap: '10px'
        }}>
          {canDismiss && (
            <button
              onClick={onClose}
              style={{
                flex: 1,
                padding: '12px',
                borderRadius: '14px',
                border: '1px solid #E4DDD2',
                backgroundColor: '#FFFFFF',
                color: '#6B6259',
                fontSize: '13px',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              Cancel
            </button>
          )}

          <button
            onClick={handleConfirmLocation}
            style={{
              flex: 2,
              padding: '12px',
              borderRadius: '14px',
              border: 'none',
              backgroundColor: '#A9812F',
              color: '#FFFFFF',
              fontSize: '14px',
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 4px 14px rgba(169, 129, 47, 0.28)'
            }}
          >
            Confirm & Save Location
          </button>
        </div>
      </div>
    </div>
  );
};

export default ClientLocationModal;
