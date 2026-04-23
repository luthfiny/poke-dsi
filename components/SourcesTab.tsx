"use client";

import { useLiveMeta } from "@/lib/meta-context";
import { CheckCircle2, AlertTriangle, Clock, Loader2 } from "lucide-react";

export function SourcesTab() {
  const { sources, isLoading, error } = useLiveMeta();

  if (isLoading) {
    return (
      <div className="p-8 max-w-6xl mx-auto flex flex-col items-center justify-center h-[80vh]">
        <Loader2 className="w-8 h-8 text-red-500 animate-spin mb-4" />
        <p className="text-white/50 animate-pulse font-mono text-sm tracking-widest uppercase">Fetching Grounded Sources...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 max-w-6xl mx-auto flex flex-col items-center justify-center h-[80vh]">
        <p className="text-red-500 bg-red-500/10 px-4 py-2 rounded border border-red-500/20">{error || "Failed to load sources."}</p>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto h-full overflow-y-auto pb-24 md:pb-8">
      <header className="mb-6 md:mb-10">
        <h2 className="text-4xl font-bold tracking-tight text-white mb-2">Data Sources</h2>
        <p className="text-gray-400">Transparency and health status of all data pipelines feeding the AI.</p>
      </header>

      <div className="bg-[#141414] border border-gray-800 rounded-xl overflow-hidden">
        <div className="grid grid-cols-12 gap-4 p-4 border-b border-gray-800 bg-[#1A1A1A] text-xs font-semibold uppercase tracking-wider text-gray-500">
          <div className="col-span-4">Source</div>
          <div className="col-span-3">URL</div>
          <div className="col-span-2">Last Fetch</div>
          <div className="col-span-2">Confidence</div>
          <div className="col-span-1 text-right">Status</div>
        </div>
        
        <div className="divide-y divide-gray-800/50">
          {sources.map((source, i) => (
            <div key={source.id || i} className="grid grid-cols-12 gap-4 p-4 items-center">
              <div className="col-span-4 font-medium text-gray-200">{source.name}</div>
              <div className="col-span-3 text-xs text-blue-400 hover:underline truncate">
                <a href={source.url} target="_blank" rel="noreferrer">{source.url}</a>
              </div>
              <div className="col-span-2 text-sm text-gray-400 flex items-center gap-2">
                <Clock className="w-3 h-3" />
                {source.lastFetch}
              </div>
              <div className="col-span-2 text-sm">
                <span className={`px-2 py-1 rounded text-xs ${
                  source.confidence === 'High' ? 'bg-green-500/10 text-green-400' : 
                  source.confidence === 'Medium' ? 'bg-yellow-500/10 text-yellow-400' : 'bg-red-500/10 text-red-400'
                }`}>
                  {source.confidence}
                </span>
              </div>
              <div className="col-span-1 flex justify-end">
                {source.status === "ok" ? (
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-yellow-500" />
                )}
              </div>
            </div>
          ))}
          {sources.length === 0 && (
            <div className="p-8 text-center text-gray-500 font-mono text-sm">No sources tracked in current snapshot.</div>
          )}
        </div>
      </div>
    </div>
  );
}
