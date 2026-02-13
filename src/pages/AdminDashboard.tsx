import { useState } from "react";
import Sidebar from "../components/admin/Sidebar";
import AdminStats from "../components/admin/AdminStats";
import PlansManager from "../components/admin/PlansManager";
import MembersManager from "../components/admin/MembersManager";
import ExpiryManager from "../components/admin/ExpiryManager";
import ContentManager from "../components/admin/ContentManager";

// Placeholder components for sections we haven't built yet
const PaymentsPlaceholder = () => <div className="p-10 bg-white border rounded-xl text-center">💳 Transaction History Table Coming Soon</div>;

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("dashboard");

  return (
    <div className="flex min-h-screen bg-gray-50 font-sans text-gray-900">

      {/* 1. Left Side Panel */}
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* 2. Main Content Area */}
      <div className="flex-1 flex flex-col">

        {/* Header Area (could also be extracted) */}
        <header className="bg-white border-b border-gray-200 px-8 py-4 flex justify-between items-center shadow-sm">
          <h2 className="text-xl font-bold capitalize">{activeTab} Overview</h2>
          <div className="text-sm text-gray-500">Admin Portal</div>
        </header>

        {/* Dynamic Content */}
        <main className="flex-1 p-8 overflow-y-auto">

          {/* Always show Stats on Dashboard tab */}
          {activeTab === 'dashboard' && (
            <div className="space-y-8">
              <AdminStats />
              {/* You can add charts or recent activity here later */}
              <div className="p-8 bg-white rounded-xl border border-dashed border-gray-300 text-center text-gray-500">
                Chart / Graph Area
              </div>
            </div>
          )}

          {/* Conditional Views */}
          {activeTab === 'plans' && <PlansManager />}
          {activeTab === 'members' && <MembersManager />}
          {activeTab === 'payments' && <PaymentsPlaceholder />}
          {activeTab === 'expiry' && <ExpiryManager />}
          {activeTab === 'content' && <ContentManager />}

        </main>
      </div>
    </div>
  );
}
