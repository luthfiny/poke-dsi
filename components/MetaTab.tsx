"use client";

import { useLiveMeta } from "@/lib/meta-context";
import { Loader2, RefreshCw } from "lucide-react";
import { useState } from "react";

export function MetaTab() {
  const { stats, timestamp, isLoading, error, refreshMeta } = useLiveMeta();
  const [showAllSpecies, setShowAllSpecies] = useState(false);
  const [showAllItems, setShowAllItems] = useState(false);
  const [showAllCores, setShowAllCores] = useState(false);

  if (isLoading) {
    return (
      <div className="p-8 max-w-6xl mx-auto flex flex-col items-center justify-center h-[80vh]">
        <Loader2 className="w-8 h-8 text-red-500 animate-spin mb-4" />
        <p className="text-white/50 animate-pulse font-mono text-sm tracking-widest uppercase">Fetching Live Grounding Data...</p>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="p-8 max-w-6xl mx-auto flex flex-col items-center justify-center h-[80vh]">
        <p className="text-red-500 bg-red-500/10 px-4 py-2 rounded border border-red-500/20">{error || "Failed to load meta tracking data."}</p>
        <button onClick={() => refreshMeta(true)} className="mt-4 flex items-center gap-2 bg-red-600 hover:bg-red-500 text-white px-4 py-2 rounded-md transition-colors font-medium">
          <RefreshCw className="w-4 h-4" /> Retry Ingestion
        </button>
      </div>
    );
  }

  const displayedPokemon = showAllSpecies ? stats.topPokemon : stats.topPokemon.slice(0, 5);
  const displayedItems = showAllItems ? stats.topItems : stats.topItems.slice(0, 5);
  const displayedCores = showAllCores ? stats.topCores : stats.topCores.slice(0, 5);

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto h-full overflow-y-auto pb-24 md:pb-8">
      <header className="mb-6 md:mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-4xl font-bold tracking-tight text-white mb-2">Meta Intelligence</h2>
          <p className="text-gray-400">Current public meta snapshot based on cross-validated sources.</p>
          <div className="mt-4 inline-flex items-center gap-2 bg-[#1A1A1A] border border-gray-800 rounded px-3 py-1 text-xs font-mono text-gray-400">
            <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
             Snapshot Timestamp: {timestamp ? new Date(timestamp).toLocaleString() : "N/A"}
          </div>
        </div>
        <button onClick={() => refreshMeta(true)} className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white px-3 py-1.5 rounded text-sm transition-colors w-max">
          <RefreshCw className="w-3.5 h-3.5" /> Re-sync
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Top Pokemon */}
        <div className="col-span-1 md:col-span-2 lg:col-span-2 bg-[#141414] border border-gray-800 rounded-xl p-6">
          <h3 className="text-lg font-medium text-white mb-6 border-b border-gray-800 pb-2">Top Species by Usage</h3>
          <div className="space-y-4">
            {displayedPokemon.map((p) => (
              <div key={p.rank} className="flex flex-col p-4 rounded-lg bg-[#0f0f0f] border border-gray-800/50 hover:border-gray-700 transition-colors">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-4">
                    <span className="text-gray-500 font-mono text-sm w-6">#{p.rank}</span>
                    <span className="font-bold text-gray-100 text-lg">{p.species}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-semibold text-gray-300">{p.usage}</span>
                    <span className={`text-xs font-mono ${p.trend.startsWith("-") ? "text-red-400" : "text-green-400"}`}>
                      {p.trend}
                    </span>
                  </div>
                </div>
                {p.commonItems && p.commonItems.length > 0 && (
                  <div className="flex flex-wrap gap-2 pl-10">
                    {p.commonItems.map((itemObj, idx) => (
                      <span key={idx} className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-[#1a1a1a] border border-gray-800 text-[11px] font-medium text-gray-400">
                        <span className="text-gray-300">{itemObj.item}</span> <span className="opacity-60">{itemObj.usage}</span>
                      </span>
                    ))}
                  </div>
                 )}
              </div>
            ))}
          </div>
          
          {stats.topPokemon.length > 5 && (
            <button 
              onClick={() => setShowAllSpecies(!showAllSpecies)}
              className="w-full py-3 mt-4 border border-dashed border-gray-800 hover:border-gray-600 text-sm font-medium text-gray-400 hover:text-white rounded-lg transition-colors"
            >
              {showAllSpecies ? "Show Less" : `View Top ${stats.topPokemon.length} Pokémon`}
            </button>
          )}
        </div>

        {/* Top Items & Cores */}
        <div className="space-y-6">
          {/* Top Items */}
          <div className="bg-[#141414] border border-gray-800 rounded-xl p-6">
            <h3 className="text-lg font-medium text-white mb-4 border-b border-gray-800 pb-2">Top Items</h3>
            <div className="space-y-3">
              {displayedItems.map((i, idx) => (
                <div key={idx} className="flex justify-between items-center text-sm">
                  <span className="text-gray-300">{i.item}</span>
                  <span className="text-gray-500 font-mono">{i.usage}</span>
                </div>
              ))}
            </div>
            {stats.topItems.length > 5 && (
              <button 
                onClick={() => setShowAllItems(!showAllItems)}
                className="w-full py-2 mt-4 border border-dashed border-gray-800 hover:border-gray-600 text-xs font-medium text-gray-400 hover:text-white rounded-lg transition-colors"
              >
                {showAllItems ? "Show Less" : `View All ${stats.topItems.length} Items`}
              </button>
            )}
          </div>

          {/* Top Cores */}
          <div className="bg-[#141414] border border-gray-800 rounded-xl p-6">
            <h3 className="text-lg font-medium text-white mb-4 border-b border-gray-800 pb-2">Common Cores</h3>
            <div className="space-y-3">
              {displayedCores.map((c, idx) => (
                <div key={idx} className="text-sm flex flex-col gap-1">
                  <span className="text-gray-300">{c.core}</span>
                  <span className="text-gray-500 font-mono text-xs">{c.frequency}</span>
                </div>
              ))}
            </div>
            {stats.topCores.length > 5 && (
              <button 
                onClick={() => setShowAllCores(!showAllCores)}
                className="w-full py-2 mt-4 border border-dashed border-gray-800 hover:border-gray-600 text-xs font-medium text-gray-400 hover:text-white rounded-lg transition-colors"
              >
                {showAllCores ? "Show Less" : `View All ${stats.topCores.length} Cores`}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
