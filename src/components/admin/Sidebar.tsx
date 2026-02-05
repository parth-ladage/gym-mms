import { 
  LayoutDashboard, 
  Users, 
  CreditCard, 
  Settings, 
  LogOut 
} from "lucide-react"; // You might need to install lucide-react or use text labels
import { useAuth } from "../../context/AuthContext";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function Sidebar({ activeTab, setActiveTab }: SidebarProps) {
  const { logout } = useAuth();

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard size={20} /> },
    { id: "members", label: "Members", icon: <Users size={20} /> },
    { id: "plans", label: "Plans", icon: <CreditCard size={20} /> },
    { id: "payments", label: "Payments", icon: <Settings size={20} /> }, // Using generic icon if lucide not installed
  ];

  return (
    <div className="w-64 bg-white border-r border-yellow-200 min-h-screen flex flex-col shadow-xl shadow-yellow-500/5">
      {/* Brand */}
      <div className="p-6 border-b border-yellow-100 flex items-center gap-2">
         <h1 className="text-2xl font-extrabold tracking-tighter text-gray-900">
          M+ <span className="text-yellow-600">ADMIN</span>
        </h1>
      </div>

      {/* Menu */}
      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-bold transition-all ${
              activeTab === item.id
                ? "bg-yellow-500 text-black shadow-md shadow-yellow-500/20"
                : "text-gray-500 hover:bg-yellow-50 hover:text-yellow-600"
            }`}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-yellow-100">
        <button
          onClick={() => logout()}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg font-bold text-red-500 hover:bg-red-50 transition-colors"
        >
          <LogOut size={20} />
          Sign Out
        </button>
      </div>
    </div>
  );
}