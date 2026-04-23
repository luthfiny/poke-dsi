"use client";

import { useState, useEffect } from 'react';

export type SavedTeam = {
  id: string;
  name: string;
  data: any;
  createdAt: string;
};

export function useVault() {
  const [teams, setTeams] = useState<SavedTeam[]>([]);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsMounted(true);
      const stored = localStorage.getItem('poke-dsi-vault');
      if (stored) {
        try { 
          setTeams(JSON.parse(stored)); 
        } catch(e) {
          console.error("Failed to parse vault data");
        }
      }
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const saveTeam = (name: string, data: any) => {
    const newTeam = { 
      id: crypto.randomUUID(), 
      name, 
      data, 
      createdAt: new Date().toISOString() 
    };
    const newTeams = [newTeam, ...teams];
    setTeams(newTeams);
    localStorage.setItem('poke-dsi-vault', JSON.stringify(newTeams));
  };

  const deleteTeam = (id: string) => {
    const newTeams = teams.filter(t => t.id !== id);
    setTeams(newTeams);
    localStorage.setItem('poke-dsi-vault', JSON.stringify(newTeams));
  };

  return { teams, saveTeam, deleteTeam, isMounted };
}
