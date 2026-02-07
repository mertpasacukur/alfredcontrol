"use client";

import { useState } from "react";
import { Header } from "@/components/Header";
import { ActivityFeed } from "@/components/ActivityFeed";
import { Calendar } from "@/components/Calendar";
import { GlobalSearch } from "@/components/GlobalSearch";
import { ModelsPanel } from "@/components/ModelsPanel";
import { AIInsights } from "@/components/AIInsights";
import { AppsHub } from "@/components/AppsHub";
import { MemoryViewer } from "@/components/MemoryViewer";
import { Stats } from "@/components/Stats";

type Tab = "apps" | "activity" | "calendar" | "search" | "models" | "insights" | "memory";

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("apps");

  return (
    <main className="min-h-screen bg-[#0a0a0f]">
      <Header />
      
      {/* Stats Bar */}
      <Stats />
      
      {/* Tab Navigation */}
      <div className="max-w-7xl mx-auto px-4 py-5">
        <div className="flex space-x-2 bg-[#12121a] p-1.5 rounded-2xl border border-[#1e1e2e] overflow-x-auto scrollbar-hide">
          <TabButton 
            active={activeTab === "apps"} 
            onClick={() => setActiveTab("apps")}
            icon="🚀"
            label="Apps Hub"
          />
          <TabButton 
            active={activeTab === "activity"} 
            onClick={() => setActiveTab("activity")}
            icon="📊"
            label="Activity"
          />
          <TabButton 
            active={activeTab === "memory"} 
            onClick={() => setActiveTab("memory")}
            icon="📖"
            label="Memory"
          />
          <TabButton 
            active={activeTab === "calendar"} 
            onClick={() => setActiveTab("calendar")}
            icon="📅"
            label="Calendar"
          />
          <TabButton 
            active={activeTab === "search"} 
            onClick={() => setActiveTab("search")}
            icon="🔍"
            label="Search"
          />
          <TabButton 
            active={activeTab === "models"} 
            onClick={() => setActiveTab("models")}
            icon="🧠"
            label="Models"
          />
          <TabButton 
            active={activeTab === "insights"} 
            onClick={() => setActiveTab("insights")}
            icon="💡"
            label="Insights"
          />
        </div>
      </div>

      {/* Content with fade transition */}
      <div className="max-w-7xl mx-auto px-4 pb-8">
        <div className="animate-fade-in" key={activeTab}>
          {activeTab === "apps" && <AppsHub />}
          {activeTab === "activity" && <ActivityFeed />}
          {activeTab === "memory" && <MemoryViewer />}
          {activeTab === "calendar" && <Calendar />}
          {activeTab === "search" && <GlobalSearch />}
          {activeTab === "models" && <ModelsPanel />}
          {activeTab === "insights" && <AIInsights />}
        </div>
      </div>
    </main>
  );
}

function TabButton({ 
  active, 
  onClick, 
  icon, 
  label 
}: { 
  active: boolean; 
  onClick: () => void; 
  icon: string; 
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex-1 flex items-center justify-center gap-2 py-3 px-3 sm:px-4 rounded-xl font-medium transition-all duration-300 whitespace-nowrap min-w-[48px] ${
        active 
          ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/25" 
          : "text-gray-500 hover:text-gray-300 hover:bg-[#1a1a25]"
      }`}
    >
      <span className="text-lg">{icon}</span>
      <span className="hidden sm:inline text-sm">{label}</span>
    </button>
  );
}
