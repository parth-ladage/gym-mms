export interface UserProfile {
  uid: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  role: 'admin' | 'member'; // or string
  height?: number;
  weight?: number;
  mobile?: string;
  birthday?: any; // Timestamp or Date
  onboardingComplete: boolean;
  createdAt?: any;
  verified?: boolean; // for admin approval

  // Membership information
  membership?: {
    status: 'active' | 'inactive';
    plan?: string;
    planDuration?: string;
    startDate?: any;
    endDate?: any;
    lastPaymentId?: string;
  };
}

export interface Invoice {
  id: string;
  planName: string;
  amount: number;
  date: any; // Timestamp
  paymentId: string;
  pdfUrl?: string; // Firebase Storage URL
  status: string;
}

export interface DietPlan {
  id?: string;
  title: string;
  description: string;
  textContent?: string;
  uploadedBy: string; // admin UID
  uploadedAt: any; // Timestamp
  pdfUrl?: string; // optional PDF attachment
}

export interface Notification {
  id: string;
  type: 'expiry_warning' | 'admin_message' | 'general';
  title: string;
  message: string;
  createdAt: any; // Timestamp
  read: boolean;
}

export interface MembershipPlan {
  id: string;
  name: string;
  duration: string;
  price: number;
  features: string[];
  createdAt?: any;
}

export interface MessageTemplate {
  id: string;
  name: string;
  type: 'expiry' | 'welcome' | 'birthday' | 'custom';
  content: string;
  variables: string[]; // e.g., ['{name}', '{expiryDate}']
}

export interface Testimonial {
  id: string;
  name: string;
  text: string;
  rating: number;
  imageUrl?: string;
  createdAt: any;
}

export interface GalleryImage {
  id: string;
  url: string;
  caption?: string;
  uploadedAt: any;
}

export interface ContactRequest {
  id: string;
  name: string;
  email: string;
  message: string;
  status: 'new' | 'responded' | 'archived';
  createdAt: any;
}

export interface TrialBooking {
  id: string;
  name: string;
  email: string;
  phone: string;
  preferredDate: any;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  createdAt: any;
}