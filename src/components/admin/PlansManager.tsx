import { useState, useEffect } from "react";
import { collection, addDoc, getDocs, deleteDoc, doc, query, orderBy } from "firebase/firestore";
import { db } from "../../lib/firebase";

interface Plan {
  id: string;
  name: string;
  price: number;
  duration: string;
  features: string[];
}

export default function PlansManager() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ name: "", price: "", duration: "1 Month", features: "" });

  useEffect(() => { fetchPlans(); }, []);

  const fetchPlans = async () => {
    const q = query(collection(db, "plans"), orderBy("price", "asc"));
    const snapshot = await getDocs(q);
    setPlans(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Plan)));
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await addDoc(collection(db, "plans"), {
        name: formData.name,
        price: Number(formData.price),
        duration: formData.duration,
        features: formData.features.split(',').map(f => f.trim()).filter(Boolean),
      });
      setFormData({ name: "", price: "", duration: "1 Month", features: "" });
      fetchPlans();
    } catch (err) { alert("Error creating plan"); } 
    finally { setLoading(false); }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Delete this plan?")) {
      await deleteDoc(doc(db, "plans", id));
      fetchPlans();
    }
  };

  return (
    <div className="space-y-8">
       {/* Create Plan Form */}
       <div className="bg-white p-6 rounded-xl border border-yellow-200 shadow-sm">
          <h2 className="text-xl font-bold mb-4">Create New Plan</h2>
          <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <input type="text" placeholder="Plan Name" required className="p-2 border rounded" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
             <input type="number" placeholder="Price" required className="p-2 border rounded" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} />
             <select className="p-2 border rounded" value={formData.duration} onChange={e => setFormData({...formData, duration: e.target.value})}>
                <option>1 Month</option><option>3 Months</option><option>6 Months</option><option>1 Year</option>
             </select>
             <input type="text" placeholder="Features (comma separated)" required className="p-2 border rounded" value={formData.features} onChange={e => setFormData({...formData, features: e.target.value})} />
             <button disabled={loading} className="col-span-2 bg-black text-white py-2 rounded font-bold hover:bg-gray-800">{loading ? "Saving..." : "Create Plan"}</button>
          </form>
       </div>

       {/* List Plans */}
       <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map(plan => (
             <div key={plan.id} className="bg-white border border-gray-200 p-6 rounded-xl relative shadow-sm">
                <button onClick={() => handleDelete(plan.id)} className="absolute top-2 right-2 text-red-500 text-xs font-bold bg-red-50 p-1 rounded">DELETE</button>
                <h3 className="font-bold">{plan.name}</h3>
                <p className="text-2xl font-extrabold text-yellow-600">₹{plan.price}</p>
                <p className="text-gray-500 text-sm">{plan.duration}</p>
             </div>
          ))}
       </div>
    </div>
  );
}