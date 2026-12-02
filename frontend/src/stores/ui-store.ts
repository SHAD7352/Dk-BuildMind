"use client";

import { create } from "zustand";

interface UiState {
  sidebarCollapsed: boolean;
  mobileNavOpen: boolean;
  aiDrawerOpen: boolean;
  commandPaletteOpen: boolean;
  activeProjectId: string;
  toggleSidebar: () => void;
  setMobileNavOpen: (open: boolean) => void;
  setAiDrawerOpen: (open: boolean) => void;
  setCommandPaletteOpen: (open: boolean) => void;
  setActiveProjectId: (projectId: string) => void;
}

export const useUiStore = create<UiState>((set) => ({
  sidebarCollapsed: false,
  mobileNavOpen: false,
  aiDrawerOpen: false,
  commandPaletteOpen: false,
  activeProjectId: "proj-dxb-01",
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  setMobileNavOpen: (mobileNavOpen) => set({ mobileNavOpen }),
  setAiDrawerOpen: (aiDrawerOpen) => set({ aiDrawerOpen }),
  setCommandPaletteOpen: (commandPaletteOpen) => set({ commandPaletteOpen }),
  setActiveProjectId: (activeProjectId) => set({ activeProjectId }),
}));
