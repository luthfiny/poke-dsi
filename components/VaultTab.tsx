"use client";

import { useState } from "react";
import { Database, FolderHeart, Trash2, ArrowRight, X } from "lucide-react";
import { useVault } from "@/hooks/use-vault";
import { motion, AnimatePresence } from "motion/react";

export function VaultTab() {
  const { teams, deleteTeam, isMounted } = useVault();

  const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null);

  if (!isMounted) return <div />;

  if (teams.length === 0) {
    return (
      <div className="p-4 md:p-8 max-w-4xl mx-auto h-full flex flex-col justify-center items-center text-center overflow-y-auto pb-24 md:pb-8">
        <div className="w-24 h-24 bg-[#141414] border border-gray-800 rounded-full flex items-center justify-center mb-6 relative shadow-xl">
          <Database className="w-10 h-10 text-gray-500" />
        </div>
        
        <h2 className="text-3xl font-bold tracking-tight text-white mb-4">Your Private Vault is Empty</h2>
        <p className="text-gray-400 max-w-md mx-auto mb-8">
          The vault securely stores your parsed Teams and Meta strategies strictly locally on your device.
        </p>
        
        <div className="bg-[#1A1A1A] border border-gray-800 rounded-xl p-6 text-left max-w-sm w-full">
          <h3 className="text-white font-medium mb-2 flex items-center gap-2">
            <FolderHeart className="w-4 h-4 text-red-500" /> How to save
          </h3>
          <p className="text-sm text-gray-500">
            Head over to the <strong className="text-gray-300">Team Lab</strong>, extract a raw paste, and click &quot;Save to Vault&quot; to securely store it here for Coach access.
          </p>
        </div>
      </div>
    );
  }

  const selectedTeam = teams.find(t => t.id === selectedTeamId);

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto h-full flex flex-col overflow-y-auto pb-24 md:pb-8 relative">
      {/* Detail Overlay */}
      <AnimatePresence>
        {selectedTeam && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="absolute inset-0 z-50 bg-[#0a0a0c] overflow-y-auto p-4 md:p-8 pb-32"
          >
            <div className="max-w-4xl mx-auto">
               <button 
                 onClick={() => setSelectedTeamId(null)}
                 className="flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition-colors"
               >
                 <ArrowRight className="w-4 h-4 rotate-180" /> Back to Vault
               </button>
               
               <div className="flex justify-between items-start mb-8">
                 <div>
                   <h2 className="text-3xl font-bold text-white mb-2">{selectedTeam.name}</h2>
                   <div className="flex items-center gap-4 text-sm font-mono text-gray-500">
                     <span>Parsed: {new Date(selectedTeam.createdAt).toLocaleString()}</span>
                     <span className="px-2 py-0.5 bg-red-500/10 text-red-400 rounded">Threat: {selectedTeam.data.threatScore || selectedTeam.data.threat_level || "N/A"}/10</span>
                   </div>
                 </div>
                 <button 
                    onClick={() => {
                      deleteTeam(selectedTeam.id);
                      setSelectedTeamId(null);
                    }}
                    className="flex items-center gap-2 px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded transition-colors"
                 >
                   <Trash2 className="w-4 h-4" /> Delete Team
                 </button>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {selectedTeam.data?.team_members?.map((member: any, i: number) => (
                    <div key={i} className="bg-[#111111] border border-gray-800 rounded-lg p-5">
                      <div className="flex items-center justify-between mb-3 pb-3 border-b border-gray-800">
                        <span className="font-bold text-white text-lg">{member.species}</span>
                        {member.item && <span className="text-xs text-blue-400 font-mono">@ {member.item}</span>}
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-sm mb-4">
                        <div className="text-gray-400"><span className="text-gray-600 block text-xs uppercase mb-0.5 tracking-wider">Ability</span> {member.ability || 'N/A'}</div>
                        <div className="text-gray-400"><span className="text-gray-600 block text-xs uppercase mb-0.5 tracking-wider">Tera Type</span> {member.tera_type || member.teraType || 'N/A'}</div>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {member.moves?.map((move: string, idx: number) => (
                          <span key={idx} className="px-2.5 py-1 bg-[#1a1a1a] text-gray-300 text-xs rounded border border-gray-800 font-medium tracking-wide">
                            {move}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
               </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <header className="mb-6 md:mb-10 shrink-0">
        <h2 className="text-4xl font-bold tracking-tight text-white mb-2 flex items-center gap-3">
          <Database className="w-8 h-8 text-red-500" /> Private Vault
        </h2>
        <p className="text-gray-400">Your locally encrypted competitive strategy and squad archives.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence>
          {teams.map((team) => (
            <motion.div 
              key={team.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              onClick={() => setSelectedTeamId(team.id)}
              className="bg-[#141414] border border-gray-800 rounded-xl p-5 hover:border-red-500/50 transition-colors flex flex-col shadow-lg cursor-pointer group"
            >
              <div className="flex justify-between items-start mb-4 gap-4">
                <h3 className="text-lg font-bold text-white leading-tight group-hover:text-red-400 transition-colors">{team.name}</h3>
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteTeam(team.id);
                  }}
                  className="p-1.5 text-gray-500 hover:text-red-400 hover:bg-red-400/10 rounded transition-colors shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              
              <div className="text-xs text-gray-500 font-mono mb-4">
                Parsed {new Date(team.createdAt).toLocaleDateString()}
              </div>

              <div className="flex flex-wrap gap-2 mt-auto">
                {team.data?.team_members?.slice(0, 6).map((m: any, i: number) => (
                  <span key={i} className="px-2 py-1 bg-[#2a2a2a] rounded text-[10px] font-bold text-gray-300">
                    {m.species}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
