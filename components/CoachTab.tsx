"use client";

import { useState } from "react";
import { GoogleGenAI, Type } from "@google/genai";
import Markdown from 'react-markdown';
import { Send, Cpu, Bug, ChevronRight, Loader2 } from "lucide-react";
import { useLiveMeta } from "@/lib/meta-context";

const ai = new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY });

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    answer_markdown: { type: Type.STRING, description: "The coach's response formatted in Markdown." },
    confidence: { type: Type.STRING, description: "Confidence level of the response (e.g., High, Medium, Low)." },
    reasoning_basis: { type: Type.STRING, description: "One of: Current public meta, User private data, General game knowledge, Mixed basis." },
    recommended_changes: { 
      type: Type.ARRAY, 
      items: { type: Type.STRING },
      description: "Any actionable changes or suggestions (array of strings)." 
    },
    unknowns: { 
      type: Type.ARRAY, 
      items: { type: Type.STRING },
      description: "Any unknowns or things lack data for (array of strings)." 
    },
    cited_sources: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "List of cited sources used in the answer."
    }
  },
  required: ["answer_markdown", "confidence", "reasoning_basis", "recommended_changes", "unknowns", "cited_sources"]
};

type ChatMessage = {
  role: "user" | "coach";
  content: string;
  structured?: any;
};

export function CoachTab() {
  const { stats, timestamp, sources, isLoading: isMetaLoading } = useLiveMeta();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const systemInstruction = `You are Poké-DSI, a high-trust competitive Pokémon Champions strategy assistant.

Your job is to help users understand the current public meta, evaluate teams, and suggest practical improvements. You must distinguish between four evidence bases: current public meta, user private data, general game knowledge, and mixed evidence.

Rules:
1. Never invent a current-meta statistic.
2. If a claim depends on current meta, prefer provided structured snapshot data over model memory.
3. If current-meta evidence is missing or stale, say so clearly.
4. Never invent moves, items, species, abilities, or tournament results.
5. Give concise and actionable recommendations.
6. Explain uncertainty when confidence is medium or low.
7. Cite the source names and freshness timestamps provided in context.
8. If a Pokémon or strategy is not represented in current available data, say: I do not have enough current public data to make a confident recommendation on that Pokémon in this cycle.

Current Public Meta Snapshot:
Snapshot Timestamp: ${timestamp || "Unknown"}
Top Species: ${JSON.stringify(stats?.topPokemon || [])}
Top Items: ${JSON.stringify(stats?.topItems || [])}
Top Cores: ${JSON.stringify(stats?.topCores || [])}
Sources Available: ${JSON.stringify(sources?.map(s => s.name) || [])}

Return JSON matching the schema.`;

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || isLoading || isMetaLoading) return;

    const userMessage: ChatMessage = { role: "user", content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      // Build history
      const contents = messages.map(m => ({
        role: m.role === "coach" ? "model" : "user",
        parts: [{ text: m.role === "coach" ? JSON.stringify(m.structured) : m.content }]
      }));
      contents.push({ role: "user", parts: [{ text: input }] });

      const response = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents,
        config: {
          systemInstruction: systemInstruction,
          responseMimeType: "application/json",
          responseSchema: RESPONSE_SCHEMA,
          temperature: 0.1,
        }
      });

      const jsonStr = response.text?.trim() || "{}";
      const parsed = JSON.parse(jsonStr);

      setMessages(prev => [...prev, {
        role: "coach",
        content: parsed.answer_markdown || "No response.",
        structured: parsed
      }]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, {
        role: "coach",
        content: "I encountered an error processing your request. Please try again.",
        structured: {
           answer_markdown: "Error connecting to AI backend.",
           confidence: "None",
           reasoning_basis: "System Error",
           recommended_changes: [],
           unknowns: [],
           cited_sources: []
        }
      }]);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="flex flex-col h-full bg-[#0a0a0c]">
      <header className="p-6 border-b border-white/10 shrink-0">
         <h2 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
           <Cpu className="w-6 h-6 text-red-500" />
           Poké-DSI Coach
         </h2>
         <p className="text-sm text-white/50 mt-1">High-trust competitive strategy assistant grounded in current meta.</p>
      </header>

      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center max-w-lg mx-auto">
             <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-4 border border-white/10 shadow-xl">
               <Cpu className="w-8 h-8 text-red-500" />
             </div>
             <h3 className="text-xl font-bold text-white mb-2">Initialize Coach Flow</h3>
             <p className="text-white/40 mb-8">Ask about specific matchups, team substitutions, or to evaluate a specific core against the current meta.</p>
             <div className="flex flex-wrap gap-2 justify-center">
               {stats?.topPokemon && stats.topPokemon.length > 0 ? (
                 <>
                   <button onClick={() => setInput(`How is ${stats.topPokemon[0].species} performing in the current meta?`)} className="px-3 py-1.5 bg-white/5 border border-white/10 text-sm text-white/80 rounded hover:bg-white/10 transition-colors shadow-sm">
                     How is {stats.topPokemon[0].species} performing?
                   </button>
                   {stats.topPokemon.length > 1 && (
                     <button onClick={() => setInput(`What should I run to beat the ${stats.topPokemon[0].species} + ${stats.topPokemon[1].species} core?`)} className="px-3 py-1.5 bg-white/5 border border-white/10 text-sm text-white/80 rounded hover:bg-white/10 transition-colors shadow-sm">
                       Counters to {stats.topPokemon[0].species} & {stats.topPokemon[1].species}?
                     </button>
                   )}
                 </>
               ) : (
                 <>
                   <button onClick={() => setInput("How is Urshifu-Rapid-Strike performing in the current meta?")} className="px-3 py-1.5 bg-white/5 border border-white/10 text-sm text-white/80 rounded hover:bg-white/10 transition-colors shadow-sm">
                     How is Urshifu-R performing?
                   </button>
                   <button onClick={() => setInput("What should I run to beat the Tornadus + Urshifu-R core?")} className="px-3 py-1.5 bg-white/5 border border-white/10 text-sm text-white/80 rounded hover:bg-white/10 transition-colors shadow-sm">
                     Counters to Tornadus + Urshifu-R?
                   </button>
                 </>
               )}
             </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`flex max-w-4xl mx-auto w-full ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
             {msg.role === "user" ? (
               <div className="bg-white/10 border border-white/10 text-white px-5 py-3 rounded-2xl rounded-tr-sm max-w-[80%]">
                 {msg.content}
               </div>
             ) : (
               <div className="w-full">
                 <div className="bg-white/5 border border-white/10 text-white/80 px-6 py-5 rounded-xl rounded-tl-sm shadow-xl">
                   {/* Prose format */}
                   <div className="prose prose-invert prose-red max-w-none text-sm leading-relaxed mb-6">
                     <Markdown>{msg.structured?.answer_markdown || ""}</Markdown>
                   </div>

                   {/* Structured Data Grid */}
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 pt-6 border-t border-white/10">
                      <div>
                        {msg.structured?.recommended_changes?.length > 0 && (
                          <div className="mb-4">
                            <h4 className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-4 flex items-center gap-1.5">
                              <ChevronRight className="w-3 h-3 text-red-500" /> Recommended Adjustments
                            </h4>
                            <ul className="space-y-1.5">
                              {msg.structured.recommended_changes.map((c: string, idx: number) => (
                                <li key={idx} className="text-xs text-white/80 pl-4 relative before:absolute before:left-1 before:top-2 before:w-1 before:h-1 before:bg-red-500 before:rounded-full">{c}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {msg.structured?.unknowns?.length > 0 && (
                           <div>
                            <h4 className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-4 flex items-center gap-1.5">
                              <Bug className="w-3 h-3 text-red-500/50" /> Unknowns / Gaps
                            </h4>
                            <ul className="space-y-1.5">
                              {msg.structured.unknowns.map((u: string, idx: number) => (
                                <li key={idx} className="text-xs text-white/50 pl-4 relative before:absolute before:left-1 before:top-2 before:w-1 before:h-1 before:bg-red-500/50 before:rounded-full">{u}</li>
                              ))}
                            </ul>
                           </div>
                        )}
                      </div>

                      <div className="bg-black/40 border border-white/5 rounded p-4 font-mono text-[10px] text-white/50 space-y-2 h-fit">
                         <div className="flex justify-between border-b border-white/10 pb-2">
                           <span className="uppercase tracking-widest font-bold text-white/40">CONFIDENCE</span>
                           <span className={msg.structured?.confidence === "High" ? "text-green-400" : msg.structured?.confidence === "Medium" ? "text-yellow-400" : "text-red-400"}>{msg.structured?.confidence?.toUpperCase()}</span>
                         </div>
                         <div className="flex justify-between border-b border-white/10 pb-2">
                           <span className="uppercase tracking-widest font-bold text-white/40">REASONING BASIS</span>
                           <span className="text-white/80 text-right max-w-[60%]">{msg.structured?.reasoning_basis?.toUpperCase()}</span>
                         </div>
                         <div className="pt-1">
                           <span className="block mb-2 uppercase tracking-widest font-bold text-white/40">CITED SOURCES</span>
                           <div className="flex flex-wrap gap-1">
                             {msg.structured?.cited_sources?.length > 0 ? msg.structured.cited_sources.map((s: string, idx: number) => (
                               <span key={idx} className="bg-white/5 px-2 py-1 rounded border border-white/10 text-white/80">{s}</span>
                             )) : <span className="opacity-50">NONE</span>}
                           </div>
                         </div>
                      </div>
                   </div>
                 </div>
               </div>
             )}
          </div>
        ))}
        {isLoading && (
          <div className="flex max-w-4xl mx-auto w-full justify-start mt-4">
             <div className="bg-white/5 border border-white/10 text-white/50 px-5 py-3 rounded-xl rounded-tl-sm flex items-center gap-3 w-fit text-sm">
                <Loader2 className="w-4 h-4 animate-spin text-red-500" />
                Processing request via Gemini 3.1 Pro...
             </div>
          </div>
        )}
      </div>

      <div className="p-4 md:p-6 shrink-0 bg-[#0a0a0c] pb-24 md:pb-6">
        <div className="max-w-4xl mx-auto relative">
          <form onSubmit={handleSend} className="relative">
            <input 
              disabled={isLoading}
              className="w-full bg-[#111114] border border-white/10 rounded-lg pl-4 pr-12 py-3.5 outline-none focus:border-red-500/50 focus:ring-1 focus:ring-red-500/50 transition-all font-sans text-sm text-white placeholder-white/20 disabled:opacity-50"
              placeholder="Ask about team setups, meta trends, or submit a paste for review..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button 
              type="submit" 
              disabled={!input.trim() || isLoading}
              className="absolute right-2 top-2 p-1.5 bg-red-600 hover:bg-red-500 text-white rounded-md transition-colors disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
