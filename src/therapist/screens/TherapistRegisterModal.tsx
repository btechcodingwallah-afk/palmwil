import React, { useState } from 'react';
import { 
  X, ChevronLeft, ChevronRight, Check, Upload, 
  ShieldCheck, FileText, Award, MapPin, DollarSign 
} from 'lucide-react';
import { Therapist, TherapistDocument } from '../../types';
import { dbInsertTherapist } from '../../services/supabase';
import { usePamwill } from '../../state/store';
import { INDIAN_CITIES } from '../../data/indianCities';

interface TherapistRegisterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRegistered: (therapist: Therapist) => void;
}

export const TherapistRegisterModal: React.FC<TherapistRegisterModalProps> = ({
  isOpen,
  onClose,
  onRegistered
}) => {
  const { therapists } = usePamwill();
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Step 1: Personal
  const [fullName, setFullName] = useState('');
  const [photoUrl, setPhotoUrl] = useState('https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [gender, setGender] = useState<'Female' | 'Male'>('Female');

  // Step 2: Documents
  const [aadhaarUrl, setAadhaarUrl] = useState('https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=600&q=80');
  const [policeCertUrl, setPoliceCertUrl] = useState('https://images.unsplash.com/photo-1450133064473-71024230f91b?auto=format&fit=crop&w=600&q=80');

  // Step 3: Banking & Tax
  const [bankAccount, setBankAccount] = useState('HDFC Bank •••• 9102');
  const [upiId, setUpiId] = useState('');
  const [panNumber, setPanNumber] = useState('');

  // Step 4: Qualifications
  const [experienceYears, setExperienceYears] = useState(4);
  const [certifications, setCertifications] = useState(['CIDESCO International Spa Diploma', 'Deep Tissue Specialist']);
  const [languages, setLanguages] = useState(['English', 'Hindi']);

  // Step 5: Working Cities, Hours & Clinic/Center Venue
  const [selectedCities, setSelectedCities] = useState<string[]>(['delhi-ncr']);
  const [workingHours, setWorkingHours] = useState('08:00 AM - 08:30 PM');
  const [role, setRole] = useState<'spa_therapist' | 'physiotherapist' | 'doctor' | 'spa_center'>('spa_therapist');
  const [serviceMode, setServiceMode] = useState<'at_home' | 'at_center' | 'both'>('both');
  const [centerName, setCenterName] = useState('');
  const [centerAddress, setCenterAddress] = useState('');
  const [centerPhone, setCenterPhone] = useState('');

  if (!isOpen) return null;

  const handleSubmitApplication = async () => {
    setIsSubmitting(true);
    const newId = `ther-${Date.now()}`;

    const newTherapist: Therapist = {
      id: newId,
      fullName,
      photoUrl,
      phone: phone.startsWith('+91') ? phone : `+91 ${phone}`,
      email,
      status: 'Under Review',
      role,
      serviceMode,
      centerName: (serviceMode === 'at_center' || serviceMode === 'both') ? centerName : undefined,
      centerAddress: (serviceMode === 'at_center' || serviceMode === 'both') ? centerAddress : undefined,
      centerPhone: (serviceMode === 'at_center' || serviceMode === 'both') ? centerPhone : undefined,
      gender,
      rating: 0,
      reviewCount: 0,
      completedJobs: 0,
      experienceYears: Number(experienceYears),
      languages,
      availableCities: selectedCities,
      workingHours,
      isOnline: false,
      walletBalance: 0,
      bankAccount,
      upiId,
      certifications,
      currentLocation: {
        latitude: 28.4595,
        longitude: 77.0266,
        area: centerAddress || 'Primary Operational Hub'
      },
      documents: [
        {
          id: `doc-${newId}-1`,
          title: 'Aadhaar Card Front & Back',
          type: 'aadhaar',
          url: aadhaarUrl,
          verificationStatus: 'pending'
        },
        {
          id: `doc-${newId}-2`,
          title: 'Police Verification Clearance',
          type: 'police',
          url: policeCertUrl,
          verificationStatus: 'pending'
        }
      ]
    };

    // Insert into Supabase therapists table
    await dbInsertTherapist(newTherapist);

    setIsSubmitting(false);
    onRegistered(newTherapist);
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(18, 16, 14, 0.8)',
      backdropFilter: 'blur(12px)',
      zIndex: 2200,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px'
    }}>
      <div style={{
        backgroundColor: 'var(--bg-primary)',
        width: '100%',
        maxWidth: '440px',
        maxHeight: '92vh',
        borderRadius: '28px',
        overflow: 'hidden',
        boxShadow: 'var(--shadow-phone)',
        border: '1px solid var(--border-hairline)',
        display: 'flex',
        flexDirection: 'column'
      }}>
        {/* Header with Step indicator */}
        <div style={{
          padding: '16px 20px',
          borderBottom: '1px solid var(--border-hairline)',
          backgroundColor: 'var(--bg-surface)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {step > 1 && (
                <button onClick={() => setStep(step - 1)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                  <ChevronLeft size={18} />
                </button>
              )}
              <h3 style={{ fontSize: '16px', margin: 0 }}>Practitioner Application</h3>
            </div>
            <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
              <X size={16} />
            </button>
          </div>

          {/* Progress bar */}
          <div style={{ display: 'flex', gap: '4px' }}>
            {[1, 2, 3, 4, 5].map(s => (
              <div
                key={s}
                style={{
                  flex: 1,
                  height: '3px',
                  borderRadius: '2px',
                  backgroundColor: s <= step ? 'var(--accent-gold)' : 'var(--border-hairline)'
                }}
              />
            ))}
          </div>
        </div>

        {/* Form Body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>
          
          {/* STEP 1: Personal Info */}
          {step === 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <span className="eyebrow">Step 1: Identity & Contact</span>
              <h2 style={{ fontSize: '18px', margin: '2px 0 8px 0' }}>Personal Details</h2>

              <div>
                <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)' }}>FULL LEGAL NAME</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  placeholder="As printed on Aadhaar"
                  style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-hairline)', fontSize: '13px' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)' }}>MOBILE NUMBER (+91)</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  placeholder="98XXXXXXXX"
                  style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-hairline)', fontSize: '13px' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)' }}>EMAIL ADDRESS</label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="therapist@domain.com"
                  style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-hairline)', fontSize: '13px' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)' }}>GENDER</label>
                <div style={{ display: 'flex', gap: '10px' }}>
                  {(['Female', 'Male'] as const).map(g => (
                    <button
                      key={g}
                      onClick={() => setGender(g)}
                      style={{
                        flex: 1,
                        padding: '10px',
                        borderRadius: 'var(--radius-sm)',
                        border: gender === g ? '2px solid var(--accent-gold)' : '1px solid var(--border-hairline)',
                        backgroundColor: gender === g ? 'var(--accent-gold-light)' : 'var(--bg-surface)',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Verification Documents */}
          {step === 2 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <span className="eyebrow">Step 2: Trust & Compliance</span>
              <h2 style={{ fontSize: '18px', margin: '2px 0' }}>Government Clearance</h2>

              <div style={{ padding: '12px', backgroundColor: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)', border: '1px dashed var(--border-hairline)' }}>
                <div style={{ fontSize: '12px', fontWeight: 600 }}>1. Aadhaar Card (Biometric ID)</div>
                <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: '2px 0 8px 0' }}>Clear scanned photo of front and back.</p>
                <span style={{ fontSize: '11px', color: 'var(--status-success)', fontWeight: 600 }}>✓ Sample Document Attached</span>
              </div>

              <div style={{ padding: '12px', backgroundColor: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)', border: '1px dashed var(--border-hairline)' }}>
                <div style={{ fontSize: '12px', fontWeight: 600 }}>2. State Police Clearance Certificate</div>
                <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: '2px 0 8px 0' }}>Valid within last 12 months for safety compliance.</p>
                <span style={{ fontSize: '11px', color: 'var(--status-success)', fontWeight: 600 }}>✓ Sample Document Attached</span>
              </div>
            </div>
          )}

          {/* STEP 3: Banking & Payouts */}
          {step === 3 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <span className="eyebrow">Step 3: Settlements</span>
              <h2 style={{ fontSize: '18px', margin: '2px 0' }}>Payout Details (80% Share)</h2>

              <div>
                <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)' }}>UPI ID / VPA</label>
                <input
                  type="text"
                  value={upiId}
                  onChange={e => setUpiId(e.target.value)}
                  placeholder="e.g. name@okaxis"
                  style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-hairline)', fontSize: '13px' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)' }}>BANK ACCOUNT & IFSC</label>
                <input
                  type="text"
                  value={bankAccount}
                  onChange={e => setBankAccount(e.target.value)}
                  placeholder="e.g. ICICI Bank •••• 4102"
                  style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-hairline)', fontSize: '13px' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)' }}>PAN CARD NUMBER</label>
                <input
                  type="text"
                  value={panNumber}
                  onChange={e => setPanNumber(e.target.value.toUpperCase())}
                  placeholder="ABCDE1234F"
                  style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-hairline)', fontSize: '13px' }}
                />
              </div>
            </div>
          )}

          {/* STEP 4: Experience & Certifications */}
          {step === 4 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <span className="eyebrow">Step 4: Credentials</span>
              <h2 style={{ fontSize: '18px', margin: '2px 0' }}>Massage Diplomas</h2>

              <div>
                <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)' }}>YEARS OF PRACTICING EXPERIENCE</label>
                <input
                  type="number"
                  value={experienceYears}
                  onChange={e => setExperienceYears(Number(e.target.value))}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-hairline)', fontSize: '13px' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)' }}>CERTIFICATIONS (CIDESCO, AYURVEDA, ETC.)</label>
                <input
                  type="text"
                  value={certifications.join(', ')}
                  onChange={e => setCertifications(e.target.value.split(',').map(s => s.trim()))}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-hairline)', fontSize: '13px' }}
                />
              </div>
            </div>
          )}

          {/* STEP 5: Service Availability, Clinic Address & Operating Zone */}
          {step === 5 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', maxHeight: '60vh', overflowY: 'auto', paddingRight: '4px' }}>
              <span className="eyebrow">Step 5: Practice Mode & Location</span>
              <h2 style={{ fontSize: '18px', margin: '2px 0' }}>Service Availability & Address</h2>

              {/* Practitioner Role */}
              <div>
                <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                  PROFESSIONAL CATEGORY
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px' }}>
                  {[
                    { id: 'spa_therapist', label: 'Spa Therapist' },
                    { id: 'doctor', label: 'Doctor / Physio' },
                    { id: 'spa_center', label: 'Spa Center' }
                  ].map(r => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setRole(r.id as any)}
                      style={{
                        padding: '8px 4px',
                        borderRadius: 'var(--radius-sm)',
                        border: role === r.id ? '2px solid var(--accent-gold)' : '1px solid var(--border-hairline)',
                        backgroundColor: role === r.id ? 'var(--accent-gold-light)' : 'var(--bg-surface)',
                        cursor: 'pointer',
                        fontSize: '11px',
                        fontWeight: 600,
                        color: 'var(--text-primary)'
                      }}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Service Availability Mode */}
              <div>
                <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                  WHERE DO YOU PROVIDE SERVICES?
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px' }}>
                  {[
                    { id: 'at_home', label: '🏠 At Home Only', desc: 'Doorstep visits' },
                    { id: 'at_center', label: '🏛️ At Center Only', desc: 'Clients visit office' },
                    { id: 'both', label: '🌟 Both Venues', desc: 'Home & Clinic' }
                  ].map(m => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setServiceMode(m.id as any)}
                      style={{
                        padding: '8px 4px',
                        borderRadius: 'var(--radius-sm)',
                        border: serviceMode === m.id ? '2px solid var(--accent-gold)' : '1px solid var(--border-hairline)',
                        backgroundColor: serviceMode === m.id ? 'var(--accent-gold-light)' : 'var(--bg-surface)',
                        cursor: 'pointer',
                        textAlign: 'center'
                      }}
                    >
                      <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-primary)' }}>{m.label}</div>
                      <div style={{ fontSize: '9px', color: 'var(--text-secondary)', marginTop: '2px' }}>{m.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Exact Clinic/Center Office Address (If Center or Both) */}
              {(serviceMode === 'at_center' || serviceMode === 'both') && (
                <div style={{
                  padding: '12px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'rgba(212, 163, 89, 0.08)',
                  border: '1px solid rgba(212, 163, 89, 0.3)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px'
                }}>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--accent-gold-hover)' }}>
                    🏛️ Clinic / Wellness Center / Office Address
                  </div>
                  <p style={{ fontSize: '11px', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.4 }}>
                    Since patrons will visit your office for sessions, please provide your exact physical address for client navigation.
                  </p>

                  <div>
                    <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)' }}>CLINIC / CENTER NAME *</label>
                    <input
                      type="text"
                      value={centerName}
                      onChange={e => setCenterName(e.target.value)}
                      placeholder="e.g. Dr. Harpreet Spine & Physio Clinic / Aura Spa Sanctuary"
                      required
                      style={{ width: '100%', padding: '8px 10px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-hairline)', fontSize: '12px' }}
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)' }}>EXACT ADDRESS (SUITE, BUILDING, STREET, LANDMARK) *</label>
                    <textarea
                      rows={2}
                      value={centerAddress}
                      onChange={e => setCenterAddress(e.target.value)}
                      placeholder="e.g. Suite 204, 2nd Floor, Model Town Commercial Complex, Opp. City Park"
                      required
                      style={{ width: '100%', padding: '8px 10px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-hairline)', fontSize: '12px' }}
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)' }}>RECEPTION / CLINIC PHONE</label>
                    <input
                      type="tel"
                      value={centerPhone}
                      onChange={e => setCenterPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      style={{ width: '100%', padding: '8px 10px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-hairline)', fontSize: '12px' }}
                    />
                  </div>
                </div>
              )}

              <div>
                <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)' }}>PRIMARY OPERATING METRO</label>
                <select
                  value={selectedCities[0]}
                  onChange={e => setSelectedCities([e.target.value])}
                  style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-hairline)', fontSize: '13px' }}
                >
                  {INDIAN_CITIES.map(c => (
                    <option key={c.id} value={c.id}>{c.name} ({c.state})</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)' }}>DAILY WORKING WINDOW</label>
                <input
                  type="text"
                  value={workingHours}
                  onChange={e => setWorkingHours(e.target.value)}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-hairline)', fontSize: '13px' }}
                />
              </div>
            </div>
          )}

        </div>

        {/* Bottom Nav */}
        <div style={{ padding: '16px 20px', borderTop: '1px solid var(--border-hairline)', display: 'flex', justifyContent: 'space-between' }}>
          {step < 5 ? (
            <button
              onClick={() => setStep(step + 1)}
              className="btn-gold"
              style={{ width: '100%', padding: '12px' }}
            >
              Continue to Step {step + 1} →
            </button>
          ) : (
            <button
              onClick={handleSubmitApplication}
              disabled={isSubmitting}
              className="btn-gold"
              style={{ width: '100%', padding: '12px' }}
            >
              {isSubmitting ? 'Transmitting Application...' : 'Submit Credentials for Review ✓'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
