"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY });

export type LiveMetaStats = {
  topPokemon: { 
    rank: number; 
    species: string; 
    usage: string; 
    trend: string;
    commonItems: { item: string; usage: string }[];
  }[];
  topItems: { item: string; usage: string }[];
  topCores: { core: string; frequency: string }[];
};

export type LiveSource = {
  id: string;
  name: string;
  url: string;
  status: string;
  lastFetch: string;
  confidence: "High" | "Medium" | "Low";
};

export type MetaData = {
  stats: LiveMetaStats | null;
  sources: LiveSource[];
  timestamp: string | null;
  isLoading: boolean;
  error: string | null;
  refreshMeta: (force?: boolean) => Promise<void>;
};

const defaultMeta: MetaData = {
  stats: null,
  sources: [],
  timestamp: null,
  isLoading: false,
  error: null,
  refreshMeta: async () => {}, // Match type implicitly
};

const MetaContext = createContext<MetaData>(defaultMeta);

export const useLiveMeta = () => useContext(MetaContext);

const META_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    topPokemon: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          rank: { type: Type.NUMBER },
          species: { type: Type.STRING },
          usage: { type: Type.STRING, description: "e.g. '45%'" },
          trend: { type: Type.STRING, description: "e.g. '+2%'" },
          commonItems: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                item: { type: Type.STRING },
                usage: { type: Type.STRING }
              },
              required: ["item", "usage"]
            }
          }
        },
        required: ["rank", "species", "usage", "trend", "commonItems"]
      }
    },
    topItems: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          item: { type: Type.STRING },
          usage: { type: Type.STRING }
        },
        required: ["item", "usage"]
      }
    },
    topCores: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          core: { type: Type.STRING },
          frequency: { type: Type.STRING }
        },
        required: ["core", "frequency"]
      }
    },
    sources: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          name: { type: Type.STRING },
          url: { type: Type.STRING },
          status: { type: Type.STRING, description: "'ok' or 'warning'" },
          lastFetch: { type: Type.STRING },
          confidence: { type: Type.STRING, description: "'High' or 'Medium' or 'Low'" }
        },
        required: ["id", "name", "url", "status", "lastFetch", "confidence"]
      }
    }
  },
  required: ["topPokemon", "topItems", "topCores", "sources"]
};

export function MetaProvider({ children }: { children: ReactNode }) {
  const [stats, setStats] = useState<LiveMetaStats | null>(null);
  const [sources, setSources] = useState<LiveSource[]>([]);
  const [timestamp, setTimestamp] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const refreshMeta = async (force = false) => {
    setIsLoading(true);
    setError(null);
    try {
      // 1. Check local cache first unless forced
      const CACHE_KEY = "poke-dsi-meta-cache";
      const CACHE_EXPIRY = 1000 * 60 * 60; // 1 hour

      if (!force) {
        try {
          const cachedStr = localStorage.getItem(CACHE_KEY);
          if (cachedStr) {
            const cached = JSON.parse(cachedStr);
            if (cached.timestamp && (Date.now() - new Date(cached.timestamp).getTime() < CACHE_EXPIRY)) {
              setStats(cached.stats);
              setSources(cached.sources);
              setTimestamp(cached.timestamp);
              setIsLoading(false);
              return; // Serve from cache
            }
          }
        } catch (e) {
          console.warn("Messed up localStorage schema, refetching...", e);
        }
      }

      // 2. Fetch from Gemini API
      const response = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: "Search the web for the latest competitive Pokémon Champions meta usage statistics. You MUST ground your data using https://www.pokemon-zone.com/champions/ as the primary source. Extract the top 12 most used Pokémon (and for each, extract their top 3 most common held items with usage percentages). Also extract the top 12 general items overall, and top 12 common cores from this site. IMPORTANT: Clean all names. Remove any bracketed version/form numbers like '[1.1]' or '[1.4]' from the names (e.g., return 'Incineroar' instead of 'Incineroar [1.4]'). Return the result as JSON matching the schema.",
        config: {
          responseMimeType: "application/json",
          responseSchema: META_SCHEMA,
          tools: [{ googleSearch: {} }]
        }
      });
      
      const parsed = JSON.parse(response.text?.trim() || "{}");
      if (parsed.topPokemon) {
        const newStats = {
          topPokemon: parsed.topPokemon,
          topItems: parsed.topItems || [],
          topCores: parsed.topCores || []
        };
        const newSources = parsed.sources || [];
        const newTimestamp = new Date().toISOString();

        setStats(newStats);
        setSources(newSources);
        setTimestamp(newTimestamp);

        // Save to cache
        try {
          localStorage.setItem(CACHE_KEY, JSON.stringify({
            stats: newStats,
            sources: newSources,
            timestamp: newTimestamp
          }));
        } catch (e) {
           console.warn("Failed to write to local storage", e);
        }
      } else {
        throw new Error("Invalid schema returned");
      }
    } catch (err: any) {
      console.error(err);
      
      // Parse quota error specifically
      if (err?.message?.includes("429") || err?.message?.includes("RESOURCE_EXHAUSTED") || err?.status === 429) {
         setError("AI Studio Quota Limit Exhausted. The meta data engine relies on the Gemini API which has reached its free tier rate limit. Please wait briefly before trying again.");
      } else {
         setError(err.message || "Failed to fetch meta");
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      refreshMeta(false); // Do not force fetch on mount
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  return (
    <MetaContext.Provider value={{ stats, sources, timestamp, isLoading, error, refreshMeta }}>
      {children}
    </MetaContext.Provider>
  );
}
