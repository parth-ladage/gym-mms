import { useAuth } from "../context/AuthContext";
import Logo from "../assets/logo.jpeg";

interface HeaderProps {
  title: string; // "MEMBER" or "ADMIN"
  children?: React.ReactNode;
}

export default function Header({ title, children }: HeaderProps) {
  const { userProfile, logout } = useAuth();

  return (
    <nav className="bg-white border-b border-yellow-200 px-6 py-4 shadow-sm shadow-yellow-500/10 flex justify-between items-center sticky top-0 z-50">
      {/* Branding */}
      <div className="flex items-center gap-2">
        <img src={Logo} alt="Logo" className="w-10 h-10 " />
        <h1 className="text-2xl font-extrabold tracking-tighter text-gray-900">
          M+ GYM <span className="text-yellow-600">{title}</span>
        </h1>
      </div>

      {/* User Info & Logout */}
      <div className="flex items-center gap-4">
        {children}
        <span className="text-sm font-medium text-gray-600 hidden sm:block">
          {userProfile?.displayName}
        </span>
        <button
          onClick={() => logout()}
          className="px-4 py-2 text-sm font-bold bg-black text-white rounded-md hover:bg-gray-800 transition-colors shadow-md shadow-gray-500/30"
        >
          Log Out
        </button>
      </div>
    </nav>
  );
}