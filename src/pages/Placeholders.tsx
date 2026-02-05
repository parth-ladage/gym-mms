import { useAuth } from "../context/AuthContext";

export const Home = () => (
  <div className="p-10 text-2xl font-bold">
    🏠 Public Landing Page 
    <br />
    <a href="/login" className="text-blue-500 underline text-lg mt-4 inline-block">Go to Login</a>
  </div>
);

export const Unauthorized = () => (
  <div className="p-10 text-red-600 font-bold text-2xl">
    ⛔ 403: You do not have permission to view this page.
  </div>
);

export const MemberDashboard = () => {
  const { user, logout } = useAuth(); // <--- Get the user and logout function

  return (
    <div className="p-10 bg-green-50 text-green-900 h-screen">
      <h1 className="text-2xl font-bold mb-4">👤 Member Dashboard</h1>
      <p className="mb-4">
        You are seeing this because you are logged in as: <br/>
        <span className="font-mono bg-green-200 px-2 py-1 rounded">{user?.email}</span>
      </p>
      
      <button 
        onClick={() => logout()} 
        className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition"
      >
        Force Logout
      </button>
    </div>
  );
};

export const AdminDashboard = () => <div className="p-10 bg-slate-900 text-white h-screen">🛠️ Admin Dashboard</div>;