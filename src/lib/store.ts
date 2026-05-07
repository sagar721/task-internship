import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { AuditResult, AuditInputTool, UseCase } from '../types';

interface AppState {
  // Form State
  tools: AuditInputTool[];
  teamSize: number;
  primaryUseCase: UseCase;
  
  // Actions
  addTool: (tool: AuditInputTool) => void;
  removeTool: (id: string) => void;
  updateTool: (id: string, updates: Partial<AuditInputTool>) => void;
  setTeamSize: (size: number) => void;
  setPrimaryUseCase: (useCase: UseCase) => void;
  resetForm: () => void;

  // Result State
  currentResult: AuditResult | null;
  setCurrentResult: (result: AuditResult | null) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      tools: [],
      teamSize: 1,
      primaryUseCase: 'mixed',
      
      addTool: (tool) => set((state) => ({ tools: [...state.tools, tool] })),
      removeTool: (id) => set((state) => ({ tools: state.tools.filter((t) => t.id !== id) })),
      updateTool: (id, updates) => set((state) => ({
        tools: state.tools.map((t) => (t.id === id ? { ...t, ...updates } : t))
      })),
      setTeamSize: (size) => set({ teamSize: size }),
      setPrimaryUseCase: (useCase) => set({ primaryUseCase: useCase }),
      resetForm: () => set({ tools: [], teamSize: 1, primaryUseCase: 'mixed', currentResult: null }),
      
      currentResult: null,
      setCurrentResult: (result) => set({ currentResult: result }),
    }),
    {
      name: 'spendlens-storage', // key in localStorage
      storage: createJSONStorage(() => {
        // Safe check for window to support SSR
        if (typeof window !== 'undefined') {
          return window.localStorage;
        }
        return {
          getItem: () => null,
          setItem: () => {},
          removeItem: () => {},
        };
      }),
    }
  )
);
