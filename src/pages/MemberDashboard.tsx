import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import Header from "../components/Header";
import PlansSection from "../components/PlansSection";
import InvoiceSection from "../components/member/InvoiceSection";
import DietPlanSection from "../components/member/DietPlanSection";
import NotificationCenter from "../components/member/NotificationCenter";
import {
  Timestamp,
  doc,
  updateDoc,
  collection,
  query,
  orderBy,
  getDocs,
  limit
} from "firebase/firestore";
import { db } from "../lib/firebase";

// Define Payment Type
interface PaymentRecord {
  id: string;
  planName: string;
  amount: number;
  date: any;
  status: string;
  paymentId: string;
}

export default function MemberDashboard() {
  const { user, userProfile } = useAuth();

  // State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [payments, setPayments] = useState<PaymentRecord[]>([]); // <--- New State
  const [formData, setFormData] = useState({
    displayName: "",
    height: "",
    weight: "",
    mobile: ""
  });

  // --- 1. FETCH PAYMENT HISTORY ---
  useEffect(() => {
    if (!user) return;

    const fetchPayments = async () => {
      try {
        const q = query(
          collection(db, "users", user.uid, "payments"),
          orderBy("date", "desc"),
          limit(5)
        );
        const snapshot = await getDocs(q);
        const loadedPayments = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as PaymentRecord[];
        setPayments(loadedPayments);
      } catch (error) {
        console.error("Error loading payments:", error);
      }
    };

    fetchPayments();
  }, [user]);

  // --- HELPER: Open Modal ---
  const handleOpenEdit = () => {
    if (!userProfile) return;
    setFormData({
      displayName: userProfile.displayName || "",
      height: userProfile.height?.toString() || "",
      weight: userProfile.weight?.toString() || "",
      mobile: userProfile.mobile || ""
    });
    setIsEditModalOpen(true);
  };

  // --- HELPER: Save Profile ---
  const handleSaveChanges = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);

    try {
      const userRef = doc(db, "users", user.uid);
      await updateDoc(userRef, {
        displayName: formData.displayName,
        height: Number(formData.height),
        weight: Number(formData.weight),
        mobile: formData.mobile
      });
      setIsEditModalOpen(false);
      window.location.reload();
    } catch (error) {
      console.error("Update failed:", error);
    } finally {
      setLoading(false);
    }
  };

  // --- HELPER: Plan Status ---
  const getPlanStatus = () => {
    if (userProfile?.membership?.status !== 'active' || !userProfile?.membership?.startDate) return null;

    const start = userProfile.membership.startDate instanceof Timestamp
      ? userProfile.membership.startDate.toDate()
      : new Date();

    let daysToAdd = 30;
    const durationStr = userProfile.membership.planDuration || "1 Month";
    if (durationStr.includes("3")) daysToAdd = 90;
    if (durationStr.includes("6")) daysToAdd = 180;
    if (durationStr.includes("Year")) daysToAdd = 365;

    const expiryDate = new Date(start);
    expiryDate.setDate(start.getDate() + daysToAdd);

    const today = new Date();
    const diffTime = expiryDate.getTime() - today.getTime();
    const daysLeft = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    const totalDays = daysToAdd;
    const progress = Math.max(0, Math.min(100, (daysLeft / totalDays) * 100));

    return { daysLeft, progress, expiryDate, planName: userProfile.membership.plan };
  };

  // --- HELPER: BMI ---
  const getBMI = () => {
    if (!userProfile?.weight || !userProfile?.height) return null;
    const h = userProfile.height / 100;
    const bmi = (userProfile.weight / (h * h)).toFixed(1);
    const val = parseFloat(bmi);

    let label = "Normal";
    let color = "text-green-600";
    if (val < 18.5) { label = "Underweight"; color = "text-blue-500"; }
    else if (val >= 18.5 && val < 25) { label = "Healthy"; color = "text-green-600"; }
    else if (val >= 25 && val < 30) { label = "Overweight"; color = "text-orange-500"; }
    else { label = "Obese"; color = "text-red-500"; }

    let percentage = ((val - 15) / (40 - 15)) * 100;
    percentage = Math.max(0, Math.min(100, percentage));

    return { value: bmi, label, color, percentage };
  };

  const planStatus = getPlanStatus();
  const isActive = !!planStatus && planStatus.daysLeft > 0;
  const bmiData = getBMI();

  return (
    <div className="min-h-screen bg-yellow-50 text-gray-900 font-sans relative">
      <Header title="MEMBER">
        {/* Add notification bell to header */}
        <NotificationCenter />
      </Header>

      <main className="max-w-6xl mx-auto p-6 space-y-8">

        {/* Welcome Section */}
        <section>
          <h2 className="text-3xl font-bold text-gray-900">
            Welcome back, <span className="text-yellow-600">{userProfile?.displayName || "Athlete"}</span>!
          </h2>
          <p className="text-gray-600 mt-1">
            {isActive
              ? "Your subscription is active. Keep pushing!"
              : "Your membership is inactive. Select a plan below to get started."}
          </p>
        </section>

        {/* 2-Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          {/* CARD 1: BMI & Stats */}
          <div className="bg-white p-6 rounded-xl border border-yellow-100 shadow-xl shadow-yellow-500/10 flex flex-col justify-between group">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-gray-400 uppercase tracking-wider">My Stats</h3>
              <div className="flex items-center gap-3">
                {bmiData && (
                  <span className={`text-sm font-bold ${bmiData.color}`}>
                    {bmiData.label} ({bmiData.value})
                  </span>
                )}
                <button onClick={handleOpenEdit} className="p-1.5 rounded-full bg-gray-50 hover:bg-yellow-100 text-gray-400 hover:text-yellow-600 transition-colors">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg>
                </button>
              </div>
            </div>
            <div className="flex justify-between items-end mb-6">
              <div>
                <p className="text-3xl font-extrabold text-gray-900">
                  {userProfile?.weight || "--"}<span className="text-sm text-gray-500 font-medium ml-1">kg</span>
                </p>
                <p className="text-xs text-gray-400">Weight</p>
              </div>
              <div>
                <p className="text-3xl font-extrabold text-gray-900">
                  {userProfile?.height || "--"}<span className="text-sm text-gray-500 font-medium ml-1">cm</span>
                </p>
                <p className="text-xs text-gray-400 text-right">Height</p>
              </div>
            </div>
            {bmiData ? (
              <div className="relative pt-4">
                <div className="h-3 w-full rounded-full bg-gradient-to-r from-blue-400 via-green-400 via-orange-400 to-red-500 shadow-inner"></div>
                <div
                  className="absolute top-0 w-1 h-8 bg-black border-2 border-white shadow-md transition-all duration-500 ease-out rounded-full"
                  style={{ left: `${bmiData.percentage}%`, transform: 'translateX(-50%)' }}
                ></div>
                <div className="flex justify-between text-[10px] text-gray-400 mt-1 font-medium uppercase tracking-wide">
                  <span>Under</span><span>Healthy</span><span>Over</span><span>Obese</span>
                </div>
              </div>
            ) : (
              <div className="text-center text-sm text-gray-400 py-2">Add height/weight to see BMI</div>
            )}
          </div>

          {/* CARD 2: Membership Status */}
          <div className="bg-white p-6 rounded-xl border border-yellow-100 shadow-xl shadow-yellow-500/10 relative overflow-hidden flex flex-col justify-center">
            <div className="absolute top-0 right-0 w-24 h-24 bg-yellow-100 rounded-bl-full -mr-4 -mt-4 opacity-50"></div>
            <h3 className="text-lg font-bold text-gray-400 uppercase tracking-wider mb-2">Membership</h3>

            {isActive ? (
              <>
                <p className="text-4xl font-extrabold text-green-600">Active</p>
                <p className="text-sm text-gray-500 mt-1 mb-4">{planStatus?.planName || "Standard Plan"}</p>
                <div className="w-full bg-gray-100 rounded-full h-3">
                  <div
                    className="bg-green-500 h-3 rounded-full transition-all duration-1000 shadow-sm shadow-green-500/30"
                    style={{ width: `${planStatus?.progress}%` }}
                  ></div>
                </div>
                <div className="flex justify-between items-center mt-2">
                  <p className="text-xs text-gray-400">Expires: {planStatus?.expiryDate.toLocaleDateString()}</p>
                  <p className="text-sm font-bold text-gray-600">{planStatus?.daysLeft} days left</p>
                </div>
              </>
            ) : (
              <>
                <p className="text-4xl font-extrabold text-red-500">Inactive</p>
                <p className="text-sm text-gray-500 mt-1">No active plan</p>
                <div className="mt-4 w-full bg-gray-100 rounded-full h-3">
                  <div className="bg-gray-300 h-3 rounded-full" style={{ width: '0%' }}></div>
                </div>
                <p className="text-xs text-gray-400 mt-2 text-right">Expired</p>
              </>
            )}
          </div>
        </div>

        {/* PAYMENT HISTORY TABLE (New Section) */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50">
            <h3 className="text-lg font-bold text-gray-800">Recent Transactions</h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-600">
              <thead className="bg-gray-50 text-xs uppercase font-bold text-gray-500">
                <tr>
                  <th className="px-6 py-3">Date</th>
                  <th className="px-6 py-3">Plan</th>
                  <th className="px-6 py-3">Amount</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Receipt ID</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {payments.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-gray-400 italic">
                      No payment history found.
                    </td>
                  </tr>
                ) : (
                  payments.map((payment) => (
                    <tr key={payment.id} className="hover:bg-yellow-50/30 transition-colors">
                      <td className="px-6 py-4 font-medium">
                        {payment.date?.toDate ? payment.date.toDate().toLocaleDateString() : "Just now"}
                      </td>
                      <td className="px-6 py-4 text-gray-900 font-bold">{payment.planName}</td>
                      <td className="px-6 py-4">₹{payment.amount}</td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          {payment.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right font-mono text-xs text-gray-400">
                        {payment.paymentId?.slice(-8).toUpperCase()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* INVOICE AND DIET PLAN SECTIONS (Only if active membership) */}
        {isActive && (
          <div className="space-y-6">
            <div className="flex items-center gap-4 mb-4">
              <div className="h-px bg-yellow-200 flex-1"></div>
              <span className="text-yellow-700 font-bold text-sm tracking-widest uppercase">Member Resources</span>
              <div className="h-px bg-yellow-200 flex-1"></div>
            </div>
            <InvoiceSection />
            <DietPlanSection />
          </div>
        )}

        {/* PLANS SECTION (Only if inactive) */}
        {!isActive && (
          <div className="animate-fade-in-up">
            <div className="flex items-center gap-4 mb-4">
              <div className="h-px bg-yellow-200 flex-1"></div>
              <span className="text-yellow-700 font-bold text-sm tracking-widest uppercase">Start Your Journey</span>
              <div className="h-px bg-yellow-200 flex-1"></div>
            </div>
            <PlansSection />
          </div>
        )}

      </main>

      {/* EDIT PROFILE MODAL */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-fade-in-up">
            <div className="bg-yellow-500 p-4 flex justify-between items-center">
              <h3 className="text-lg font-bold text-white">Edit Profile</h3>
              <button onClick={() => setIsEditModalOpen(false)} className="text-white hover:bg-yellow-600 p-1 rounded-full">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
              </button>
            </div>
            <form onSubmit={handleSaveChanges} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-bold text-gray-700">Full Name</label>
                <input type="text" value={formData.displayName} onChange={(e) => setFormData({ ...formData, displayName: e.target.value })} className="mt-1 block w-full rounded-lg border-gray-300 bg-gray-50 px-3 py-2 text-gray-900 focus:border-yellow-500 focus:ring-yellow-500" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700">Height (cm)</label>
                  <input type="number" value={formData.height} onChange={(e) => setFormData({ ...formData, height: e.target.value })} className="mt-1 block w-full rounded-lg border-gray-300 bg-gray-50 px-3 py-2 text-gray-900 focus:border-yellow-500 focus:ring-yellow-500" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700">Weight (kg)</label>
                  <input type="number" value={formData.weight} onChange={(e) => setFormData({ ...formData, weight: e.target.value })} className="mt-1 block w-full rounded-lg border-gray-300 bg-gray-50 px-3 py-2 text-gray-900 focus:border-yellow-500 focus:ring-yellow-500" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700">Mobile</label>
                <input type="tel" value={formData.mobile} onChange={(e) => setFormData({ ...formData, mobile: e.target.value })} className="mt-1 block w-full rounded-lg border-gray-300 bg-gray-50 px-3 py-2 text-gray-900 focus:border-yellow-500 focus:ring-yellow-500" />
              </div>
              <div className="pt-2 flex gap-3">
                <button type="button" onClick={() => setIsEditModalOpen(false)} className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 font-bold rounded-lg hover:bg-gray-50">Cancel</button>
                <button type="submit" disabled={loading} className="flex-1 px-4 py-2 bg-yellow-500 text-black font-bold rounded-lg hover:bg-yellow-400 disabled:opacity-50">{loading ? "Saving..." : "Save Changes"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}