import React, { useState, useEffect } from 'react';
import { Lock, ShieldAlert, ArrowLeft, LogOut } from 'lucide-react';
import { usePamwill } from '../state/store';
import { firebaseSignInWithGoogle, onFirebaseAuthStateChange } from '../services/firebase';
import { AdminSidebar, AdminSection } from './components/AdminSidebar';
import { AdminOverviewKPI } from './screens/AdminOverviewKPI';
import { TherapistVerificationQueue } from './screens/TherapistVerificationQueue';
import { LiveBookingsControlRoom } from './screens/LiveBookingsControlRoom';
import { ServiceCatalogManager } from './screens/ServiceCatalogManager';
import { IndianCitiesManager } from './screens/IndianCitiesManager';
import { CommissionsMembershipsView } from './screens/CommissionsMembershipsView';
import { DoctorPayoutRequestsView } from './screens/DoctorPayoutRequestsView';
import { TrainingInternshipManager } from './screens/TrainingInternshipManager';
import { ContactInquiriesManager } from './screens/ContactInquiriesManager';
import { VouchersPromotionsManager } from './screens/VouchersPromotionsManager';
import { StoreInventoryManager } from './screens/StoreInventoryManager';
import { StoreOrdersManager } from './screens/StoreOrdersManager';

const ADMIN_SESSION_KEY = 'pamwill_admin_authenticated';

function getAllowedAdminEmails(): string[] {
  const raw = import.meta.env.VITE_ADMIN_EMAILS || '';
  return raw
    .split(',')
    .map((e: string) => e.trim().toLowerCase())
    .filter(Boolean);
}

export const AdminConsoleRoot: React.FC = () => {
  const { therapists, bookings, payoutRequests, trainingApplications, connectInquiries, setCurrentRole } = usePamwill();
  const [currentSection, setCurrentSection] = useState<AdminSection>('overview');
  const [isAdminAuthed, setIsAdminAuthed] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return sessionStorage.getItem(ADMIN_SESSION_KEY) === 'true';
    }
    return false;
  });
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  useEffect(() => {
    const allowedEmails = getAllowedAdminEmails();
    if (allowedEmails.length === 0) return;

    const unsub = onFirebaseAuthStateChange(fbUser => {
      if (fbUser?.email && allowedEmails.includes(fbUser.email.toLowerCase())) {
        sessionStorage.setItem(ADMIN_SESSION_KEY, 'true');
        setIsAdminAuthed(true);
      }
    });
    return () => unsub();
  }, []);

  const handlePasscodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passcode.trim()) {
      setAuthError('Please enter the admin passcode.');
      return;
    }
    setIsVerifying(true);
    setAuthError('');

    try {
      const res = await fetch('/api/admin-auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcode.trim() })
      });
      const data = await res.json();
      if (res.ok && data?.authenticated) {
        sessionStorage.setItem(ADMIN_SESSION_KEY, 'true');
        setIsAdminAuthed(true);
        setPasscode('');
        return;
      }
      setAuthError(data?.error || 'Invalid admin passcode.');
    } catch {
      setAuthError('Admin auth service unavailable. Configure ADMIN_PASSCODE on Vercel or sign in with an authorized Google admin email.');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleGoogleAdminSignIn = async () => {
    setAuthError('');
    setIsVerifying(true);
    const allowedEmails = getAllowedAdminEmails();
    const { user: fbUser, error } = await firebaseSignInWithGoogle();
    setIsVerifying(false);

    if (error || !fbUser?.email) {
      setAuthError('Google Sign-In failed or was cancelled.');
      return;
    }
    if (allowedEmails.length === 0 || !allowedEmails.includes(fbUser.email.toLowerCase())) {
      setAuthError(`Access denied for ${fbUser.email}. Add this email to VITE_ADMIN_EMAILS to grant admin access.`);
      return;
    }
    sessionStorage.setItem(ADMIN_SESSION_KEY, 'true');
    setIsAdminAuthed(true);
  };

  const handleAdminLock = () => {
    sessionStorage.removeItem(ADMIN_SESSION_KEY);
    setIsAdminAuthed(false);
    setPasscode('');
  };

  if (!isAdminAuthed) {
    return (
      <div style={{
        minHeight: '100vh',
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'var(--bg-primary)',
        color: 'var(--text-primary)',
        padding: '24px'
      }}>
        <div style={{
          width: '100%',
          maxWidth: '420px',
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-hairline)',
          borderRadius: '20px',
          padding: '32px',
          boxShadow: '0 20px 50px rgba(0,0,0,0.18)'
        }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '14px',
            backgroundColor: 'rgba(169, 129, 47, 0.14)',
            border: '1px solid rgba(169, 129, 47, 0.35)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '18px'
          }}>
            <Lock size={22} color="var(--accent-gold)" />
          </div>

          <h1 style={{ fontSize: '22px', fontWeight: 700, margin: '0 0 6px 0' }}>
            PamWill Admin Console
          </h1>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: '0 0 22px 0', lineHeight: 1.5 }}>
            Restricted operations workbench. Authenticate with your admin passcode or an authorized Google admin account.
          </p>

          {authError && (
            <div style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '8px',
              padding: '10px 12px',
              borderRadius: '10px',
              backgroundColor: 'rgba(220, 38, 38, 0.12)',
              border: '1px solid rgba(220, 38, 38, 0.3)',
              color: '#F87171',
              fontSize: '12px',
              marginBottom: '16px',
              lineHeight: 1.4
            }}>
              <ShieldAlert size={16} style={{ flexShrink: 0, marginTop: '1px' }} />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handlePasscodeSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>
              Admin Passcode
            </label>
            <input
              type="password"
              value={passcode}
              onChange={e => setPasscode(e.target.value)}
              placeholder="Enter admin passcode"
              autoComplete="current-password"
              style={{
                width: '100%',
                padding: '11px 14px',
                borderRadius: '10px',
                border: '1px solid var(--border-hairline)',
                backgroundColor: 'var(--bg-secondary)',
                color: 'var(--text-primary)',
                fontSize: '14px',
                boxSizing: 'border-box'
              }}
            />
            <button
              type="submit"
              disabled={isVerifying}
              className="btn-gold"
              style={{
                width: '100%',
                padding: '12px',
                borderRadius: '10px',
                fontWeight: 700,
                fontSize: '14px',
                cursor: isVerifying ? 'not-allowed' : 'pointer'
              }}
            >
              {isVerifying ? 'Verifying...' : 'Unlock Admin Console'}
            </button>
          </form>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: '18px 0' }}>
            <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border-hairline)' }} />
            <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>OR</span>
            <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border-hairline)' }} />
          </div>

          <button
            type="button"
            onClick={handleGoogleAdminSignIn}
            disabled={isVerifying}
            style={{
              width: '100%',
              padding: '11px',
              borderRadius: '10px',
              border: '1px solid var(--border-hairline)',
              backgroundColor: 'var(--bg-secondary)',
              color: 'var(--text-primary)',
              fontSize: '13px',
              fontWeight: 600,
              cursor: isVerifying ? 'not-allowed' : 'pointer',
              marginBottom: '16px'
            }}
          >
            Sign in with Authorized Google Account
          </button>

          <button
            type="button"
            onClick={() => setCurrentRole('home')}
            style={{
              width: '100%',
              padding: '9px',
              background: 'transparent',
              border: 'none',
              color: 'var(--text-secondary)',
              fontSize: '12px',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px'
            }}
          >
            <ArrowLeft size={14} />
            <span>Back to PamWill Home</span>
          </button>
        </div>
      </div>
    );
  }

  const pendingCount = therapists.filter(t => t.status === 'Pending' || t.status === 'Under Review').length;
  const sosCount = bookings.filter(b => b.sosTriggered).length;
  const pendingPayoutsCount = payoutRequests.filter(p => p.status === 'Pending').length;
  const pendingTrainingCount = trainingApplications.filter(a => a.status === 'Pending').length;
  const pendingInquiriesCount = connectInquiries.filter(i => i.status === 'New').length;

  return (
    <div style={{
      display: 'flex',
      height: '100vh',
      width: '100%',
      backgroundColor: 'var(--bg-primary)',
      color: 'var(--text-primary)',
      overflow: 'hidden'
    }}>
      {/* Sidebar Navigation */}
      <AdminSidebar
        currentSection={currentSection}
        onSelectSection={sec => setCurrentSection(sec)}
        pendingVerificationsCount={pendingCount}
        sosAlertCount={sosCount}
        pendingPayoutsCount={pendingPayoutsCount}
        pendingTrainingCount={pendingTrainingCount}
        pendingInquiriesCount={pendingInquiriesCount}
      />

      {/* Main Administrative Workbench */}
      <main style={{
        flex: 1,
        overflowY: 'auto',
        padding: '32px 36px',
        backgroundColor: 'var(--bg-primary)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '12px' }}>
          <button
            type="button"
            onClick={handleAdminLock}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '7px 12px',
              borderRadius: '8px',
              border: '1px solid var(--border-hairline)',
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--text-secondary)',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            <LogOut size={13} />
            <span>Lock Console</span>
          </button>
        </div>
        {currentSection === 'overview' && <AdminOverviewKPI />}
        {currentSection === 'inquiries' && <ContactInquiriesManager />}
        {currentSection === 'payouts' && <DoctorPayoutRequestsView />}
        {currentSection === 'training' && <TrainingInternshipManager />}
        {currentSection === 'verification' && <TherapistVerificationQueue />}
        {currentSection === 'bookings' && <LiveBookingsControlRoom />}
        {currentSection === 'therapists' && <TherapistVerificationQueue />}
        {currentSection === 'services' && <ServiceCatalogManager />}
        {currentSection === 'cities' && <IndianCitiesManager />}
        {currentSection === 'commissions' && <CommissionsMembershipsView />}
        {currentSection === 'memberships' && <CommissionsMembershipsView />}
        {currentSection === 'vouchers' && <VouchersPromotionsManager />}
        {currentSection === 'inventory' && <StoreInventoryManager />}
        {currentSection === 'store_orders' && <StoreOrdersManager />}
      </main>
    </div>
  );
};
