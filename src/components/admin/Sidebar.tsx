// src/components/admin/Sidebar.tsx
import { LayoutDashboard, CreditCard, Users, Calendar, MessageSquare, Layout } from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function Sidebar({ activeTab, setActiveTab }: SidebarProps) {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'plans', label: 'Plans', icon: CreditCard },
    { id: 'members', label: 'Members', icon: Users },
    { id: 'expiry', label: 'Expiry & Messages', icon: Calendar },
    { id: 'content', label: 'Content Manager', icon: Layout },
  ];

  return (
    <aside className="w-64 bg-gray-900 text-white flex flex-col shadow-xl">
      {/* Logo/Title */}
      <div className="p-6 border-b border-gray-700">
        <h2 className="text-2xl font-extrabold tracking-tight">Admin Panel</h2>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all ${activeTab === item.id
                  ? 'bg-yellow-500 text-black shadow-lg'
                  : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gray-700 text-xs text-gray-400 text-center">
        © 2026 M+ Gym
      </div>
    </aside>
  );
}