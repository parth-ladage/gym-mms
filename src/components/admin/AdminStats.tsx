import { useEffect, useState } from "react";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "../../lib/firebase";

export default function AdminStats() {
  const [stats, setStats] = useState({
    totalMembers: 0,
    activeMembers: 0,
    unpaidMembers: 0,
    estimatedRevenue: 0
  });

  useEffect(() => {
    const fetchStats = async () => {
      // Fetch ONLY members (not admins)
      const q = query(collection(db, "users"), where("role", "==", "member"));
      const snapshot = await getDocs(q);
      
      let active = 0;
      let revenue = 0;

      snapshot.docs.forEach(doc => {
        const data = doc.data();
        if (data.membership?.status === 'active') {
          active++;
          // Revenue Estimation (since we store plan name, ideally we store price too)
          // For now, let's assume average plan is ~2500 for estimation
          revenue += 2500; 
        }
      });

      setStats({
        totalMembers: snapshot.size,
        activeMembers: active,
        unpaidMembers: snapshot.size - active,
        estimatedRevenue: revenue
      });
    };

    fetchStats();
  }, []);

  const cards = [
    { label: "Total Members", value: stats.totalMembers, color: "bg-blue-50 text-blue-700 border-blue-200" },
    { label: "Active (Paid)", value: stats.activeMembers, color: "bg-green-50 text-green-700 border-green-200" },
    { label: "Unpaid / Inactive", value: stats.unpaidMembers, color: "bg-red-50 text-red-700 border-red-200" },
    { label: "Est. Revenue", value: `₹${stats.estimatedRevenue.toLocaleString()}`, color: "bg-yellow-50 text-yellow-700 border-yellow-200" },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
      {cards.map((card, idx) => (
        <div key={idx} className={`p-6 rounded-xl border shadow-sm ${card.color}`}>
          <p className="text-sm font-bold uppercase opacity-70">{card.label}</p>
          <p className="text-3xl font-extrabold mt-2">{card.value}</p>
        </div>
      ))}
    </div>
  );
}