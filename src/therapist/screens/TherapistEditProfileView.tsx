import React, { useState } from 'react';
import { 
  User, ShieldCheck, ArrowLeft, Save, CheckCircle2, 
  Upload, FileText, Building2, Phone, Mail 
} from 'lucide-react';
import { usePamwill } from '../../state/store';

export const TherapistEditProfileView: React.FC = () => {
  const { currentTherapist, setTherapistSubRoute, updateTherapistProfile } = usePamwill();

  const [fullName, setFullName] = useState(currentTherapist?.fullName || '');
  const [phone, setPhone] = useState(currentTherapist?.phone || '');
  const [email, setEmail] = useState(currentTherapist?.email || '');
  const [experienceYears, setExperienceYears] = useState(currentTherapist?.experienceYears?.toString() || '6');
  const [workingHours, setWorkingHours] = useState(currentTherapist?.workingHours || '08:00 AM - 08:00 PM');
  const [bankAccount, setBankAccount] = useState(currentTherapist?.bankAccount || 'HDFC Bank •••• 4091');
  const [upiId, setUpiId] = useState(currentTherapist?.upiId || 'dr.iyer@okhdfcbank');
  const [serviceMode, setServiceMode] = useState<'at_home' | 'at_center' | 'both'>(currentTherapist?.serviceMode || 'both');
  const [centerName, setCenterName] = useState(currentTherapist?.centerName || '');
  const [centerAddress, setCenterAddress] = useState(currentTherapist?.centerAddress || '');
  const [centerPhone, setCenterPhone] = useState(currentTherapist?.centerPhone || '');
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentTherapist?.id) {
      updateTherapistProfile(currentTherapist.id, {
        fullName,
        phone,
        email,
        experienceYears: Number(experienceYears) || 1,
        workingHours,
        bankAccount,
        upiId,
        serviceMode,
        centerName: (serviceMode === 'at_center' || serviceMode === 'both') ? centerName : undefined,
        centerAddress: (serviceMode === 'at_center' || serviceMode === 'both') ? centerAddress : undefined,
        centerPhone: (serviceMode === 'at_center' || serviceMode === 'both') ? centerPhone : undefined
      });
    }
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      setTherapistSubRoute('profile');
    }, 1500);
  };

  return (
    <div style={{ width: '100%', maxWidth: '100%', margin: '0', padding: '20px 16px 80px', boxSizing: 'border-box' }}>
      
      {/* Back button */}
      <div style={{ marginBottom: '20px' }}>
        <button
          onClick={() => setTherapistSubRoute('profile')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            background: 'none',
            border: 'none',
            color: 'var(--accent-gold)',
            fontSize: '13px',
            fontWeight: 600,
            cursor: 'pointer',
            padding: 0
          }}
        >
          <ArrowLeft size={16} /> Back to Profile
        </button>
      </div>

      <h1 style={{
        fontFamily: 'var(--font-serif)',
        fontSize: '28px',
        fontWeight: 700,
        color: 'var(--text-primary)',
        margin: '0 0 8px 0'
      }}>
        Edit Practitioner Credentials & KYC
      </h1>
      <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: '0 0 28px 0' }}>
        Keep your professional licensing, availability schedule, and bank payout coordinates up to date.
      </p>

      {savedSuccess && (
        <div style={{
          backgroundColor: 'rgba(76, 175, 80, 0.18)',
          border: '1px solid rgba(76, 175, 80, 0.4)',
          borderRadius: '16px',
          padding: '14px',
          textAlign: 'center',
          marginBottom: '24px',
          color: 'var(--status-success)',
          fontWeight: 700,
          fontSize: '13px'
        }}>
          ✓ Practitioner profile and payout credentials updated successfully!
        </div>
      )}

      <form onSubmit={handleSave} style={{
        backgroundColor: 'var(--bg-surface)',
        borderRadius: '24px',
        border: '1px solid var(--border-hairline)',
        padding: '32px',
        boxShadow: 'var(--shadow-card)',
        display: 'flex',
        flexDirection: 'column',
        gap: '20px'
      }}>
        
        {/* Basic Info */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
          <div>
            <label style={labelStyle}>Full Name (Including Title)</label>
            <input
              type="text"
              value={fullName}
              onChange={e => setFullName(e.target.value)}
              required
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Years of Experience</label>
            <input
              type="number"
              value={experienceYears}
              onChange={e => setExperienceYears(e.target.value)}
              required
              style={inputStyle}
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
          <div>
            <label style={labelStyle}>Contact Mobile Phone</label>
            <input
              type="tel"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              required
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Official Email</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              style={inputStyle}
            />
          </div>
        </div>

        <div>
          <label style={labelStyle}>Daily Operational Hours</label>
          <input
            type="text"
            value={workingHours}
            onChange={e => setWorkingHours(e.target.value)}
            required
            style={inputStyle}
          />
        </div>

        {/* Practice Mode & Location Section */}
        <div style={{ borderTop: '1px solid var(--border-hairline)', paddingTop: '20px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 6px 0' }}>
            Service Availability & Clinic Venue
          </h3>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: '0 0 14px 0' }}>
            Declare whether you travel for doorstep visits, consult clients at your clinic/center, or offer both.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px', marginBottom: '16px' }}>
            {[
              { id: 'at_home', label: '🏠 At Home Only', desc: 'Doorstep visits to client residence/hotel' },
              { id: 'at_center', label: '🏛️ At Center / Clinic Only', desc: 'Patrons visit your clinic or spa office' },
              { id: 'both', label: '🌟 Both Venues (Hybrid)', desc: 'Both doorstep visits & clinic appointments' }
            ].map(m => (
              <div
                key={m.id}
                onClick={() => setServiceMode(m.id as any)}
                style={{
                  padding: '14px',
                  borderRadius: '16px',
                  border: serviceMode === m.id ? '2px solid var(--accent-gold)' : '1px solid var(--border-hairline)',
                  backgroundColor: serviceMode === m.id ? 'var(--accent-gold-light)' : 'var(--bg-surface)',
                  cursor: 'pointer',
                  transition: 'all 120ms ease'
                }}
              >
                <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>{m.label}</div>
                <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '4px', lineHeight: 1.4 }}>{m.desc}</div>
              </div>
            ))}
          </div>

          {(serviceMode === 'at_center' || serviceMode === 'both') && (
            <div style={{
              padding: '18px',
              borderRadius: '16px',
              backgroundColor: 'rgba(212, 163, 89, 0.08)',
              border: '1px solid rgba(212, 163, 89, 0.3)',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px'
            }}>
              <div>
                <label style={labelStyle}>Clinic / Spa Center / Office Name *</label>
                <input
                  type="text"
                  value={centerName}
                  onChange={e => setCenterName(e.target.value)}
                  placeholder="e.g. Dr. Harpreet Spine & Physio Clinic / Aura Spa Sanctuary"
                  required
                  style={inputStyle}
                />
              </div>

              <div>
                <label style={labelStyle}>Exact Clinic / Center Address (Room/Suite, Building, Street, Landmark) *</label>
                <textarea
                  rows={2}
                  value={centerAddress}
                  onChange={e => setCenterAddress(e.target.value)}
                  placeholder="e.g. Suite 204, 2nd Floor, Model Town Commercial Complex, Opp. City Park"
                  required
                  style={{ ...inputStyle, fontFamily: 'inherit', resize: 'vertical' }}
                />
              </div>

              <div>
                <label style={labelStyle}>Clinic Reception / Helpdesk Phone</label>
                <input
                  type="tel"
                  value={centerPhone}
                  onChange={e => setCenterPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  style={inputStyle}
                />
              </div>
            </div>
          )}
        </div>

        {/* Banking and Payout Section */}
        <div style={{ borderTop: '1px solid var(--border-hairline)', paddingTop: '20px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 12px 0' }}>
            Direct Payout Banking Coordinates
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
            <div>
              <label style={labelStyle}>Settlement Bank Account</label>
              <input
                type="text"
                value={bankAccount}
                onChange={e => setBankAccount(e.target.value)}
                required
                style={inputStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>Primary UPI ID / VPA</label>
              <input
                type="text"
                value={upiId}
                onChange={e => setUpiId(e.target.value)}
                required
                style={inputStyle}
              />
            </div>
          </div>
        </div>

        {/* KYC Documents Status */}
        <div style={{ borderTop: '1px solid var(--border-hairline)', paddingTop: '20px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 12px 0' }}>
            Verified Identity & Clinical Certifications
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderRadius: '12px', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-hairline)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <ShieldCheck size={18} color="var(--status-success)" />
                <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
                  Government Aadhaar / Photo Identity
                </span>
              </div>
              <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--status-success)', backgroundColor: 'rgba(76, 175, 80, 0.15)', padding: '2px 8px', borderRadius: 'var(--radius-pill)' }}>
                VERIFIED
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderRadius: '12px', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-hairline)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <ShieldCheck size={18} color="var(--status-success)" />
                <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
                  CIDESCO / IAP Physiotherapy License & Diploma
                </span>
              </div>
              <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--status-success)', backgroundColor: 'rgba(76, 175, 80, 0.15)', padding: '2px 8px', borderRadius: 'var(--radius-pill)' }}>
                VERIFIED
              </span>
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="btn-gold"
          style={{ width: '100%', padding: '14px', fontSize: '14px', marginTop: '10px' }}
        >
          <Save size={15} style={{ marginRight: '6px' }} /> Save Practitioner Profile
        </button>
      </form>
    </div>
  );
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '12px',
  fontWeight: 600,
  color: 'var(--text-secondary)',
  marginBottom: '6px'
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '10px 14px',
  borderRadius: 'var(--radius-md)',
  backgroundColor: 'var(--bg-secondary)',
  border: '1px solid var(--border-hairline)',
  color: 'var(--text-primary)',
  fontSize: '13px',
  outline: 'none',
  boxSizing: 'border-box'
};
