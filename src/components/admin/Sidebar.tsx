// src/components/admin/Sidebar.tsx
import { 
  LayoutDashboard, 
  CreditCard, 
  Users, 
  Calendar, 
  Layout, 
  LogOut // <--- Imported LogOut Icon
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import Logo from '../../assets/logo.jpeg';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function Sidebar({ activeTab, setActiveTab }: SidebarProps) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'plans', label: 'Plans', icon: CreditCard },
    { id: 'members', label: 'Members', icon: Users },
    { id: 'expiry', label: 'Expiry & Messages', icon: Calendar },
    { id: 'content', label: 'Content Manager', icon: Layout },
  ];

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  return (
    <aside className="w-64 bg-gray-900 text-white flex flex-col shadow-xl h-screen sticky top-0">
      {/* Logo/Title */}
      <div className="flex items-center gap-2">
        <img src={Logo} alt="Logo" className="w-10 h-10 " />
        <h1 className="text-2xl font-extrabold tracking-tighter text-white">
          M+ GYM <span className="text-yellow-600">ADMIN</span>
        </h1>
      </div>

      {/* Navigation - flex-1 pushes the bottom content down */}
      <nav className="flex-1 p-4 space-y-2 flex flex-col">
        {/* Menu Items */}
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all ${
                activeTab === item.id
                  ? 'bg-yellow-500 text-black shadow-lg'
                  : 'text-gray-300 hover:bg-gray-800 hover:text-white'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </button>
          );
        })}

        {/* Spacer to push Logout to the bottom */}
        <div className="flex-1"></div>

        {/* Divider */}
        <div className="h-px bg-gray-800 my-2"></div>

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium text-red-400 hover:bg-red-900/20 hover:text-red-300 transition-all"
        >
          <LogOut className="w-5 h-5" />
          <span>Log Out</span>
        </button>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gray-700 text-xs text-gray-400 text-center">
        © 2026 M+ Gym
      </div>
    </aside>
  );
}