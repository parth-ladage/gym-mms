import { useState, useEffect } from "react";
import { 
  collection, 
  deleteDoc, 
  doc, 
  query, 
  // where, // Uncomment if you want to filter later
  onSnapshot 
} from "firebase/firestore"; 
import { db } from "../../lib/firebase";

// ------------------------------------------
// FIX: Define the Interface HERE (Top Level)
// ------------------------------------------
interface UserData {
  uid: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  role: string;
  mobile?: string;
  height?: number;
  weight?: number;
  membership?: {
    status: 'active' | 'inactive';
    plan?: string;
    startDate?: any;
  };
  createdAt?: any;
}

export default function MembersManager() {
  // Now TypeScript knows what "UserData" is
  const [members, setMembers] = useState<UserData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    // 1. Fetch ALL users (Simplest query to debug visibility issues)
    const q = query(collection(db, "users"));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const loadedMembers = snapshot.docs.map(doc => ({
        uid: doc.id,
        ...doc.data()
      })) as UserData[];

      console.log("🔥 Loaded Members from DB:", loadedMembers); // Check Console!
      setMembers(loadedMembers);
      setLoading(false);
    }, (error) => {
      console.error("❌ Snapshot Error:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleDelete = async (uid: string) => {
    if (!confirm("Are you sure? This will delete their account data permanently.")) return;
    try {
      await deleteDoc(doc(db, "users", uid));
    } catch (error) {
      alert("Failed to delete user. Check permissions.");
    }
  };

  const filteredMembers = members.filter(m => 
    m.email.toLowerCase().includes(searchTerm.toLowerCase()) || 
    m.displayName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-4 rounded-xl border border-yellow-200 shadow-sm">
        <h2 className="text-xl font-bold">Member Directory <span className="text-gray-400 text-sm ml-2">({members.length})</span></h2>
        <input 
          type="text" 
          placeholder="🔍 Search by email or name..." 
          className="px-4 py-2 border border-gray-300 rounded-lg w-full md:w-64 focus:border-yellow-500 focus:outline-none"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase text-gray-500 font-bold">
                <th className="px-6 py-4">Member</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Plan</th>
                <th className="px-6 py-4">Stats</th>
                <th className="px-6 py-4">Mobile</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr><td colSpan={6} className="p-8 text-center text-gray-500">Loading directory...</td></tr>
              ) : filteredMembers.length === 0 ? (
                <tr><td colSpan={6} className="p-8 text-center text-gray-500">No members found.</td></tr>
              ) : (
                filteredMembers.map((member) => (
                  <tr key={member.uid} className="hover:bg-yellow-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center font-bold text-gray-500 overflow-hidden text-sm">
                           {member.photoURL ? (
                             <img src={member.photoURL} alt="Avatar" className="w-full h-full object-cover" />
                           ) : (
                             (member.displayName?.[0] || member.email[0] || "?").toUpperCase()
                           )}
                        </div>
                        <div>
                          <p className="font-bold text-gray-900">{member.displayName || "No Name"}</p>
                          <p className="text-xs text-gray-500">{member.email}</p>
                          {member.role === 'admin' && <span className="text-[10px] bg-black text-white px-1 rounded ml-1">ADMIN</span>}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${member.membership?.status === 'active' ? 'bg-green-100 text-green-800 border-green-200' : 'bg-gray-100 text-gray-800 border-gray-200'}`}>
                        {member.membership?.status === 'active' ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm font-medium">
                      {member.membership?.plan ? <span className="text-yellow-600 font-bold">{member.membership.plan}</span> : <span className="text-gray-400 italic">None</span>}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {member.height && member.weight ? `${member.height}cm / ${member.weight}kg` : '-'}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600 font-mono">
                      {member.mobile || '-'}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button onClick={() => handleDelete(member.uid)} className="text-gray-400 hover:text-red-600 transition-colors p-2" title="Delete User">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}