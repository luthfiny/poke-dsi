"use client";

import { useState } from "react";
import { GoogleGenAI, Type } from "@google/genai";
import { FileCode2, Loader2, Play, Save, Check } from "lucide-react";
import { useVault } from "@/hooks/use-vault";

const ai = new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY });

const TEAM_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    team_name: { type: Type.STRING, description: "Generate a competitive team name based on its archetype." },
    team_members: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          species: { type: Type.STRING },
          item: { type: Type.STRING },
          ability: { type: Type.STRING },
          moves: { type: Type.ARRAY, items: { type: Type.STRING } },
          tera_type: { type: Type.STRING }
        }
      }
    },
    parsing_confidence: { type: Type.STRING, description: "High, Medium, or Low" },
    missing_fields: { type: Type.ARRAY, items: { type: Type.STRING } },
    source_text_warnings: { type: Type.ARRAY, items: { type: Type.STRING } }
  },
  required: ["team_name", "team_members", "parsing_confidence", "missing_fields", "source_text_warnings"]
};

export function TeamLabTab() {
  const [paste, setPaste] = useState("");
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractedData, setExtractedData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const { saveTeam, isMounted } = useVault();

  async function handleExtract() {
    if (!paste.trim() || isExtracting) return;
    setIsExtracting(true);
    setError(null);
    setSaved(false);

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: `Extract the Pokémon team details from the following raw text/paste. Match the structure of the schema exactly. If there's missing data, note it in missing_fields.\n\nRAW TEXT:\n${paste}`,
        config: {
          responseMimeType: "application/json",
          responseSchema: TEAM_SCHEMA,
          temperature: 0.1,
        }
      });
      
      const jsonStr = response.text?.trim() || "{}";
      const parsed = JSON.parse(jsonStr);
      setExtractedData(parsed);
    } catch (err) {
      console.error(err);
      setError("Failed to parse the team. The format might be unrecognizable or there was a system error.");
    } finally {
      setIsExtracting(false);
    }
  }

  function handleSave() {
    if (extractedData && isMounted) {
      saveTeam(extractedData.team_name || "Untitled Team", extractedData);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
  }

  const exampleTeam = `Flutter Mane @ Booster Energy  
Ability: Protosynthesis  
Tera Type: Fairy  
EVs: 252 HP / 252 Spe  
Timid Nature  
- Moonblast  
- Shadow Ball  
- Icy Wind  
- Protect  

Incineroar @ Mago Berry
Ability: Intimidate
Tera Type: Grass
EVs: 252 HP / 156 Def / 100 SpD
Careful Nature
- Flare Blitz
- Knock Off
- Parting Shot
- Fake Out`;

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto h-full flex flex-col overflow-y-auto">
      <header className="mb-6 mb-10 shrink-0">
        <h2 className="text-4xl font-bold tracking-tight text-white mb-2">Team Lab</h2>
        <p className="text-gray-400">Extract structured team data from messy replay or paste text into a validated object.</p>
      </header>

      <div className="flex-1 grid grid-cols-1 xl:grid-cols-2 gap-8 min-h-0 pb-20 md:pb-0">
        
        {/* Left Column - Input */}
        <div className="flex flex-col h-full space-y-4">
          <div className="flex justify-between items-end">
             <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-500">Raw Team Paste</h3>
             <button 
               onClick={() => setPaste(exampleTeam)}
               className="text-xs text-orange-500 hover:underline"
             >
               Load Example
             </button>
          </div>
          <textarea
            className="flex-1 bg-[#141414] border border-gray-800 rounded-xl p-4 text-sm text-gray-300 font-mono resize-none focus:outline-none focus:border-orange-500/50 transition-colors"
            placeholder="Paste raw showdown text, replay logs, or notes here..."
            value={paste}
            onChange={(e) => setPaste(e.target.value)}
          />
          <button
            disabled={!paste.trim() || isExtracting}
            onClick={handleExtract}
            className="w-full bg-orange-500 hover:bg-orange-400 text-white font-medium py-3 rounded-lg flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
          >
            {isExtracting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Play className="w-5 h-5" />}
            {isExtracting ? "Extracting..." : "Run Extraction"}
          </button>
        </div>

        {/* Right Column - Results */}
        <div className="flex flex-col h-full space-y-4">
           <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-500">Structured Extraction</h3>
           
           <div className="flex-1 bg-[#0A0A0A] border border-gray-800 rounded-xl overflow-hidden flex flex-col relative before:absolute before:inset-0 before:bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] before:opacity-10 before:pointer-events-none">
              {error && (
                 <div className="p-4 m-4 bg-red-500/10 border border-red-500/20 rounded text-red-500 text-sm">
                   {error}
                 </div>
              )}
              
              {!extractedData && !error && !isExtracting && (
                <div className="flex flex-col items-center justify-center h-full text-center p-8">
                   <FileCode2 className="w-12 h-12 text-gray-800 mb-4" />
                   <div className="text-gray-500 font-mono text-sm max-w-xs">
                     Awaiting team text for Gemini structural parsing.
                   </div>
                </div>
              )}

              {isExtracting && (
                <div className="flex flex-col items-center justify-center h-full space-y-4">
                   <Loader2 className="w-8 h-8 text-orange-500 animate-spin" />
                   <div className="text-gray-400 font-mono text-sm animate-pulse">Running extraction models...</div>
                </div>
              )}

              {extractedData && !isExtracting && (
                <div className="p-6 overflow-y-auto">
                   <div className="flex justify-between items-center mb-6">
                     <span className={`px-2 py-1 text-xs font-mono rounded ${
                       extractedData.parsing_confidence === "High" ? "bg-green-500/10 text-green-400 border border-green-500/20" :
                       extractedData.parsing_confidence === "Medium" ? "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20" :
                       "bg-red-500/10 text-red-400 border border-red-500/20"
                     }`}>
                       Confidence: {extractedData.parsing_confidence}
                     </span>
                     
                     <button
                       onClick={handleSave}
                       className={`flex items-center gap-2 px-3 py-1.5 rounded text-xs font-bold transition-all ${
                         saved 
                           ? "bg-green-500/20 text-green-400 border border-green-500/30"
                           : "bg-[#2a2a2a] hover:bg-[#3a3a3a] text-white border border-gray-700"
                       }`}
                     >
                       {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
                       {saved ? "Saved to Vault" : "Save to Vault"}
                     </button>
                   </div>

                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     {extractedData.team_members.map((member: any, i: number) => (
                       <div key={i} className="bg-[#111111] border border-gray-800 rounded-lg p-4">
                         <h4 className="font-bold text-orange-400 text-lg mb-1">{member.species || "Unknown Species"}</h4>
                         <div className="text-xs text-gray-400 space-y-1 mb-3">
                           <div><span className="text-gray-600">Item:</span> {member.item || "None"}</div>
                           <div><span className="text-gray-600">Ability:</span> {member.ability || "Unknown"}</div>
                           <div><span className="text-gray-600">Tera:</span> {member.tera_type || "Unknown"}</div>
                         </div>
                         <div className="bg-[#0A0A0A] border border-gray-800 rounded p-2 text-xs font-mono text-gray-300">
                           {member.moves?.map((m: string, idx: number) => (
                             <div key={idx} className="truncate">- {m}</div>
                           ))}
                         </div>
                       </div>
                     ))}
                   </div>

                   {(extractedData.missing_fields?.length > 0 || extractedData.source_text_warnings?.length > 0) && (
                     <div className="mt-6 pt-6 border-t border-gray-800 space-y-4">
                        {extractedData.missing_fields?.length > 0 && (
                          <div>
                            <h5 className="text-xs font-bold text-gray-500 uppercase">Missing Fields</h5>
                            <ul className="mt-2 text-xs text-yellow-500/80 list-disc pl-4 space-y-1">
                              {extractedData.missing_fields.map((f: string, i: number) => <li key={i}>{f}</li>)}
                            </ul>
                          </div>
                        )}
                        {extractedData.source_text_warnings?.length > 0 && (
                          <div>
                            <h5 className="text-xs font-bold text-gray-500 uppercase">Parser Warnings</h5>
                            <ul className="mt-2 text-xs text-red-400/80 list-disc pl-4 space-y-1">
                              {extractedData.source_text_warnings.map((w: string, i: number) => <li key={i}>{w}</li>)}
                            </ul>
                          </div>
                        )}
                     </div>
                   )}
                </div>
              )}
           </div>
        </div>

      </div>
    </div>
  );
}
