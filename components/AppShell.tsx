"use client";

import React, { useState } from "react";
import { CoachTab } from "./CoachTab";
import { MetaTab } from "./MetaTab";
import { TeamLabTab } from "./TeamLabTab";
import { VaultTab } from "./VaultTab";
import { SourcesTab } from "./SourcesTab";
import { MessageSquare, BarChart2, FlaskConical, Database, FileText } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useIsMobile } from "@/hooks/use-mobile";

type Tab = "coach" | "meta" | "teamlab" | "vault" | "sources";

function PokeballLogo() {
  return (
    <div className="relative w-8 h-8 rounded-full overflow-hidden border border-white/40 shrink-0 bg-[#0d0d10] shadow-[0_0_10px_rgba(220,38,38,0.3)]">
      <div className="absolute top-0 left-0 w-full h-[46%] bg-gradient-to-b from-red-500 to-red-600"></div>
      <div className="absolute bottom-0 left-0 w-full h-[46%] bg-gradient-to-t from-gray-300 to-white"></div>
      <div className="absolute top-[46%] left-0 w-full h-[8%] bg-[#0d0d10]"></div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 bg-[#0d0d10] rounded-full flex items-center justify-center">
        <div className="w-1.5 h-1.5 bg-white rounded-full border border-gray-300"></div>
      </div>
      <div className="absolute top-[8%] w-full text-center text-[5px] font-black tracking-tight text-white/90 drop-shadow-md">
        DSI
      </div>
    </div>
  );
}

export function AppShell() {
  const [activeTab, setActiveTab] = useState<Tab>("meta");
  const isMobile = useIsMobile();
  const [isMounted, setIsMounted] = useState(false);
  
  React.useEffect(() => {
    const timer = setTimeout(() => setIsMounted(true), 0);
    return () => clearTimeout(timer);
  }, []);

  const tabs = [
    { id: "coach", label: "Coach", icon: MessageSquare },
    { id: "meta", label: "Meta", icon: BarChart2 },
    { id: "teamlab", label: "Team Lab", icon: FlaskConical },
    { id: "vault", label: "Vault", icon: Database },
    { id: "sources", label: "Sources", icon: FileText },
  ];

  if (!isMounted) {
    return <div className="h-screen bg-[#0a0a0c]"></div>;
  }

  return (
    <div className="flex flex-col md:flex-row h-screen overflow-hidden bg-[#0a0a0c] text-[#e0e0e0]">
      {/* Mobile Header */}
      {isMobile && (
        <header className="h-14 border-b border-white/10 bg-[#0d0d10] flex items-center justify-between px-4 shrink-0 z-20 sticky top-0">
          <div className="flex items-center gap-2">
            <PokeballLogo />
            <h1 className="text-base font-bold tracking-tight text-white">Poké-DSI</h1>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
            <span className="text-[9px] text-white/50 font-mono uppercase tracking-widest">Grounding</span>
          </div>
        </header>
      )}

      {/* Desktop Sidebar Navigation */}
      {!isMobile && (
        <nav className="w-64 border-r border-white/10 bg-[#0d0d10] flex flex-col pt-8 pb-4 px-4 shadow-xl z-20 relative">
          <div className="mb-10 px-2 flex flex-col gap-1">
            <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-3">
              <PokeballLogo />
              Poké-DSI <span className="text-[10px] font-mono text-red-500 ml-2 border border-red-500/30 px-1.5 py-0.5 rounded tracking-widest hidden lg:inline">CHAMPIONS</span>
            </h1>
          </div>

          <div className="flex-1 space-y-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as Tab)}
                  className={`
                    w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all relative
                    ${isActive ? "text-white bg-white/5" : "text-gray-400 hover:text-gray-200 hover:bg-white/5 opacity-60 hover:opacity-100"}
                  `}
                >
                  {isActive && (
                    <motion.div
                      layoutId="active-nav-desktop"
                      className="absolute inset-x-0 inset-y-0 bg-white/5 border border-white/10 rounded-md"
                      transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                    />
                  )}
                  <Icon className="w-5 h-5 z-10" strokeWidth={isActive ? 2 : 1.5} />
                  <span className="z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-auto px-2">
             <div className="mt-4 pt-4 border-t border-white/10">
               <p className="text-[10px] text-white/50 font-mono flex items-center gap-2 uppercase tracking-widest">
                 <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                 Grounding: Active
               </p>
             </div>
          </div>
        </nav>
      )}

      {/* Main Content Area */}
      <main className="flex-1 relative overflow-hidden bg-[#0a0a0c]">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 overflow-y-auto"
          >
            {activeTab === "coach" && <CoachTab />}
            {activeTab === "meta" && <MetaTab />}
            {activeTab === "teamlab" && <TeamLabTab />}
            {activeTab === "vault" && <VaultTab />}
            {activeTab === "sources" && <SourcesTab />}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Mobile Bottom Navigation */}
      {isMobile && (
        <nav className="h-[72px] border-t border-white/10 bg-[#0d0d10] flex items-center justify-around px-2 shrink-0 z-20 pb-safe relative">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as Tab)}
                className={`
                  flex flex-col items-center justify-center w-full h-full gap-1 relative z-10
                  ${isActive ? "text-red-400" : "text-gray-500 hover:text-gray-300"}
                `}
              >
                {isActive && (
                  <motion.div
                    layoutId="active-nav-mobile"
                    className="absolute inset-x-2 -top-1 h-0.5 bg-red-400 rounded-b-md"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
                  />
                )}
                <div className={`${isActive ? "bg-red-500/10" : ""} p-1.5 rounded-xl transition-colors`}>
                  <Icon className="w-5 h-5" strokeWidth={isActive ? 2.5 : 1.5} />
                </div>
                <span className="text-[9px] font-medium tracking-wide">{tab.label}</span>
              </button>
            );
          })}
        </nav>
      )}
    </div>
  );
}
