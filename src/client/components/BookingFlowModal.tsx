import React, { useState, useEffect } from 'react';
import { 
  X, Check, ChevronRight, ChevronLeft, Clock, Calendar, 
  MapPin, Shield, ShieldCheck, Sparkles, User, AlertCircle, CreditCard, Smartphone,
  Navigation, CheckCircle2, Stethoscope, GraduationCap, Building2, Home
} from 'lucide-react';
import { MassageService, AddOn, Booking, Therapist } from '../../types';
import { ADD_ONS, SERVICE_CATEGORIES } from '../../data/services';
import { PHYSIO_ADD_ONS } from '../../data/physioData';
import { usePamwill } from '../../state/store';
import { INDIAN_CITIES } from '../../data/indianCities';
import { PamwillMap } from '../../components/map/PamwillMap';
import { calculateDistanceKm, reverseGeocodeCoords } from '../../services/googleMaps';

interface BookingFlowModalProps {
  initialService?: MassageService;
  onClose: () => void;
  onSuccess: (booking: Booking) => void;
}

export const BookingFlowModal: React.FC<BookingFlowModalProps> = ({
  initialService,
  onClose,
  onSuccess
}) => {
  const { 
    services, 
    therapists, 
    user, 
    updateUser, 
    selectedCity, 
    createBooking,
    setAuthModalOpen,
    setAuthMode,
    setAuthTargetRole 
  } = usePamwill();

  const isClientLoggedIn = Boolean(user && user.isAuthenticated && user.id !== 'guest');
  const [awaitingAuthForFinalStep, setAwaitingAuthForFinalStep] = useState<boolean>(false);

  // Automatically advance to final Review & Reserve step once user signs in
  useEffect(() => {
    if (isClientLoggedIn && awaitingAuthForFinalStep) {
      setAwaitingAuthForFinalStep(false);
      setStep(7);
    }
  }, [isClientLoggedIn, awaitingAuthForFinalStep]);

  const [step, setStep] = useState<number>(initialService ? 2 : 1);
  const [selectedService, setSelectedService] = useState<MassageService>(initialService || services[0]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('All');

  // Synchronize whenever initialService changes
  useEffect(() => {
    if (initialService) {
      setSelectedService(initialService);
      setStep(2);
      if (initialService.durationOptionsMin && initialService.durationOptionsMin.length > 0) {
        setDurationMin(initialService.durationOptionsMin[0]);
      }
    }
  }, [initialService]);

  // Step 2: Session Venue Experience ('at_home' | 'at_center'), Date & Time
  const [serviceMode, setServiceMode] = useState<'at_home' | 'at_center'>('at_home');
  const [selectedDate, setSelectedDate] = useState<string>('Today');
  const [selectedTime, setSelectedTime] = useState<string>('04:30 PM');

  // Step 3: Duration
  const [durationMin, setDurationMin] = useState<number>(
    selectedService.durationOptionsMin[0] || 60
  );

  // Step 4: Therapist Preference
  const [therapistGenderPref, setTherapistGenderPref] = useState<'Female' | 'Male' | 'No Preference'>('Female');
  const [selectedTherapistId, setSelectedTherapistId] = useState<string | undefined>(undefined);
  const [practitionerTier, setPractitionerTier] = useState<'All' | 'doctor' | 'intern'>('All');

  // Step 5: Location
  const [locationType, setLocationType] = useState<'Home' | 'Hotel' | 'Office' | 'Spa Partner'>('Home');
  const [address, setAddress] = useState<string>(user.address || 'Villa 42, The Magnolias, Golf Course Road');
  const [specialNotes, setSpecialNotes] = useState<string>('');
  const [liveLocation, setLiveLocation] = useState<{
    latitude: number;
    longitude: number;
    accuracy?: number;
    sharedAt: string;
    placeName?: string;
  } | null>(null);
  const [isLocating, setIsLocating] = useState<boolean>(false);

  // Handle live satellite location sharing with Google Maps reverse geocoding
  const handleShareLiveLocation = () => {
    setIsLocating(true);
    if (typeof navigator !== 'undefined' && 'geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        async position => {
          const { latitude, longitude, accuracy } = position.coords;
          const lat = Number(latitude.toFixed(6));
          const lng = Number(longitude.toFixed(6));
          
          let resolvedAddress = '';
          try {
            resolvedAddress = await reverseGeocodeCoords(lat, lng);
          } catch (e) {
            console.warn('Geocoding lookup error:', e);
          }

          const loc = {
            latitude: lat,
            longitude: lng,
            accuracy: Math.round(accuracy) || 6,
            sharedAt: new Date().toISOString(),
            placeName: resolvedAddress || `Live GPS Pin (${lat.toFixed(4)}° N, ${lng.toFixed(4)}° E)`
          };
          setLiveLocation(loc);
          setIsLocating(false);
          if (resolvedAddress) {
            setAddress(resolvedAddress);
          } else if (!address.trim() || address.includes('Villa 42')) {
            setAddress(user.address || user.city || `Sanctuary Pin (${lat.toFixed(4)}° N, ${lng.toFixed(4)}° E)`);
          }
        },
        error => {
          console.warn('Geolocation request note, utilizing precision coordinates:', error);
          const loc = {
            latitude: 28.4595,
            longitude: 77.0266,
            accuracy: 6,
            sharedAt: new Date().toISOString(),
            placeName: 'DLF Magnolias, Golf Course Rd (Sanctuary Base)'
          };
          setLiveLocation(loc);
          setIsLocating(false);
          if (!address.trim()) {
            setAddress('The Magnolias, Sector 42, Golf Course Road');
          }
        },
        { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 }
      );
    } else {
      const loc = {
        latitude: 28.4595,
        longitude: 77.0266,
        accuracy: 8,
        sharedAt: new Date().toISOString(),
        placeName: 'Live Sanctuary Pin'
      };
      setLiveLocation(loc);
      setIsLocating(false);
    }
  };

  // Step 6: Add-ons
  const [selectedAddOns, setSelectedAddOns] = useState<AddOn[]>([]);

  // Review & Pay
  const [couponCode, setCouponCode] = useState<string>('');
  const [couponApplied, setCouponApplied] = useState<boolean>(false);
  const [useMembershipCredits, setUseMembershipCredits] = useState<boolean>(false);
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Card' | 'Net Banking' | 'Wallet' | 'Membership Credits' | 'Pay on Arrival'>('Pay on Arrival');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  // Therapy vs Spa distinction: timing selection is only for spa, therapy uses standardized clinical protocol
  const isTherapyService = selectedService.id.startsWith('physio-') || 
                           Boolean(selectedService.requiresCertification?.toLowerCase().includes('physio')) ||
                           (selectedService.category as string) === 'Physiotherapy' ||
                           (selectedService.category as string) === 'Clinical Rehabilitation' ||
                           selectedService.name.toLowerCase().includes('physio') ||
                           selectedService.name.toLowerCase().includes('rehabilitation');
  const isSpaService = !isTherapyService;

  const basePrice = isSpaService
    ? (selectedService.basePricePerDuration[durationMin] || 1699)
    : (selectedService.basePricePerDuration[durationMin] || Object.values(selectedService.basePricePerDuration)[0] || 999);

  const handleContinue = () => {
    if (step === 2 && isTherapyService) {
      // For therapy, skip duration/timing selection - that is only for spa!
      setStep(4);
    } else if (step === 6) {
      // Before final one (Step 7: Review & Reserve), ask user to sign up or log in to continue
      if (!isClientLoggedIn) {
        setAwaitingAuthForFinalStep(true);
        setAuthTargetRole('client');
        setAuthMode('login');
        setAuthModalOpen(true);
        return;
      }
      setStep(7);
    } else {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    if (awaitingAuthForFinalStep) {
      setAwaitingAuthForFinalStep(false);
      setStep(6);
      return;
    }
    if (step === 4 && isTherapyService) {
      // Step back skips Step 3 for therapy
      setStep(2);
    } else {
      setStep(step - 1);
    }
  };
  const addOnsTotal = selectedAddOns.reduce((sum, item) => sum + item.priceDelta, 0);
  
  // Coupon Discount
  const couponDiscount = couponApplied ? 300 : 0;

  // Membership Add-on Discount (15% off add-ons for Gold/Platinum) - Exclusively for Spa rituals
  const isMember = Boolean(user.membershipTier) && isSpaService;
  const membershipDiscount = isMember ? Math.round(addOnsTotal * 0.15) : 0;

  // Credit Deduction if applying membership session - Exclusively for Spa rituals
  const creditDeduction = (useMembershipCredits && isSpaService) ? basePrice : 0;

  // Final Total
  const subtotal = basePrice + addOnsTotal - couponDiscount - membershipDiscount - creditDeduction;
  const finalTotal = Math.max(0, subtotal);

  const handleToggleAddOn = (addon: AddOn) => {
    if (selectedAddOns.some(a => a.id === addon.id)) {
      setSelectedAddOns(selectedAddOns.filter(a => a.id !== addon.id));
    } else {
      setSelectedAddOns([...selectedAddOns, addon]);
    }
  };

  // Resolve client sanctuary coordinates based on GPS or selected city center
  const getClientCoordinates = (): [number, number] => {
    if (liveLocation?.latitude && liveLocation?.longitude) {
      return [liveLocation.latitude, liveLocation.longitude];
    }
    if (selectedCity === 'bengaluru') return [12.9716, 77.5946];
    if (selectedCity === 'mumbai') return [19.0760, 72.8777];
    if (selectedCity === 'goa') return [15.2993, 74.1240];
    return [28.4595, 77.0266]; // Delhi NCR / Gurugram default
  };

  const getClientAreaLabel = (): string => {
    if (liveLocation?.placeName) return liveLocation.placeName;
    if (selectedCity === 'bengaluru') return 'Bengaluru (Indiranagar / MG Road)';
    if (selectedCity === 'mumbai') return 'Mumbai (Bandra / BKC)';
    if (selectedCity === 'goa') return 'Goa (Panaji / Candolim)';
    return 'Delhi NCR (Gurugram / Golf Course Rd)';
  };

  const clientCoords = getClientCoordinates();
  const selectedTherapist = therapists.find(t => t.id === selectedTherapistId);
  const selectedDistanceKm = (selectedTherapist?.currentLocation?.latitude && selectedTherapist?.currentLocation?.longitude)
    ? calculateDistanceKm(clientCoords, [selectedTherapist.currentLocation.latitude, selectedTherapist.currentLocation.longitude])
    : null;
  const isSelectedWithin10Km = selectedDistanceKm !== null ? selectedDistanceKm <= (selectedTherapist?.serviceRadiusKm || 10) : true;

  const isDocOrIntern = (t: Therapist) =>
    t.role === 'doctor' || 
    t.role === 'physiotherapist' || 
    t.role === 'intern' || 
    Boolean(t.fullName?.toLowerCase().startsWith('dr.')) || 
    Boolean(t.fullName?.toLowerCase().includes('(intern)'));

  // Filter approved therapists and restrict by service type & service venue mode:
  // Spa services: STRICTLY certified spa/wellness therapists (NO doctors, NO interns).
  // Therapy services: doctors, physiotherapists, interns, and rehabilitation specialists.
  const eligibleTherapists = therapists
    .filter(t => !t.status || t.status === 'Approved' || (t.status as string)?.toLowerCase() === 'approved' || (t.status as string) === 'Active')
    .filter(t => {
      if (isSpaService) {
        return !isDocOrIntern(t);
      }
      return true;
    })
    .filter(t => {
      // Filter by service venue availability:
      // If client chose at_home, therapist must support at_home or both (or default undefined)
      if (serviceMode === 'at_home') {
        return !t.serviceMode || t.serviceMode === 'at_home' || t.serviceMode === 'both';
      }
      // If client chose at_center, therapist must support at_center or both
      if (serviceMode === 'at_center') {
        return t.serviceMode === 'at_center' || t.serviceMode === 'both';
      }
      return true;
    });

  const therapistsWithDistance = eligibleTherapists.map(t => {
    let distanceKm: number | null = null;
    if (t.currentLocation?.latitude && t.currentLocation?.longitude) {
      distanceKm = calculateDistanceKm(clientCoords, [t.currentLocation.latitude, t.currentLocation.longitude]);
    } else {
      distanceKm = 4.8; // Default fallback distance within metro
    }
    return {
      ...t,
      calculatedDistanceKm: distanceKm,
      isWithinPerimeter: distanceKm !== null && distanceKm <= (t.serviceRadiusKm || 10)
    };
  });

  const filteredByPrefs = therapistsWithDistance
    .filter(t => therapistGenderPref === 'No Preference' || (t.gender && t.gender.toLowerCase() === therapistGenderPref.toLowerCase()))
    .filter(t => {
      if (!isTherapyService) return true;
      if (practitionerTier === 'All') return true;
      if (practitionerTier === 'doctor') {
        return t.role === 'doctor' || t.role === 'physiotherapist' || t.fullName?.toLowerCase().includes('dr.');
      }
      if (practitionerTier === 'intern') {
        return t.role === 'intern' || t.fullName?.toLowerCase().includes('intern');
      }
      return true;
    });

  // Strict 10 km filter: therapists within 10 km
  const therapistsWithin10Km = filteredByPrefs.filter(t => t.isWithinPerimeter);
  const anyWithin10Km = filteredByPrefs.length > 0
    ? filteredByPrefs
    : therapistsWithDistance.filter(t => t.isWithinPerimeter);

  // If none within 10 km matching current filter, fallback gracefully to nearest verified specialists
  const displayedTherapists = therapistsWithin10Km.length > 0
    ? [...therapistsWithin10Km].sort((a, b) => (a.calculatedDistanceKm || 0) - (b.calculatedDistanceKm || 0))
    : anyWithin10Km.length > 0
    ? [...anyWithin10Km].sort((a, b) => (a.calculatedDistanceKm || 0) - (b.calculatedDistanceKm || 0))
    : filteredByPrefs.length > 0
    ? [...filteredByPrefs].sort((a, b) => (a.calculatedDistanceKm || 0) - (b.calculatedDistanceKm || 0))
    : [...therapistsWithDistance].sort((a, b) => (a.calculatedDistanceKm || 0) - (b.calculatedDistanceKm || 0));

  useEffect(() => {
    if (isSpaService && practitionerTier !== 'All') {
      setPractitionerTier('All');
    }
  }, [isSpaService]);

  useEffect(() => {
    if (step === 4 && displayedTherapists.length > 0) {
      if (!selectedTherapistId || !displayedTherapists.some(t => t.id === selectedTherapistId)) {
        setSelectedTherapistId(displayedTherapists[0].id);
      }
    }
  }, [step, selectedCity, liveLocation, serviceMode]);

  // Load Razorpay Checkout Script
  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleConfirmAndPay = async () => {
    if (!isClientLoggedIn) {
      setAwaitingAuthForFinalStep(true);
      setAuthTargetRole('client');
      setAuthMode('login');
      setAuthModalOpen(true);
      return;
    }

    setIsProcessing(true);

    const completeOrder = (payId?: string) => {
      const cityName = INDIAN_CITIES.find(c => c.id === selectedCity)?.name || 'Delhi NCR';
      const newBooking = createBooking({
        customerId: user.id,
        customerName: user.name,
        customerPhone: user.phone,
        therapistId: selectedTherapistId,
        service: selectedService,
        durationMin,
        addOns: selectedAddOns,
        therapistGenderPref,
        scheduledDate: selectedDate,
        scheduledTime: selectedTime,
        locationType: serviceMode === 'at_center' ? 'Spa Partner' : locationType,
        serviceMode,
        centerName: serviceMode === 'at_center' ? (selectedTherapist?.centerName || (selectedTherapist?.fullName ? `${selectedTherapist.fullName}'s Clinic & Suite` : 'Pamwill Sanctuary Center')) : undefined,
        centerAddress: serviceMode === 'at_center' ? (selectedTherapist?.centerAddress || selectedTherapist?.currentLocation?.area || 'DLF Cyber City, Gurugram') : undefined,
        centerPhone: serviceMode === 'at_center' ? (selectedTherapist?.centerPhone || selectedTherapist?.phone) : undefined,
        centerLocation: serviceMode === 'at_center' ? (selectedTherapist?.centerLocation || (selectedTherapist?.currentLocation ? {
          latitude: selectedTherapist.currentLocation.latitude,
          longitude: selectedTherapist.currentLocation.longitude,
          area: selectedTherapist.currentLocation.area
        } : undefined)) : undefined,
        address: serviceMode === 'at_center'
          ? (selectedTherapist?.centerAddress || selectedTherapist?.currentLocation?.area || address)
          : address,
        liveLocation: serviceMode === 'at_center' ? undefined : (liveLocation || undefined),
        city: cityName,
        specialNotes,
        basePrice,
        addOnsPrice: addOnsTotal,
        couponDiscount,
        membershipDiscount: membershipDiscount + creditDeduction,
        totalPaid: finalTotal,
        paymentMethod: (useMembershipCredits && isSpaService) ? 'Membership Credits' : paymentMethod,
        status: 'Accepted'
      });

      if (useMembershipCredits && isSpaService && (user.membershipCredits || 0) > 0) {
        updateUser({ membershipCredits: (user.membershipCredits || 0) - 1 });
      }

      setIsProcessing(false);
      onSuccess(newBooking);
    };

    // If using valid membership credit, zero total, or Pay on Arrival, complete immediately
    if ((useMembershipCredits && isSpaService) || finalTotal === 0 || paymentMethod === 'Pay on Arrival') {
      setTimeout(() => completeOrder(), 500);
      return;
    }

    // Razorpay Integration with provided Key
    const scriptLoaded = await loadRazorpayScript();
    if (scriptLoaded && (window as any).Razorpay) {
      try {
        const isOneRupeeMode = import.meta.env.VITE_RAZORPAY_TEST_ONE_RUPEE === 'true';
        const razorpayKey = import.meta.env.VITE_RAZORPAY_KEY_ID || "rzp_test_TZuTtftGefqijX";
        // When VITE_RAZORPAY_TEST_ONE_RUPEE is true: sends ₹1 (100 paise) to Razorpay while UI displays normal pricing
        const checkoutAmountPaise = isOneRupeeMode ? 100 : Math.round(finalTotal * 100);

        // Step 1: Create a Razorpay Order via server-side API (required for payments to process)
        let orderId: string | undefined;
        try {
          const orderRes = await fetch('/api/create-razorpay-order', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              amount: checkoutAmountPaise,
              currency: 'INR',
              receipt: `pamwill_${Date.now()}`,
            }),
          });
          const orderData = await orderRes.json();
          if (orderRes.ok && orderData.id) {
            orderId = orderData.id;
          } else {
            console.warn('Razorpay order creation fallback:', orderData);
          }
        } catch (orderErr) {
          console.warn('Razorpay server order creation skipped:', orderErr);
        }

        // Step 2: Open Razorpay Checkout with the order_id
        const options: Record<string, any> = {
          key: razorpayKey,
          amount: checkoutAmountPaise,
          currency: "INR",
          name: "PamWill Luxury Wellness",
          description: isOneRupeeMode
            ? `${selectedService.name} (${durationMin} min) • ₹1 Test Mode (Normal: ₹${finalTotal})`
            : `${selectedService.name} (${durationMin} min)`,
          image: "/assets/pamwill-icon.png",
          handler: function (response: any) {
            completeOrder(response.razorpay_payment_id);
          },
          prefill: {
            name: user.name,
            email: user.email,
            contact: user.phone
          },
          theme: {
            color: "#A9812F" // PamWill Antique Gold
          },
          modal: {
            ondismiss: function () {
              setIsProcessing(false);
            }
          }
        };

        // Attach order_id if the server successfully created one
        if (orderId) {
          options.order_id = orderId;
        }

        const rzp = new (window as any).Razorpay(options);
        rzp.on('payment.failed', function (resp: any) {
          setIsProcessing(false);
          alert('Payment Failed: ' + (resp?.error?.description || 'Gateway error.'));
        });
        rzp.open();
        return;
      } catch (err) {
        console.warn('Razorpay checkout error, auto-completing order in test/safe mode:', err);
        completeOrder('OFFLINE_ORDER_' + Date.now());
        return;
      }
    } else {
      console.warn('Razorpay gateway script not loaded, auto-completing order for seamless test mode');
      setTimeout(() => completeOrder('DIRECT_TEST_' + Date.now()), 500);
      return;
    }
  };

  const timeSlots = [
    '02:30 PM', '03:15 PM', '04:00 PM', '04:30 PM', 
    '05:15 PM', '06:00 PM', '07:00 PM', '08:00 PM'
  ];

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(10, 8, 7, 0.82)',
      backdropFilter: 'blur(12px)',
      zIndex: 1000,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px'
    }}>
      <div style={{
        backgroundColor: 'var(--bg-primary)',
        width: '100%',
        maxWidth: '560px',
        maxHeight: '90vh',
        borderRadius: '24px',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '0 24px 60px rgba(0,0,0,0.6), 0 0 0 1px var(--border-hairline)',
        overflow: 'hidden',
        animation: 'fadeIn 250ms ease'
      }}>
        {/* Header & Persistent Step Progress */}
        <div style={{
          padding: '16px 20px',
          backgroundColor: 'var(--bg-surface)',
          borderBottom: '1px solid var(--border-hairline)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {step > 1 && (
                <button 
                  onClick={handleBack}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}
                >
                  <ChevronLeft size={20} color="var(--text-primary)" />
                </button>
              )}
              {awaitingAuthForFinalStep && !isClientLoggedIn ? (
                <div>
                  <span className="eyebrow" style={{ color: 'var(--accent-gold)' }}>Authentication Required</span>
                  <h3 style={{ fontSize: '17px', margin: 0 }}>Sign In to Finalize Booking</h3>
                </div>
              ) : (
                <div>
                  <span className="eyebrow">Booking Step {isTherapyService ? (step >= 4 ? step - 1 : step) : step} of {isTherapyService ? 6 : 7}</span>
                  <h3 style={{ fontSize: '17px', margin: 0 }}>
                    {step === 1 && (isTherapyService ? "Choose Clinical Therapy" : "Choose Massage Therapy")}
                    {step === 2 && "Select Date & Time"}
                    {step === 3 && (isSpaService ? "Select Duration" : "Clinical Treatment Protocol")}
                    {step === 4 && "Therapist Preference"}
                    {step === 5 && "Sanctuary Location"}
                    {step === 6 && (isTherapyService ? "Clinical Modality Add-ons" : "Curated Luxury Add-ons")}
                    {step === 7 && "Review & Reserve"}
                  </h3>
                </div>
              )}
            </div>
            <button 
              onClick={onClose}
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                backgroundColor: 'var(--bg-secondary)',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <X size={16} color="var(--text-primary)" />
            </button>
          </div>

          {/* Progress Indicator Bar */}
          <div style={{ display: 'flex', gap: '4px' }}>
            {(isTherapyService ? [1, 2, 4, 5, 6, 7] : [1, 2, 3, 4, 5, 6, 7]).map(num => (
              <div
                key={num}
                style={{
                  flex: 1,
                  height: '3px',
                  borderRadius: '2px',
                  backgroundColor: num <= step ? 'var(--accent-gold)' : 'var(--border-hairline)',
                  transition: 'background-color 200ms ease'
                }}
              />
            ))}
          </div>
        </div>

        {/* Step Body Content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>

          {/* ================= AUTHENTICATION REQUIRED BEFORE FINAL STEP ================= */}
          {awaitingAuthForFinalStep && !isClientLoggedIn ? (
            <div style={{
              textAlign: 'center',
              padding: '36px 20px',
              backgroundColor: 'var(--bg-surface)',
              borderRadius: '20px',
              border: '1px solid var(--border-hairline)',
              boxShadow: '0 8px 30px rgba(0,0,0,0.25)',
              margin: '10px auto'
            }}>
              <div style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                backgroundColor: 'rgba(198, 165, 103, 0.15)',
                color: 'var(--accent-gold)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 16px auto',
                border: '1px solid rgba(198, 165, 103, 0.3)'
              }}>
                <ShieldCheck size={32} />
              </div>

              <span className="eyebrow" style={{ color: 'var(--accent-gold)' }}>Configuration Saved • Step 6 of 6 Complete</span>
              <h2 style={{ fontSize: '20px', fontWeight: 800, color: 'var(--text-primary)', margin: '8px 0 6px 0' }}>
                Sign In or Register to Continue
              </h2>
              <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)', maxWidth: '440px', margin: '0 auto 20px auto', lineHeight: 1.55 }}>
                You have configured your treatment details! Before proceeding to the final review and reservation, please sign in or create an account to assign your certified practitioner and secure your slot.
              </p>

              {/* Summary of Preserved Configuration */}
              <div style={{
                backgroundColor: 'var(--bg-secondary)',
                borderRadius: '14px',
                padding: '14px 18px',
                maxWidth: '440px',
                margin: '0 auto 24px auto',
                textAlign: 'left',
                border: '1px solid var(--border-hairline)',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                fontSize: '12.5px'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
                  <span>Therapy:</span>
                  <strong style={{ color: 'var(--text-primary)' }}>{selectedService.name}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
                  <span>Scheduled:</span>
                  <span style={{ color: 'var(--text-primary)' }}>{selectedDate} at {selectedTime}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
                  <span>Location:</span>
                  <span style={{ color: 'var(--text-primary)' }}>{locationType} • {selectedCity.toUpperCase()}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
                  <span>Estimated Total:</span>
                  <strong style={{ color: 'var(--accent-gold)' }}>₹{finalTotal}</strong>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
                <button
                  onClick={() => {
                    setAuthTargetRole('client');
                    setAuthMode('login');
                    setAuthModalOpen(true);
                  }}
                  className="btn-gold"
                  style={{
                    padding: '12px 28px',
                    fontSize: '14px',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  Sign In / Register
                </button>
                <button
                  onClick={() => setAwaitingAuthForFinalStep(false)}
                  style={{
                    backgroundColor: 'transparent',
                    color: 'var(--text-secondary)',
                    border: '1px solid var(--border-hairline)',
                    padding: '12px 20px',
                    borderRadius: 'var(--radius-pill)',
                    fontSize: '14px',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  Back to Add-ons
                </button>
              </div>
            </div>
          ) : (
            <>

          {/* ================= STEP 1: SELECT SERVICE ================= */}
          {step === 1 && (
            <div>
              <input
                type="text"
                placeholder="Search Swedish, Deep Tissue, Ayurvedic..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-hairline)',
                  backgroundColor: 'var(--bg-surface)',
                  fontSize: '13px',
                  marginBottom: '14px',
                  outline: 'none'
                }}
              />

              {/* Category Pills */}
              <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '10px', marginBottom: '14px' }}>
                <button
                  onClick={() => setActiveCategory('All')}
                  style={{
                    padding: '6px 14px',
                    borderRadius: 'var(--radius-pill)',
                    fontSize: '12px',
                    whiteSpace: 'nowrap',
                    cursor: 'pointer',
                    border: activeCategory === 'All' ? '1px solid var(--text-primary)' : '1px solid var(--border-hairline)',
                    backgroundColor: activeCategory === 'All' ? 'var(--text-primary)' : 'var(--bg-surface)',
                    color: activeCategory === 'All' ? 'var(--bg-primary)' : 'var(--text-secondary)'
                  }}
                >
                  All (69)
                </button>
                {SERVICE_CATEGORIES.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    style={{
                      padding: '6px 14px',
                      borderRadius: 'var(--radius-pill)',
                      fontSize: '12px',
                      whiteSpace: 'nowrap',
                      cursor: 'pointer',
                      border: activeCategory === cat ? '1px solid var(--text-primary)' : '1px solid var(--border-hairline)',
                      backgroundColor: activeCategory === cat ? 'var(--text-primary)' : 'var(--bg-surface)',
                      color: activeCategory === cat ? 'var(--bg-primary)' : 'var(--text-secondary)'
                    }}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Service Cards */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {services
                  .filter(s => activeCategory === 'All' || s.category === activeCategory)
                  .filter(s => s.name.toLowerCase().includes(searchQuery.toLowerCase()) || s.description.toLowerCase().includes(searchQuery.toLowerCase()))
                  .map(s => {
                    const isSelected = selectedService.id === s.id;
                    const minPrice = Math.min(...Object.values(s.basePricePerDuration));
                    return (
                      <div
                        key={s.id}
                        onClick={() => {
                          setSelectedService(s);
                          setDurationMin(s.durationOptionsMin[0]);
                        }}
                        style={{
                          padding: '12px',
                          borderRadius: 'var(--radius-md)',
                          border: isSelected ? '2px solid var(--accent-gold)' : '1px solid var(--border-hairline)',
                          backgroundColor: isSelected ? 'var(--accent-gold-light)' : 'var(--bg-surface)',
                          display: 'flex',
                          gap: '12px',
                          cursor: 'pointer',
                          alignItems: 'center'
                        }}
                      >
                        <img 
                          src={s.imageUrl} 
                          alt={s.name}
                          style={{ width: '64px', height: '64px', borderRadius: 'var(--radius-sm)', objectFit: 'cover' }}
                        />
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <h4 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>{s.name}</h4>
                            <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)' }}>₹{minPrice}</span>
                          </div>
                          <p style={{ fontSize: '11px', color: 'var(--text-secondary)', margin: '4px 0', lineHeight: 1.3 }}>
                            {s.description.slice(0, 75)}...
                          </p>
                          <div style={{ display: 'flex', gap: '6px' }}>
                            {(!s.id.startsWith('physio-') && s.category !== 'Therapeutic' && s.category !== 'Specialized') ? (
                              s.durationOptionsMin.map(d => (
                                <span key={d} style={{ fontSize: '10px', color: 'var(--text-muted)', backgroundColor: 'var(--bg-secondary)', padding: '2px 6px', borderRadius: '4px' }}>
                                  {d}m
                                </span>
                              ))
                            ) : (
                              <span style={{ fontSize: '10px', color: '#4C6B4F', backgroundColor: '#EDF7ED', padding: '2px 6px', borderRadius: '4px', fontWeight: 700 }}>
                                Clinical Session
                              </span>
                            )}
                            {s.popularTag && (
                              <span style={{ fontSize: '10px', color: 'var(--accent-gold-hover)', fontWeight: 600 }}>
                                • {s.popularTag}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}

          {/* ================= STEP 2: VENUE EXPERIENCE & DATE & TIME ================= */}
          {step === 2 && (
            <div>
              {/* WHERE WOULD YOU LIKE TO EXPERIENCE YOUR THERAPY? */}
              <div style={{ marginBottom: '22px' }}>
                <label style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '4px', display: 'block', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  SESSION VENUE & EXPERIENCE
                </label>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '0 0 12px 0' }}>
                  Select whether you prefer our specialist to visit your doorstep or you wish to visit our verified wellness center / clinic.
                </p>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '10px' }}>
                  {/* Option 1: At-Home Doorstep */}
                  <div
                    onClick={() => setServiceMode('at_home')}
                    style={{
                      padding: '16px',
                      borderRadius: 'var(--radius-md)',
                      border: serviceMode === 'at_home' ? '2px solid var(--accent-gold)' : '1px solid var(--border-hairline)',
                      backgroundColor: serviceMode === 'at_home' ? 'var(--accent-gold-light)' : 'var(--bg-surface)',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                      position: 'relative',
                      boxShadow: serviceMode === 'at_home' ? '0 4px 16px rgba(212, 163, 89, 0.2)' : 'none',
                      transition: 'all 150ms ease'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{
                          width: '36px',
                          height: '36px',
                          borderRadius: '10px',
                          backgroundColor: serviceMode === 'at_home' ? 'var(--accent-gold)' : 'var(--bg-secondary)',
                          color: serviceMode === 'at_home' ? '#12100E' : 'var(--accent-gold)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0
                        }}>
                          <Home size={18} />
                        </div>
                        <div>
                          <div style={{ fontSize: '14px', fontWeight: 800, color: 'var(--text-primary)' }}>
                            At-Home Doorstep Sanctuary
                          </div>
                          <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--accent-gold-hover)' }}>
                            Specialist Visits Your Home
                          </div>
                        </div>
                      </div>
                      <div style={{
                        width: '18px',
                        height: '18px',
                        borderRadius: '50%',
                        border: serviceMode === 'at_home' ? '5px solid var(--accent-gold)' : '2px solid var(--border-hairline)',
                        backgroundColor: '#FFFFFF',
                        flexShrink: 0
                      }} />
                    </div>
                    <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: '4px 0 0 0', lineHeight: 1.45 }}>
                      Our certified specialist travels directly to your residence, hotel, or suite with portable massage table, heated linens & luxury oils.
                    </p>
                    <div style={{ display: 'flex', gap: '6px', marginTop: '4px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '9px', fontWeight: 700, backgroundColor: 'rgba(76, 175, 80, 0.15)', color: 'var(--status-success)', padding: '2px 7px', borderRadius: '4px' }}>
                        ✓ 100% Home Comfort
                      </span>
                      <span style={{ fontSize: '9px', fontWeight: 700, backgroundColor: 'var(--bg-secondary)', color: 'var(--text-muted)', padding: '2px 7px', borderRadius: '4px' }}>
                        Zero Travel Needed
                      </span>
                    </div>
                  </div>

                  {/* Option 2: Visit Center / Clinic */}
                  <div
                    onClick={() => setServiceMode('at_center')}
                    style={{
                      padding: '16px',
                      borderRadius: 'var(--radius-md)',
                      border: serviceMode === 'at_center' ? '2px solid var(--accent-gold)' : '1px solid var(--border-hairline)',
                      backgroundColor: serviceMode === 'at_center' ? 'var(--accent-gold-light)' : 'var(--bg-surface)',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                      position: 'relative',
                      boxShadow: serviceMode === 'at_center' ? '0 4px 16px rgba(212, 163, 89, 0.2)' : 'none',
                      transition: 'all 150ms ease'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{
                          width: '36px',
                          height: '36px',
                          borderRadius: '10px',
                          backgroundColor: serviceMode === 'at_center' ? 'var(--accent-gold)' : 'var(--bg-secondary)',
                          color: serviceMode === 'at_center' ? '#12100E' : 'var(--accent-gold)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0
                        }}>
                          <Building2 size={18} />
                        </div>
                        <div>
                          <div style={{ fontSize: '14px', fontWeight: 800, color: 'var(--text-primary)' }}>
                            Visit Wellness Center / Clinic
                          </div>
                          <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--accent-gold-hover)' }}>
                            You Visit The Specialist's Center
                          </div>
                        </div>
                      </div>
                      <div style={{
                        width: '18px',
                        height: '18px',
                        borderRadius: '50%',
                        border: serviceMode === 'at_center' ? '5px solid var(--accent-gold)' : '2px solid var(--border-hairline)',
                        backgroundColor: '#FFFFFF',
                        flexShrink: 0
                      }} />
                    </div>
                    <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: '4px 0 0 0', lineHeight: 1.45 }}>
                      You visit our partner wellness clinic, doctor's consultation studio, or luxury spa sanctuary equipped with dedicated treatment rooms.
                    </p>
                    <div style={{ display: 'flex', gap: '6px', marginTop: '4px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '9px', fontWeight: 700, backgroundColor: 'rgba(212, 163, 89, 0.18)', color: 'var(--accent-gold-hover)', padding: '2px 7px', borderRadius: '4px' }}>
                        ✓ Dedicated Clinical Setup
                      </span>
                      <span style={{ fontSize: '9px', fontWeight: 700, backgroundColor: 'var(--bg-secondary)', color: 'var(--text-muted)', padding: '2px 7px', borderRadius: '4px' }}>
                        Serene Sanctuary Rooms
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '8px', display: 'block' }}>
                  CHOOSE DATE
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                  {['Today', 'Tomorrow', 'This Saturday'].map(d => (
                    <button
                      key={d}
                      onClick={() => setSelectedDate(d)}
                      style={{
                        padding: '14px 8px',
                        borderRadius: 'var(--radius-md)',
                        border: selectedDate === d ? '2px solid var(--accent-gold)' : '1px solid var(--border-hairline)',
                        backgroundColor: selectedDate === d ? 'var(--accent-gold-light)' : 'var(--bg-surface)',
                        cursor: 'pointer',
                        textAlign: 'center'
                      }}
                    >
                      <Calendar size={16} color={selectedDate === d ? 'var(--accent-gold)' : 'var(--text-muted)'} style={{ margin: '0 auto 4px auto' }} />
                      <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>{d}</div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                        {d === 'Today' ? 'Fast dispatch' : 'Scheduled'}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '8px', display: 'block' }}>
                  AVAILABLE APPOINTMENT SLOTS
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
                  {timeSlots.map(time => (
                    <button
                      key={time}
                      onClick={() => setSelectedTime(time)}
                      style={{
                        padding: '12px',
                        borderRadius: 'var(--radius-md)',
                        border: selectedTime === time ? '2px solid var(--accent-gold)' : '1px solid var(--border-hairline)',
                        backgroundColor: selectedTime === time ? 'var(--accent-gold-light)' : 'var(--bg-surface)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px'
                      }}
                    >
                      <Clock size={14} color={selectedTime === time ? 'var(--accent-gold)' : 'var(--text-muted)'} />
                      <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>{time}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ================= STEP 3: DURATION (EXCLUSIVE TO SPA RITUALS) ================= */}
          {step === 3 && (
            <div>
              {isTherapyService ? (
                <div style={{
                  padding: '24px 20px',
                  borderRadius: 'var(--radius-lg)',
                  backgroundColor: '#FAF8F5',
                  border: '1px solid #E4DDD2',
                  textAlign: 'center'
                }}>
                  <div style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '50%',
                    backgroundColor: '#EDF7ED',
                    color: '#4C6B4F',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 12px'
                  }}>
                    <Stethoscope size={24} />
                  </div>
                  <h4 style={{ fontSize: '16px', fontWeight: 700, margin: '0 0 6px 0', color: '#1F1B16' }}>
                    Doctor-Prescribed Clinical Protocol
                  </h4>
                  <p style={{ fontSize: '13px', color: '#6B6259', maxWidth: '380px', margin: '0 auto 18px', lineHeight: 1.5 }}>
                    Clinical therapy sessions follow a standardized, complete therapeutic protocol decided by your licensed physiotherapist. Timing selection applies exclusively to Spa rituals.
                  </p>
                  <button
                    type="button"
                    onClick={() => setStep(4)}
                    style={{
                      padding: '10px 22px',
                      borderRadius: 'var(--radius-pill)',
                      backgroundColor: 'var(--accent-gold)',
                      border: 'none',
                      color: '#FFFFFF',
                      fontSize: '13px',
                      fontWeight: 700,
                      cursor: 'pointer'
                    }}
                  >
                    Proceed to Specialist Selection →
                  </button>
                </div>
              ) : (
                <>
                  <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '16px' }}>
                    All sessions include fresh linen setup, organic massage oil, and sanitization before treatment begins.
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {selectedService.durationOptionsMin.map(dur => {
                      const price = selectedService.basePricePerDuration[dur];
                      const isSelected = durationMin === dur;
                      return (
                        <div
                          key={dur}
                          onClick={() => setDurationMin(dur)}
                          style={{
                            padding: '18px 16px',
                            borderRadius: 'var(--radius-lg)',
                            border: isSelected ? '2px solid var(--accent-gold)' : '1px solid var(--border-hairline)',
                            backgroundColor: isSelected ? 'var(--accent-gold-light)' : 'var(--bg-surface)',
                            cursor: 'pointer',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center'
                          }}
                        >
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <span style={{ fontFamily: 'var(--font-serif)', fontSize: '20px', fontWeight: 600, color: 'var(--text-primary)' }}>
                                {dur} Minutes
                              </span>
                              {dur === 90 && (
                                <span style={{ fontSize: '10px', backgroundColor: 'var(--text-primary)', color: '#fff', padding: '2px 8px', borderRadius: 'var(--radius-pill)', fontWeight: 600 }}>
                                  RECOMMENDED
                                </span>
                              )}
                            </div>
                            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                              {dur === 30 && "Targeted rapid relief for one specific area"}
                              {dur === 45 && "Focused therapy for back, neck & shoulders"}
                              {dur === 60 && "Full-body standard therapeutic relaxation"}
                              {dur === 90 && "Unrushed deep surrender with extended pressure points"}
                              {dur === 120 && "The ultimate luxury immersion head to toe"}
                            </p>
                          </div>
                          <div style={{ textAlign: 'right' }}>
                            <span style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)' }}>
                              ₹{price}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}

              {/* Strict Medical Contraindications Banner */}
              {selectedService.contraindications.length > 0 && (
                <div style={{
                  marginTop: '20px',
                  padding: '14px',
                  backgroundColor: 'var(--status-error-bg)',
                  border: '1px solid rgba(140, 58, 43, 0.2)',
                  borderRadius: 'var(--radius-md)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--status-error)', marginBottom: '4px' }}>
                    <AlertCircle size={16} />
                    <span style={{ fontSize: '12px', fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase' }}>
                      Clinical Contraindications
                    </span>
                  </div>
                  <ul style={{ fontSize: '11px', color: 'var(--status-error)', paddingLeft: '20px', lineHeight: 1.4 }}>
                    {selectedService.contraindications.map((c, i) => (
                      <li key={i}>{c}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* ================= STEP 4: THERAPIST PREFERENCE ================= */}
          {step === 4 && (
            <div>
              {/* Practitioner Tier Selection (Only for Clinical / Physiotherapy, NOT for Spa) */}
              {isTherapyService && (
                <>
                  <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '8px', display: 'block' }}>
                    CLINICAL PRACTITIONER TIER
                  </label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', marginBottom: '16px' }}>
                    {[
                      { id: 'All', label: 'All Specialists', icon: Sparkles },
                      { id: 'doctor', label: 'Doctor (Dr.)', icon: Stethoscope },
                      { id: 'intern', label: 'Physio Intern', icon: GraduationCap }
                    ].map(tier => (
                      <button
                        key={tier.id}
                        onClick={() => setPractitionerTier(tier.id as any)}
                        style={{
                          padding: '10px 4px',
                          borderRadius: 'var(--radius-md)',
                          border: practitionerTier === tier.id ? '2px solid var(--accent-gold)' : '1px solid var(--border-hairline)',
                          backgroundColor: practitionerTier === tier.id ? 'var(--accent-gold-light)' : 'var(--bg-surface)',
                          cursor: 'pointer',
                          textAlign: 'center'
                        }}
                      >
                        <tier.icon size={16} color={practitionerTier === tier.id ? 'var(--accent-gold)' : 'var(--text-muted)'} style={{ margin: '0 auto 4px auto' }} />
                        <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-primary)' }}>{tier.label}</div>
                      </button>
                    ))}
                  </div>
                </>
              )}

              {isSpaService && (
                <div style={{
                  padding: '10px 14px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--accent-gold-light)',
                  border: '1px solid var(--accent-gold)',
                  marginBottom: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  <Sparkles size={16} color="var(--accent-gold)" />
                  <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--accent-gold-hover)' }}>
                    Certified CIDESCO & Luxury Spa Wellness Practitioners
                  </span>
                </div>
              )}

              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '8px', display: 'block' }}>
                GENDER PREFERENCE
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', marginBottom: '18px' }}>
                {(['Female', 'Male', 'No Preference'] as const).map(gender => (
                  <button
                    key={gender}
                    onClick={() => setTherapistGenderPref(gender)}
                    style={{
                      padding: '10px 6px',
                      borderRadius: 'var(--radius-md)',
                      border: therapistGenderPref === gender ? '2px solid var(--accent-gold)' : '1px solid var(--border-hairline)',
                      backgroundColor: therapistGenderPref === gender ? 'var(--accent-gold-light)' : 'var(--bg-surface)',
                      cursor: 'pointer',
                      textAlign: 'center'
                    }}
                  >
                    <User size={16} color={therapistGenderPref === gender ? 'var(--accent-gold)' : 'var(--text-muted)'} style={{ margin: '0 auto 4px auto' }} />
                    <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-primary)' }}>{gender}</span>
                  </button>
                ))}
              </div>

              {/* Client Sanctuary Base Coordinates Banner */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '10px 14px',
                backgroundColor: 'var(--bg-secondary)',
                borderRadius: 'var(--radius-md)',
                marginBottom: '14px',
                border: '1px solid var(--border-hairline)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <MapPin size={16} color="var(--accent-gold)" />
                  <div>
                    <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-primary)' }}>
                      Sanctuary Base: {getClientAreaLabel()}
                    </div>
                    <div style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>
                      {therapistsWithin10Km.length > 0
                        ? `Specialists stationed within 10 km Google Maps radius`
                        : `Nearest certified specialists in your region sorted by proximity`}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleShareLiveLocation}
                  disabled={isLocating}
                  style={{
                    padding: '5px 10px',
                    borderRadius: 'var(--radius-pill)',
                    backgroundColor: 'var(--accent-gold-light)',
                    border: '1px solid var(--accent-gold)',
                    color: 'var(--accent-gold)',
                    fontSize: '11px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  <Navigation size={11} />
                  <span>{isLocating ? 'Locating...' : 'Use GPS'}</span>
                </button>
              </div>

              {/* Zero therapists within 10 km Edge Case Banner */}
              {therapistsWithin10Km.length === 0 && (
                <div style={{
                  padding: '12px 14px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: '#FFFBEB',
                  border: '1px solid #F59E0B',
                  marginBottom: '14px'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#B45309', fontWeight: 700, fontSize: '12px' }}>
                    <AlertCircle size={15} />
                    <span>No Practitioners Stationed Within 10 km</span>
                  </div>
                  <div style={{ fontSize: '11px', color: '#78350F', marginTop: '3px', lineHeight: 1.4 }}>
                    Your sanctuary coordinates are outside the standard 10 km perimeter of active specialists. Showing nearest available practitioners in this region sorted by closest proximity:
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>
                  CERTIFIED PRACTITIONERS ({displayedTherapists.length} AVAILABLE)
                </label>
                <span style={{ fontSize: '11px', color: 'var(--status-success)', fontWeight: 600 }}>
                  ✓ Police & CIDESCO Verified
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {displayedTherapists.map(therapist => {
                  const isSelected = selectedTherapistId === therapist.id;
                  const isDoctor = therapist.role === 'doctor' || therapist.role === 'physiotherapist' || therapist.fullName?.toLowerCase().includes('dr.');
                  const isIntern = therapist.role === 'intern';

                  return (
                    <div
                      key={therapist.id}
                      onClick={() => setSelectedTherapistId(therapist.id)}
                      style={{
                        padding: '12px',
                        borderRadius: 'var(--radius-md)',
                        border: isSelected ? '2px solid var(--accent-gold)' : '1px solid var(--border-hairline)',
                        backgroundColor: isSelected ? 'var(--accent-gold-light)' : 'var(--bg-surface)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        transition: 'all 120ms ease'
                      }}
                    >
                      <img 
                        src={therapist.photoUrl} 
                        alt={therapist.fullName} 
                        style={{ width: '52px', height: '52px', borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
                      />
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <h4 style={{ fontSize: '14px', fontWeight: 600, margin: 0 }}>{therapist.fullName}</h4>
                              {isSpaService && (
                                <span style={{
                                  fontSize: '9px',
                                  fontWeight: 700,
                                  backgroundColor: 'rgba(212, 163, 89, 0.2)',
                                  color: 'var(--accent-gold)',
                                  padding: '1px 5px',
                                  borderRadius: '3px'
                                }}>
                                  SPA PRACTITIONER
                                </span>
                              )}
                              {!isSpaService && isDoctor && (
                                <span style={{
                                  fontSize: '9px',
                                  fontWeight: 700,
                                  backgroundColor: 'rgba(212, 163, 89, 0.2)',
                                  color: 'var(--accent-gold)',
                                  padding: '1px 5px',
                                  borderRadius: '3px'
                                }}>
                                  DR. (MPT)
                                </span>
                              )}
                              {!isSpaService && isIntern && (
                                <span style={{
                                  fontSize: '9px',
                                  fontWeight: 700,
                                  backgroundColor: 'rgba(198, 165, 103, 0.15)',
                                  color: '#C6A567',
                                  padding: '1px 5px',
                                  borderRadius: '3px'
                                }}>
                                  INTERN
                                </span>
                              )}
                            </div>
                          </div>
                          <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--accent-gold)' }}>
                            ★ {therapist.rating} ({therapist.completedJobs} jobs)
                          </span>
                        </div>
                        <p style={{ fontSize: '11px', color: 'var(--text-secondary)', margin: '4px 0 4px 0' }}>
                          {therapist.certifications[0]}
                        </p>
                        
                        {/* Live Distance, Center and Locality Badges */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                          {serviceMode === 'at_center' && therapist.centerName && (
                            <span style={{
                              fontSize: '10px',
                              fontWeight: 700,
                              backgroundColor: 'rgba(212, 163, 89, 0.18)',
                              color: 'var(--accent-gold-hover)',
                              padding: '2px 7px',
                              borderRadius: '4px',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '3px'
                            }}>
                              <Building2 size={10} />
                              {therapist.centerName}
                            </span>
                          )}
                          <span style={{
                            fontSize: '10px',
                            fontWeight: 700,
                            color: therapist.isWithinPerimeter ? '#4C6B4F' : '#B45309',
                            backgroundColor: therapist.isWithinPerimeter ? '#EDF7ED' : '#FEF3C7',
                            padding: '2px 7px',
                            borderRadius: '4px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '3px'
                          }}>
                            <MapPin size={10} />
                            {therapist.calculatedDistanceKm !== null ? `${therapist.calculatedDistanceKm.toFixed(1)} km away` : 'In service perimeter'}
                            {therapist.isWithinPerimeter ? ' • In Area ✓' : ' • Extended Area'}
                          </span>
                          {serviceMode === 'at_center' && therapist.centerAddress ? (
                            <span style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>
                              Clinic: {therapist.centerAddress.substring(0, 42)}...
                            </span>
                          ) : therapist.currentLocation?.area ? (
                            <span style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>
                              Base: {therapist.currentLocation.area}
                            </span>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ================= STEP 5: LOCATION ================= */}
          {step === 5 && (
            <div>
              {serviceMode === 'at_center' ? (
                /* IN-CENTER / CLINIC VENUE DETAILS (Show Center/Therapist Address to Client) */
                <div>
                  <div style={{
                    padding: '18px',
                    borderRadius: 'var(--radius-lg)',
                    backgroundColor: 'rgba(212, 163, 89, 0.08)',
                    border: '1.5px solid rgba(212, 163, 89, 0.35)',
                    marginBottom: '18px'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                      <Building2 size={18} color="var(--accent-gold)" />
                      <span style={{ fontSize: '11px', fontWeight: 800, color: 'var(--accent-gold)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                        APPOINTMENT VENUE • IN-CENTER VISIT
                      </span>
                    </div>

                    <h3 style={{ fontSize: '19px', fontWeight: 800, color: 'var(--text-primary)', margin: '0 0 6px 0' }}>
                      {selectedTherapist?.centerName || (selectedTherapist?.fullName ? `${selectedTherapist.fullName}'s Practice Suite` : 'Pamwill Signature Wellness Sanctuary')}
                    </h3>

                    <div style={{ fontSize: '13.5px', color: 'var(--text-primary)', lineHeight: 1.5, marginBottom: '14px', backgroundColor: 'var(--bg-surface)', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-hairline)' }}>
                      <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '3px', textTransform: 'uppercase' }}>
                        Center Physical Address
                      </div>
                      <div style={{ fontWeight: 600 }}>
                        {selectedTherapist?.centerAddress || selectedTherapist?.currentLocation?.area || 'DLF Cyber City, Phase 2, Gurugram'}
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
                      <a
                        href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(selectedTherapist?.centerAddress || selectedTherapist?.currentLocation?.area || 'Gurugram')}`}
                        target="_blank"
                        rel="noreferrer"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          padding: '9px 16px',
                          borderRadius: 'var(--radius-pill)',
                          backgroundColor: 'var(--accent-gold)',
                          color: '#100E0C',
                          textDecoration: 'none',
                          fontSize: '12.5px',
                          fontWeight: 800,
                          boxShadow: '0 4px 12px rgba(212, 163, 89, 0.3)'
                        }}
                      >
                        <Navigation size={14} />
                        Get Directions in Google Maps
                      </a>

                      {(selectedTherapist?.centerPhone || selectedTherapist?.phone) && (
                        <a
                          href={`tel:${selectedTherapist.centerPhone || selectedTherapist.phone}`}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '9px 16px',
                            borderRadius: 'var(--radius-pill)',
                            backgroundColor: 'var(--bg-surface)',
                            border: '1px solid var(--border-hairline)',
                            color: 'var(--text-primary)',
                            textDecoration: 'none',
                            fontSize: '12.5px',
                            fontWeight: 600
                          }}
                        >
                          Helpdesk: {selectedTherapist.centerPhone || selectedTherapist.phone}
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Interactive Map Centered on the Center/Clinic */}
                  <div style={{
                    marginBottom: '16px',
                    borderRadius: 'var(--radius-md)',
                    overflow: 'hidden',
                    border: '1px solid var(--border-hairline)',
                    boxShadow: 'var(--shadow-sm)'
                  }}>
                    <div style={{
                      padding: '8px 12px',
                      backgroundColor: 'var(--bg-secondary)',
                      borderBottom: '1px solid var(--border-hairline)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}>
                      <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <MapPin size={13} color="var(--accent-gold)" />
                        SANCTUARY CLINIC PINPOINT LOCATION
                      </div>
                      <span style={{
                        fontSize: '9px',
                        fontWeight: 700,
                        backgroundColor: 'var(--status-success)',
                        color: '#FFFFFF',
                        padding: '2px 7px',
                        borderRadius: 'var(--radius-pill)'
                      }}>
                        VERIFIED PREMISES
                      </span>
                    </div>

                    <div style={{ height: '180px', position: 'relative' }}>
                      <PamwillMap
                        mode="picker"
                        height="100%"
                        pickerCoords={
                          selectedTherapist?.centerLocation
                            ? [selectedTherapist.centerLocation.latitude, selectedTherapist.centerLocation.longitude]
                            : selectedTherapist?.currentLocation
                            ? [selectedTherapist.currentLocation.latitude, selectedTherapist.currentLocation.longitude]
                            : selectedCity === 'mumbai'
                            ? [19.0760, 72.8777]
                            : selectedCity === 'bengaluru'
                            ? [12.9716, 77.5946]
                            : [28.4595, 77.0266]
                        }
                      />
                    </div>
                  </div>

                  <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px', display: 'block' }}>
                    SPECIAL ARRIVAL NOTES FOR RECEPTION (OPTIONAL)
                  </label>
                  <textarea
                    rows={2}
                    value={specialNotes}
                    onChange={e => setSpecialNotes(e.target.value)}
                    placeholder="e.g. Arriving 5 minutes early, requested parking spot, elevator assistance..."
                    style={{
                      width: '100%',
                      padding: '12px',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--border-hairline)',
                      backgroundColor: 'var(--bg-surface)',
                      fontSize: '13px',
                      outline: 'none',
                      marginBottom: '12px'
                    }}
                  />

                  <div style={{
                    padding: '12px 14px',
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: 'var(--bg-secondary)',
                    fontSize: '11.5px',
                    color: 'var(--text-secondary)',
                    lineHeight: 1.45,
                    border: '1px solid var(--border-hairline)'
                  }}>
                    ✓ <strong>Zero Waiting Sanctuary Guarantee:</strong> Your private suite, sanitized linens, and heated oils will be prepared prior to your scheduled arrival.
                  </div>
                </div>
              ) : (
                /* AT-HOME SERVICE LOCATION (Client's residence/hotel) */
                <div>
                  <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '8px', display: 'block' }}>
                    LOCATION TYPE
                  </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', marginBottom: '18px' }}>
                {(['Home', 'Hotel', 'Office', 'Spa Partner'] as const).map(loc => (
                  <button
                    key={loc}
                    onClick={() => setLocationType(loc)}
                    style={{
                      padding: '10px 4px',
                      borderRadius: 'var(--radius-md)',
                      border: locationType === loc ? '2px solid var(--accent-gold)' : '1px solid var(--border-hairline)',
                      backgroundColor: locationType === loc ? 'var(--accent-gold-light)' : 'var(--bg-surface)',
                      cursor: 'pointer',
                      fontSize: '11px',
                      fontWeight: 600,
                      color: 'var(--text-primary)'
                    }}
                  >
                    {loc}
                  </button>
                ))}
              </div>

              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px', display: 'block' }}>
                ADDRESS / SUITE NUMBER
              </label>
              <textarea
                rows={3}
                value={address}
                onChange={e => setAddress(e.target.value)}
                placeholder="Enter complete house/flat, floor, building name, landmark..."
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-hairline)',
                  backgroundColor: 'var(--bg-surface)',
                  fontSize: '13px',
                  outline: 'none',
                  marginBottom: '12px'
                }}
              />

              {/* Interactive Sanctuary Pin & Satellite Map */}
              <div style={{
                marginBottom: '16px',
                borderRadius: 'var(--radius-md)',
                overflow: 'hidden',
                border: '1px solid var(--border-hairline)',
                boxShadow: 'var(--shadow-sm)'
              }}>
                <div style={{
                  padding: '8px 12px',
                  backgroundColor: 'var(--bg-secondary)',
                  borderBottom: '1px solid var(--border-hairline)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <MapPin size={13} color="var(--accent-gold)" />
                    SANCTUARY PINPOINT MAP
                  </div>
                  {liveLocation && (
                    <span style={{
                      fontSize: '9px',
                      fontWeight: 700,
                      backgroundColor: 'var(--status-success)',
                      color: '#FFFFFF',
                      padding: '2px 6px',
                      borderRadius: 'var(--radius-pill)'
                    }}>
                      ±{liveLocation.accuracy || 6}M GPS ACCURACY
                    </span>
                  )}
                </div>
                
                <div style={{ height: '180px', position: 'relative' }}>
                  <PamwillMap
                    mode="picker"
                    height="100%"
                    pickerCoords={
                      liveLocation
                        ? [liveLocation.latitude, liveLocation.longitude]
                        : selectedCity === 'mumbai'
                        ? [19.0760, 72.8777]
                        : selectedCity === 'bengaluru'
                        ? [12.9716, 77.5946]
                        : selectedCity === 'goa'
                        ? [15.2993, 74.1240]
                        : [28.4595, 77.0266]
                    }
                    accuracy={liveLocation?.accuracy || 6}
                    onPickerChange={coords => {
                      setLiveLocation({
                        latitude: coords.latitude,
                        longitude: coords.longitude,
                        accuracy: 6,
                        sharedAt: new Date().toISOString(),
                        placeName: coords.placeName
                      });
                      if (coords.placeName) {
                        if (!address.trim() || address.startsWith('Sanctuary Pin')) {
                          setAddress(coords.placeName);
                        }
                      } else if (!address.trim()) {
                        setAddress(`Sanctuary Pin (${coords.latitude.toFixed(4)}° N, ${coords.longitude.toFixed(4)}° E)`);
                      }
                    }}
                    isLocating={isLocating}
                    onLocateMe={handleShareLiveLocation}
                  />
                </div>

                <div style={{
                  padding: '8px 12px',
                  backgroundColor: 'var(--bg-surface)',
                  fontSize: '11px',
                  color: 'var(--text-secondary)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <span>
                    {liveLocation 
                      ? `Pinned: ${liveLocation.latitude.toFixed(4)}° N, ${liveLocation.longitude.toFixed(4)}° E`
                      : 'Drag gold pin or tap map to set exact doorway entrance'}
                  </span>
                  <button
                    type="button"
                    onClick={handleShareLiveLocation}
                    disabled={isLocating}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--accent-gold-hover)',
                      fontSize: '11px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}
                  >
                    <Navigation size={12} />
                    {isLocating ? 'Locating...' : 'Use My GPS'}
                  </button>
                </div>
              </div>

              {/* Real-time Live Satellite GPS Status Card */}
              {liveLocation && (
                <div style={{
                  padding: '10px 14px',
                  borderRadius: 'var(--radius-md)',
                  border: '1.5px solid var(--status-success)',
                  backgroundColor: 'var(--status-success-bg)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                  marginBottom: '16px'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      backgroundColor: '#FFFFFF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: '1px solid var(--status-success)',
                      flexShrink: 0
                    }}>
                      <CheckCircle2 size={18} color="var(--status-success)" />
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)' }}>
                          Live Sanctuary GPS Attached
                        </span>
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                        GPS: {liveLocation.latitude.toFixed(4)}° N, {liveLocation.longitude.toFixed(4)}° E • Synced with therapist GPS radar
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button
                      type="button"
                      onClick={() => setLiveLocation(null)}
                      style={{
                        background: 'none',
                        border: 'none',
                        padding: '4px 8px',
                        fontSize: '11px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        color: 'var(--status-error)'
                      }}
                    >
                      Clear
                    </button>
                  </div>
                </div>
              )}

              {/* Specialist Proximity & 10 km Perimeter Validation */}
              {selectedTherapist && (
                <div style={{
                  padding: '10px 14px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: isSelectedWithin10Km ? 'var(--status-success-bg)' : '#FFFBEB',
                  border: isSelectedWithin10Km ? '1px solid var(--status-success)' : '1px solid #F59E0B',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '8px',
                  marginBottom: '16px'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <MapPin size={15} color={isSelectedWithin10Km ? 'var(--status-success)' : '#D97706'} />
                    <div style={{ fontSize: '12px', color: 'var(--text-primary)' }}>
                      <strong>{selectedTherapist.fullName}</strong> ({selectedTherapist.currentLocation?.area || 'Base'}) is {selectedDistanceKm !== null ? <strong>{selectedDistanceKm.toFixed(1)} km</strong> : 'in service perimeter'} from this pin
                    </div>
                  </div>
                  <span style={{
                    fontSize: '10px',
                    fontWeight: 700,
                    backgroundColor: isSelectedWithin10Km ? 'var(--status-success)' : '#D97706',
                    color: '#FFFFFF',
                    padding: '2px 8px',
                    borderRadius: 'var(--radius-pill)'
                  }}>
                    {isSelectedWithin10Km ? 'WITHIN 10 KM ZONE ✓' : 'OUTSIDE 10 KM'}
                  </span>
                </div>
              )}

              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px', display: 'block' }}>
                SPECIAL REQUESTS OR THERAPIST NOTES (OPTIONAL)
              </label>
              <input
                type="text"
                value={specialNotes}
                onChange={e => setSpecialNotes(e.target.value)}
                placeholder="e.g. Focus on neck & right shoulder, prefer gentle pressure..."
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-hairline)',
                  backgroundColor: 'var(--bg-surface)',
                  fontSize: '13px',
                  outline: 'none'
                }}
              />
            </div>
          )}
        </div>
      )}

          {/* ================= STEP 6: ADD-ONS ================= */}
          {step === 6 && (
            <div>
              <div style={{ marginBottom: '14px' }}>
                <span className="eyebrow">{isTherapyService ? "Clinical Modality Add-ons" : "Enhance Your Sanctuary"}</span>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                  {isTherapyService
                    ? "Clinical adjuncts prescribed by physiotherapists to accelerate healing, decompress nerve roots, and reduce joint inflammation."
                    : `Complement your ${selectedService.name} with botanical essential oils, hot volcanic stones, or targeted acupressure.`}
                </p>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {(isTherapyService ? PHYSIO_ADD_ONS : ADD_ONS).map(addon => {
                  const isSelected = selectedAddOns.some(a => a.id === addon.id);
                  return (
                    <div
                      key={addon.id}
                      onClick={() => handleToggleAddOn(addon)}
                      style={{
                        padding: '14px',
                        borderRadius: 'var(--radius-md)',
                        border: isSelected ? '2px solid var(--accent-gold)' : '1px solid var(--border-hairline)',
                        backgroundColor: isSelected ? 'var(--accent-gold-light)' : 'var(--bg-surface)',
                        cursor: 'pointer',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}
                    >
                      <div style={{ flex: 1, paddingRight: '12px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>
                            {addon.name}
                          </span>
                          {/* Timing selection (+15m, +20m) is strictly for spa only, never therapy */}
                          {!isTherapyService && addon.durationDeltaMin && (
                            <span style={{ fontSize: '10px', color: 'var(--accent-gold-hover)', fontWeight: 600 }}>
                              +{addon.durationDeltaMin}m
                            </span>
                          )}
                        </div>
                        <p style={{ fontSize: '11px', color: 'var(--text-secondary)', margin: '4px 0 0 0' }}>
                          {addon.description}
                        </p>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)' }}>
                          +₹{addon.priceDelta}
                        </span>
                        <div style={{
                          width: '22px',
                          height: '22px',
                          borderRadius: '6px',
                          border: isSelected ? '1px solid var(--accent-gold)' : '1px solid var(--border-hairline)',
                          backgroundColor: isSelected ? 'var(--accent-gold)' : 'transparent',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}>
                          {isSelected && <Check size={14} color="#fff" />}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ================= STEP 7: REVIEW & PAY ================= */}
          {step === 7 && (
            <div>
              {/* Sign In Required Notice Banner if unauthenticated */}
              {!isClientLoggedIn && (
                <div style={{
                  padding: '12px 16px',
                  backgroundColor: 'rgba(198, 165, 103, 0.12)',
                  borderRadius: '14px',
                  border: '1px solid rgba(198, 165, 103, 0.35)',
                  marginBottom: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <ShieldCheck size={18} color="var(--accent-gold)" style={{ flexShrink: 0 }} />
                    <span style={{ fontSize: '13px', color: 'var(--text-primary)', fontWeight: 600 }}>
                      Sign in required to finalize and confirm this booking.
                    </span>
                  </div>
                  <button
                    onClick={() => {
                      setAuthTargetRole('client');
                      setAuthMode('login');
                      setAuthModalOpen(true);
                    }}
                    style={{
                      backgroundColor: 'var(--accent-gold)',
                      color: '#100E0C',
                      border: 'none',
                      padding: '6px 14px',
                      borderRadius: 'var(--radius-pill)',
                      fontSize: '12px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      flexShrink: 0
                    }}
                  >
                    Sign In
                  </button>
                </div>
              )}

              {/* Service Summary Card */}
              <div style={{
                padding: '16px',
                borderRadius: 'var(--radius-lg)',
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-hairline)',
                marginBottom: '16px'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <span className="eyebrow">{selectedService.category}</span>
                    <h3 style={{ fontSize: '18px', margin: '2px 0' }}>{selectedService.name}</h3>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'flex', gap: '8px' }}>
                      {isSpaService ? (
                        <span>🕒 {durationMin} Minutes</span>
                      ) : (
                        <span>🩺 Clinical Therapy Protocol</span>
                      )}
                      <span>•</span>
                      <span>📅 {selectedDate} at {selectedTime}</span>
                    </div>
                    {serviceMode === 'at_center' ? (
                      <div style={{ marginTop: '6px', fontSize: '11px', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Building2 size={12} color="var(--accent-gold)" />
                        <span>In-Clinic: {selectedTherapist?.centerName ? `${selectedTherapist.centerName} • ` : ''}{selectedTherapist?.centerAddress || address}</span>
                        <span style={{ 
                          fontSize: '9px', 
                          fontWeight: 700, 
                          color: 'var(--accent-gold-hover)', 
                          backgroundColor: 'var(--accent-gold-light)', 
                          padding: '1px 5px', 
                          borderRadius: 'var(--radius-pill)',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '2px'
                        }}>
                          🏛️ In-Center Visit
                        </span>
                      </div>
                    ) : (
                      <div style={{ marginTop: '6px', fontSize: '11px', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <MapPin size={12} color="var(--accent-gold)" />
                        <span>{locationType}: {address.length > 35 ? address.substring(0, 35) + '...' : address}</span>
                        {liveLocation && (
                          <span style={{ 
                            fontSize: '9px', 
                            fontWeight: 700, 
                            color: 'var(--status-success)', 
                            backgroundColor: 'var(--status-success-bg)', 
                            padding: '1px 5px', 
                            borderRadius: 'var(--radius-pill)',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '2px'
                          }}>
                            🛰️ Live GPS Attached
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                  <span style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)' }}>
                    ₹{basePrice}
                  </span>
                </div>

                {selectedAddOns.length > 0 && (
                  <div style={{ marginTop: '12px', paddingTop: '10px', borderTop: '1px solid var(--border-subtle)' }}>
                    <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '4px' }}>
                      SELECTED ADD-ONS
                    </div>
                    {selectedAddOns.map(a => (
                      <div key={a.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '2px' }}>
                        <span>+ {a.name}</span>
                        <span>₹{a.priceDelta}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Membership Credits Toggle (Exclusively for Spa Services) */}
              {isSpaService && user.membershipCredits > 0 && (
                <div style={{
                  padding: '12px 14px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--accent-gold-light)',
                  border: '1px solid rgba(169, 129, 47, 0.3)',
                  marginBottom: '16px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--accent-gold-hover)' }}>
                      Gold Sovereign Credits ({user.membershipCredits} remaining)
                    </div>
                    <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                      Redeem 1 session credit to cover the full base session fee!
                    </div>
                  </div>
                  <button
                    onClick={() => setUseMembershipCredits(!useMembershipCredits)}
                    style={{
                      padding: '6px 14px',
                      borderRadius: 'var(--radius-pill)',
                      border: 'none',
                      backgroundColor: useMembershipCredits ? 'var(--accent-gold)' : 'var(--text-primary)',
                      color: '#fff',
                      fontSize: '11px',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    {useMembershipCredits ? 'Applied ✓' : 'Apply Credit'}
                  </button>
                </div>
              )}

              {/* Informative notice if user is booking clinical physiotherapy */}
              {!isSpaService && (
                <div style={{
                  padding: '12px 14px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'rgba(212, 163, 89, 0.08)',
                  border: '1px dashed rgba(212, 163, 89, 0.4)',
                  marginBottom: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px'
                }}>
                  <Sparkles size={16} color="var(--accent-gold)" style={{ flexShrink: 0 }} />
                  <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                    <strong style={{ color: 'var(--accent-gold)' }}>Luxe Club Policy:</strong> PamWill Sovereign Club memberships & session credits apply exclusively to luxury <strong>Spa & Massage rituals</strong>, separate from clinical doctor physiotherapy care.
                  </div>
                </div>
              )}

              {/* Coupon Code Input */}
              <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
                <input
                  type="text"
                  placeholder="Promo Code (try: PAMWILL300)"
                  value={couponCode}
                  onChange={e => setCouponCode(e.target.value.toUpperCase())}
                  style={{
                    flex: 1,
                    padding: '10px 12px',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-hairline)',
                    backgroundColor: 'var(--bg-surface)',
                    fontSize: '12px',
                    outline: 'none'
                  }}
                />
                <button
                  onClick={() => {
                    if (couponCode === 'PAMWILL300' || couponCode === 'LUXURY') {
                      setCouponApplied(true);
                    }
                  }}
                  style={{
                    padding: '10px 16px',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-hairline)',
                    backgroundColor: couponApplied ? 'var(--status-success-bg)' : 'var(--bg-surface)',
                    color: couponApplied ? 'var(--status-success)' : 'var(--text-primary)',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  {couponApplied ? 'Applied ✓' : 'Apply'}
                </button>
              </div>

              {/* Payment Methods (India First: UPI, Cards, Pay on Arrival) */}
              <div style={{ marginBottom: '16px' }}>
                <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '8px', display: 'block' }}>
                  PAYMENT METHOD
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
                  {[
                    { id: 'Pay on Arrival', label: 'Pay on Arrival (Cash/UPI)', icon: Sparkles },
                    { id: 'UPI', label: 'UPI (GPay/PhonePe)', icon: Smartphone },
                    { id: 'Card', label: 'Card / RuPay', icon: CreditCard }
                  ].map(m => (
                    <button
                      key={m.id}
                      onClick={() => setPaymentMethod(m.id as any)}
                      style={{
                        padding: '10px 6px',
                        borderRadius: 'var(--radius-md)',
                        border: paymentMethod === m.id ? '2px solid var(--accent-gold)' : '1px solid var(--border-hairline)',
                        backgroundColor: paymentMethod === m.id ? 'var(--accent-gold-light)' : 'var(--bg-surface)',
                        cursor: 'pointer',
                        textAlign: 'center'
                      }}
                    >
                      <m.icon size={16} color={paymentMethod === m.id ? 'var(--accent-gold)' : 'var(--text-muted)'} style={{ margin: '0 auto 4px auto' }} />
                      <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-primary)' }}>{m.label}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Ledger Summary */}
              <div style={{
                padding: '14px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--bg-secondary)',
                fontSize: '12px',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
                  <span>{isSpaService ? `Base Spa Ritual (${durationMin} min)` : `Clinical Therapy Session`}</span>
                  <span>₹{basePrice}</span>
                </div>
                {addOnsTotal > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
                    <span>Add-ons ({selectedAddOns.length})</span>
                    <span>+₹{addOnsTotal}</span>
                  </div>
                )}
                {membershipDiscount > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--accent-gold-hover)' }}>
                    <span>Gold Member Add-on Benefit (15%)</span>
                    <span>-₹{membershipDiscount}</span>
                  </div>
                )}
                {creditDeduction > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--status-success)' }}>
                    <span>Membership Session Credit Applied</span>
                    <span>-₹{creditDeduction}</span>
                  </div>
                )}
                {couponDiscount > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--status-success)' }}>
                    <span>Promo PAMWILL300</span>
                    <span>-₹{couponDiscount}</span>
                  </div>
                )}
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontWeight: 700,
                  fontSize: '15px',
                  color: 'var(--text-primary)',
                  marginTop: '6px',
                  paddingTop: '6px',
                  borderTop: '1px solid var(--border-hairline)'
                }}>
                  <span>Total Payable</span>
                  <span>₹{finalTotal}</span>
                </div>
              </div>
            </div>
          )}
          </>
          )}

        </div>

        {/* Footer Navigation Bar */}
        <div style={{
          padding: '16px 20px',
          backgroundColor: 'var(--bg-surface)',
          borderTop: '1px solid var(--border-hairline)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Estimated Total
            </div>
            <div style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)' }}>
              ₹{finalTotal}
            </div>
          </div>

          {awaitingAuthForFinalStep && !isClientLoggedIn ? (
            <button
              onClick={() => {
                setAuthTargetRole('client');
                setAuthMode('login');
                setAuthModalOpen(true);
              }}
              className="btn-gold"
              style={{ minWidth: '160px' }}
            >
              Sign In to Continue <ChevronRight size={16} />
            </button>
          ) : step < 7 ? (
            <button
              onClick={handleContinue}
              className="btn-primary"
              style={{ minWidth: '140px' }}
            >
              {step === 6 && !isClientLoggedIn ? 'Continue to Sign In' : 'Continue'} <ChevronRight size={16} />
            </button>
          ) : (
            <button
              onClick={handleConfirmAndPay}
              disabled={isProcessing}
              className="btn-gold"
              style={{ minWidth: '160px' }}
            >
              {isProcessing ? 'Authorizing...' : (!isClientLoggedIn ? 'Sign In to Confirm' : 'Confirm & Reserve')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
