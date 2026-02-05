import { useState, useEffect } from "react";
import { 
  doc, 
  updateDoc, 
  addDoc, // <--- Added this import
  serverTimestamp, 
  collection, 
  getDocs, 
  query, 
  orderBy 
} from "firebase/firestore";
import { db } from "../lib/firebase";
import { useAuth } from "../context/AuthContext";
import { loadRazorpayScript } from "../lib/razorpay";

// Define the shape of a Plan
interface Plan {
  id: string;
  name: string;
  price: number;
  duration: string;
  features: string[];
}

export default function PlansSection() {
  const { user, userProfile } = useAuth();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(false);

  // 1. Fetch Plans from Database
  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const q = query(collection(db, "plans"), orderBy("price", "asc"));
        const snapshot = await getDocs(q);
        const fetchedPlans = snapshot.docs.map(doc => ({
           id: doc.id, 
           ...doc.data() 
        })) as Plan[];
        setPlans(fetchedPlans);
      } catch (err) {
        console.error("Error fetching plans", err);
      }
    };
    fetchPlans();
  }, []);

  const handlePayment = async (plan: Plan) => {
    if (!user) return;
    setLoading(true);

    // 1. Load Razorpay SDK
    const isLoaded = await loadRazorpayScript();
    if (!isLoaded) {
      alert("Razorpay SDK failed to load. Check your internet connection.");
      setLoading(false);
      return;
    }

    // 2. Configure Options
    const options = {
      key: "YOUR_RAZORPAY_TEST_KEY_ID", // <--- REPLACE THIS WITH YOUR ACTUAL KEY ID
      amount: plan.price * 100, // Amount in paise
      currency: "INR",
      name: "M+ Fitness Station",
      description: `Membership: ${plan.name}`,
      image: "https://cdn-icons-png.flaticon.com/512/2964/2964514.png",
      
      handler: async function (response: any) {
        // 3. Payment Success -> Update Database
        try {
          // A. Update User Profile (Active Status)
          const userRef = doc(db, "users", user.uid);
          await updateDoc(userRef, {
            "membership.status": "active",
            "membership.plan": plan.name,
            "membership.planDuration": plan.duration,
            "membership.startDate": serverTimestamp(),
            "membership.lastPaymentId": response.razorpay_payment_id
          });

          // B. NEW: Add to Payment History (For the Dashboard Table)
          const paymentRef = collection(db, "users", user.uid, "payments");
          await addDoc(paymentRef, {
            paymentId: response.razorpay_payment_id,
            amount: plan.price,
            planName: plan.name,
            date: serverTimestamp(),
            status: "success",
            method: "Razorpay"
          });

          alert(`Success! You have joined the ${plan.name}.`);
          window.location.reload(); // Refresh page to show Active Dashboard
        } catch (error) {
          console.error("Database update failed:", error);
          alert("Payment successful, but we failed to update your account. Please contact support.");
        }
      },
      prefill: {
        name: userProfile?.displayName || "",
        email: user.email || "",
        contact: userProfile?.mobile || "",
      },
      theme: {
        color: "#EAB308", // Matches Tailwind yellow-500
      },
    };

    // 4. Open Razorpay Popup
    const paymentObject = new (window as any).Razorpay(options);
    paymentObject.on("payment.failed", function (response: any) {
      alert("Payment Failed: " + response.error.description);
    });
    paymentObject.open();
    setLoading(false);
  };

  return (
    <section className="py-8 animate-fade-in-up">
      <div className="text-center mb-10">
        <h2 className="text-3xl font-extrabold text-gray-900">Choose Your Membership</h2>
        <p className="text-gray-500 mt-2">Flexible plans built for your fitness journey.</p>
      </div>
      
      {/* Loading State */}
      {plans.length === 0 && (
        <div className="text-center py-10">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-yellow-500 border-t-transparent"></div>
          <p className="text-gray-500 mt-4">Loading plans...</p>
        </div>
      )}

      {/* Plans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {plans.map((plan) => (
          <div 
            key={plan.id} 
            className="bg-white rounded-2xl border border-yellow-100 shadow-xl shadow-yellow-500/5 p-8 flex flex-col hover:border-yellow-400 hover:-translate-y-1 transition-all duration-300"
          >
            {/* Plan Header */}
            <div className="mb-6">
              <h3 className="text-lg font-bold text-gray-500 uppercase tracking-wider">{plan.name}</h3>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="text-4xl font-extrabold text-gray-900">₹{plan.price}</span>
                <span className="text-sm text-gray-500 font-medium">/{plan.duration}</span>
              </div>
            </div>
            
            {/* Features List */}
            <ul className="space-y-4 mb-8 flex-1">
              {plan.features.map((feature, i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-gray-600">
                  <svg className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                  </svg>
                  <span className="leading-tight">{feature}</span>
                </li>
              ))}
            </ul>

            {/* Action Button */}
            <button
              onClick={() => handlePayment(plan)}
              disabled={loading}
              className="w-full py-4 bg-black text-white font-bold rounded-xl hover:bg-gray-800 transition-all shadow-lg shadow-gray-500/20 disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2"
            >
              {loading ? (
                <>Processing...</>
              ) : (
                <>Select Plan <span className="text-yellow-500">→</span></>
              )}
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}