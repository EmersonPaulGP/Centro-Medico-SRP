import { create } from 'zustand';

const UI_STORAGE_KEY = 'cm_srp_ui';

function readSidebarCollapsed(): boolean {
  try {
    const raw = window.localStorage.getItem(UI_STORAGE_KEY);
    if (!raw) {
      return false;
    }

    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      'sidebarCollapsed' in parsed &&
      typeof (parsed as { sidebarCollapsed: unknown }).sidebarCollapsed ===
        'boolean'
    ) {
      return (parsed as { sidebarCollapsed: boolean }).sidebarCollapsed;
    }

    return false;
  } catch {
    return false;
  }
}

function writeSidebarCollapsed(sidebarCollapsed: boolean): void {
  try {
    window.localStorage.setItem(
      UI_STORAGE_KEY,
      JSON.stringify({ sidebarCollapsed }),
    );
  } catch {
    // Si localStorage no está disponible, se mantiene el estado en memoria.
  }
}

interface UiState {
  sidebarCollapsed: boolean;
  mobileNavOpen: boolean;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setMobileNavOpen: (open: boolean) => void;
}

export const useUiStore = create<UiState>((set) => ({
  sidebarCollapsed: readSidebarCollapsed(),
  mobileNavOpen: false,

  toggleSidebar: () => {
    set((state) => {
      const next = !state.sidebarCollapsed;
      writeSidebarCollapsed(next);
      return { sidebarCollapsed: next };
    });
  },

  setSidebarCollapsed: (collapsed) => {
    writeSidebarCollapsed(collapsed);
    set({ sidebarCollapsed: collapsed });
  },

  setMobileNavOpen: (open) => {
    set({ mobileNavOpen: open });
  },
}));
