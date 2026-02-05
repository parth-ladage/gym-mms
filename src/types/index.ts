export interface UserProfile {
  uid: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  role: 'admin' | 'member'; // or string
  height?: number;
  weight?: number;
  mobile?: string;
  onboardingComplete: boolean;
  createdAt?: any;
  
  // UPDATE THIS SECTION
  membership?: {
    status: 'active' | 'inactive';
    plan?: string;
    planDuration?: string; // <--- ADD THIS LINE
    startDate?: any;
    lastPaymentId?: string;
  };
}