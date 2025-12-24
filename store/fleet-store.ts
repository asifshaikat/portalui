import { create } from 'zustand';
import type { FleetRow } from '@/types';
import { isCritical, sortFleetRows } from '@/types';
import { mockFleetRows } from '@/data/mock';

interface FleetState {
  rows: FleetRow[];
  isLoading: boolean;
  error: string | null;
  activeTab: 'critical' | 'all';

  // Actions
  loadFleet: () => Promise<void>;
  setActiveTab: (tab: 'critical' | 'all') => void;
  updateRow: (interactionId: string, updates: Partial<FleetRow>) => void;
  removeRow: (interactionId: string) => void;

  // Computed
  getCriticalRows: () => FleetRow[];
  getAllRows: () => FleetRow[];
  getCriticalCount: () => number;
  getTotalCount: () => number;
}

export const useFleetStore = create<FleetState>((set, get) => ({
  rows: [],
  isLoading: false,
  error: null,
  activeTab: 'critical',

  loadFleet: async () => {
    set({ isLoading: true, error: null });

    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 200));

    try {
      set({
        rows: mockFleetRows,
        isLoading: false,
      });
    } catch (error) {
      set({
        error: 'Failed to load fleet data',
        isLoading: false,
      });
    }
  },

  setActiveTab: (tab) => {
    set({ activeTab: tab });
  },

  updateRow: (interactionId, updates) => {
    set((state) => ({
      rows: state.rows.map((row) =>
        row.interaction_id === interactionId ? { ...row, ...updates } : row
      ),
    }));
  },

  removeRow: (interactionId) => {
    set((state) => ({
      rows: state.rows.filter((row) => row.interaction_id !== interactionId),
    }));
  },

  getCriticalRows: () => {
    const { rows } = get();
    const critical = rows.filter(isCritical);
    return sortFleetRows(critical);
  },

  getAllRows: () => {
    const { rows } = get();
    return sortFleetRows(rows);
  },

  getCriticalCount: () => {
    return get().rows.filter(isCritical).length;
  },

  getTotalCount: () => {
    return get().rows.length;
  },
}));
