export type ServiceCategory =
  | "Relaxation & Wellness"
  | "Therapeutic"
  | "Luxury & Spa"
  | "Beauty & Wellness"
  | "Specialized";

export interface MassageService {
  id: string;
  name: string;
  category: ServiceCategory;
  description: string;
  benefits: string[];
  contraindications: string[];
  durationOptionsMin: number[];
  basePricePerDuration: Record<number, number>;
  imageUrl: string;
  popularTag?: "Popular" | "Therapeutic" | "Luxury" | "Wellness" | "Athletic";
  addOnCompatible: boolean;
  requiresCertification?: string;
}

export interface AddOn {
  id: string;
  name: string;
  priceDelta: number;
  durationDeltaMin?: number;
  description?: string;
  icon?: string;
}

export type TherapistStatus = "Pending" | "Under Review" | "Approved" | "Suspended";

export interface TherapistDocument {
  id: string;
  title: string;
  type: "aadhaar" | "police" | "certificate" | "bank";
  url: string;
  verificationStatus: "verified" | "pending" | "rejected";
}

export type TherapistRole =
  | "spa_therapist"
  | "physiotherapist"
  | "intern"
  | "therapist"
  | "doctor"
  | "spa_center";

export function formatTherapistDisplayName(fullName: string, role?: string): string {
  if (!fullName) return '';
  if (role === 'spa_center') {
    return fullName;
  }
  const clean = fullName.replace(/^Dr\.\s*/i, '').replace(/\s*\(intern\)$/i, '').trim();
  if (role === 'physiotherapist' || role === 'doctor') {
    return `Dr. ${clean}`;
  }
  if (role === 'intern') {
    return `${clean} (intern)`;
  }
  return clean;
}

export function getTherapistRoleBadge(role?: string): {
  label: string;
  short: string;
  color: string;
  bg: string;
  icon: string;
  desc: string;
} {
  if (role === 'spa_center') {
    return {
      label: 'Spa Center & Clinic',
      short: 'Spa Center',
      color: '#B45309',
      bg: '#FEF3C7',
      icon: 'building',
      desc: 'Verified Wellness Sanctuary & Multi-Practitioner Spa Center'
    };
  }
  if (role === 'physiotherapist' || role === 'doctor') {
    return {
      label: 'Dr. Physiotherapist',
      short: 'Dr. (Physio)',
      color: '#0D9488',
      bg: '#E6FFFA',
      icon: 'medkit',
      desc: 'Licensed Doctor of Physiotherapy (BPT / MPT)'
    };
  }
  if (role === 'intern') {
    return {
      label: 'Physiotherapy Intern',
      short: 'Intern',
      color: '#4F46E5',
      bg: '#EEF2FF',
      icon: 'school',
      desc: 'BPT Intern under Senior Doctor Supervision'
    };
  }
  return {
    label: 'Spa Therapist',
    short: 'Therapist',
    color: '#A9812F',
    bg: '#FAF3E0',
    icon: 'sparkles',
    desc: 'Certified Luxury Spa & Wellness Practitioner'
  };
}

export interface PhysioCondition {
  id: string;
  category: string;
  condition: string;
  commonSymptoms: string;
  icon?: string;
}

export interface PhysioCategory {
  id: string;
  title: string;
  description: string;
  conditionsCount: number;
  icon: string;
}

export type ServiceMode = 'at_home' | 'at_center' | 'both';

export interface Therapist {
  id: string;
  fullName: string;
  photoUrl: string;
  phone: string;
  email: string;
  status: TherapistStatus;
  role?: TherapistRole;
  gender: "Female" | "Male";
  rating: number;
  reviewCount: number;
  completedJobs: number;
  experienceYears: number;
  languages: string[];
  availableCities: string[];
  workingHours: string;
  isOnline: boolean;
  walletBalance: number;
  bankAccount: string;
  upiId: string;
  certifications: string[];
  documents: TherapistDocument[];
  currentLocation?: {
    latitude: number;
    longitude: number;
    area: string;
  };
  serviceRadiusKm?: number;
  isAuthenticated?: boolean;
  aadhaarNumber?: string;
  panNumber?: string;
  serviceMode?: ServiceMode;
  centerName?: string;
  centerAddress?: string;
  centerPhone?: string;
  centerLocation?: {
    latitude: number;
    longitude: number;
    area: string;
  };
}

export type BookingStatus =
  | "Pending"
  | "Accepted"
  | "On the Way"
  | "Arrived"
  | "Service Started"
  | "Service Completed"
  | "Cancelled";

export interface BookingReview {
  overallRating: number;
  therapistRating: number;
  serviceQuality: number;
  cleanliness: number;
  punctuality: number;
  comment?: string;
  createdAt: string;
}

export interface Booking {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  therapistId?: string;
  therapistName?: string;
  therapistPhoto?: string;
  therapistRating?: number;
  therapistPhone?: string;
  service: MassageService;
  durationMin: number;
  addOns: AddOn[];
  therapistGenderPref: "Female" | "Male" | "No Preference";
  scheduledDate: string;
  scheduledTime: string;
  locationType: "Home" | "Hotel" | "Office" | "Spa Partner";
  address: string;
  city: string;
  specialNotes?: string;
  basePrice: number;
  addOnsPrice: number;
  couponDiscount: number;
  membershipDiscount: number;
  totalPaid: number;
  platformCommission: number;
  therapistPayout: number;
  paymentMethod: "UPI" | "Card" | "Net Banking" | "Wallet" | "Membership Credits" | "Pay on Arrival" | "Cash After Session";
  status: BookingStatus;
  createdAt: string;
  etaMinutes?: number;
  sosTriggered?: boolean;
  review?: BookingReview;
  startOtp?: string;
  endOtp?: string;
  sessionStartedAt?: string;
  sessionCompletedAt?: string;
  liveLocation?: {
    latitude: number;
    longitude: number;
    accuracy?: number;
    sharedAt: string;
    placeName?: string;
  };
  serviceMode?: 'at_home' | 'at_center';
  centerName?: string;
  centerAddress?: string;
  centerPhone?: string;
  centerLocation?: {
    latitude: number;
    longitude: number;
    area: string;
  };
}

export interface MembershipPlan {
  id: "silver" | "gold" | "platinum";
  name: string;
  monthlyPrice: number;
  sessionsIncluded: number;
  discountAddOnsPercent: number;
  badge: string;
  features: string[];
}

export interface ChatMessage {
  id: string;
  bookingId: string;
  sender: "customer" | "therapist" | "system";
  senderName: string;
  text: string;
  timestamp: string;
}

export interface PayoutRequest {
  id: string;
  therapistId: string;
  therapistName: string;
  therapistPhoto?: string;
  therapistPhone?: string;
  upiId: string;
  amount: number;
  status: 'Pending' | 'Paid' | 'Rejected';
  requestedAt: string;
  paidAt?: string;
  transactionRef?: string;
  notes?: string;
}

export interface UserProfile {
  id: string;
  name: string;
  phone: string;
  email: string;
  gender: "Female" | "Male" | "Other";
  age: number;
  address: string;
  city: string;
  medicalConditions: string[];
  preferredTherapistGender: "Female" | "Male" | "No Preference";
  emergencyContact: {
    name: string;
    phone: string;
    relationship: string;
  };
  membershipTier?: "silver" | "gold" | "platinum";
  membershipCredits: number;
  savedAddresses: Array<{
    id: string;
    label: "Home" | "Hotel" | "Office" | "Other";
    address: string;
    city: string;
  }>;
  isAuthenticated?: boolean;
  avatarUrl?: string;
}

export type ProgramType = 
  | 'Therapist Certification Training'
  | 'Spa Operations & Wellness Internship'
  | 'Ayurvedic & Holistic Apprenticeship'
  | 'Clinical Physiotherapy Support Internship';

export type ApplicationStatus = 'Pending' | 'Under Review' | 'Shortlisted' | 'Enrolled' | 'Rejected';

export interface TrainingApplication {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  city: string;
  programType: ProgramType;
  experienceLevel: 'Fresher / No Prior Experience' | '6 Months – 1 Year' | '1 – 3 Years' | '3+ Years';
  availability: 'Full-Time (3-Month Intensive)' | 'Part-Time Weekend Program' | '6-Month Apprenticeship';
  qualification: string;
  statement: string;
  status: ApplicationStatus;
  appliedAt: string;
  adminNotes?: string;
}

export type InquiryType = 
  | 'Therapist Partner Onboarding'
  | 'Hotel & Resort Concierge Partnership'
  | 'Corporate Wellness & Retreats'
  | 'VIP Booking & Concierge Support'
  | 'General Inquiry & Feedback'
  | 'Patron Feedback';

export type InquiryStatus = 'New' | 'In Progress' | 'Contacted' | 'Resolved' | 'Closed';

export interface ConnectInquiry {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  city: string;
  inquiryType: InquiryType;
  organization?: string;
  message: string;
  preferredContactMethod: 'WhatsApp' | 'Phone Call' | 'Email';
  status: InquiryStatus;
  createdAt: string;
  adminNotes?: string;
}



export interface Voucher {
  id: string;
  code: string;
  title: string;
  description: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  minSpend: number;
  expiryDate: string;
  category: 'Wellness' | 'Therapy' | 'Ayurveda' | 'All';
  tag?: string;
  accentColor?: string;
  isActive: boolean;
}


export interface DeliveryAddress {
  id: string;
  label: 'Home' | 'Office' | 'College' | 'Hotel' | 'Other' | string;
  recipientName?: string;
  phone?: string;
  street?: string;
  address?: string;
  apartment?: string;
  landmark?: string;
  city: string;
  state?: string;
  postalCode?: string;
  isDefault?: boolean;
}

export interface ProductSpecification {
  label: string;
  value: string;
}

export type ProductCategory = 'All' | 'Ayurvedic Oils' | 'Aromatherapy' | 'Therapy Tools' | 'Bath & Body' | 'Wellness Teas';

export interface Product {
  id: string;
  name: string;
  tagline?: string;
  description: string;
  price: number;
  originalPrice?: number;
  category: 'Ayurvedic Oils' | 'Aromatherapy' | 'Therapy Tools' | 'Bath & Body' | 'Wellness Teas' | string;
  images: string[];
  stock: number;
  inStock: boolean;
  rating: number;
  reviewsCount: number;
  specifications: ProductSpecification[];
  volumeOrWeight?: string;
  featured?: boolean;
  isEnabled?: boolean;
}

export type OrderStatus =
  | 'Order Placed'
  | 'Order Confirmed'
  | 'Processing'
  | 'Packed'
  | 'Shipped'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled'
  | 'Refunded';

export interface StoreOrderItem {
  productId: string;
  productName: string;
  productImage: string;
  price: number;
  quantity: number;
  volumeOrWeight?: string;
}

export interface OrderTimelineEvent {
  status: OrderStatus;
  timestamp: string;
  note?: string;
}

export interface StoreOrder {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  items: StoreOrderItem[];
  subtotal: number;
  deliveryFee: number;
  discount: number;
  voucherCode?: string;
  totalAmount: number;
  deliveryAddress: DeliveryAddress;
  paymentMethod: 'COD' | 'Razorpay';
  paymentStatus: 'Pending' | 'Paid' | 'Failed' | 'Refunded';
  paymentId?: string;
  orderStatus: OrderStatus;
  trackingPartner?: string;
  trackingNumber?: string;
  createdAt: string;
  updatedAt: string;
  timeline: OrderTimelineEvent[];
}
