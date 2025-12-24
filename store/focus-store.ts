import { create } from 'zustand';
import type { FocusModel, Message } from '@/types';
import { getMockFocusModel } from '@/data/mock';

interface FocusState {
  focusedInteractionId: string | null;
  focusModel: FocusModel | null;
  isLoading: boolean;
  isPanelOpen: boolean;
  error: string | null;
  activeTab: 'recent' | 'full' | 'case';

  // Actions
  openFocus: (interactionId: string) => Promise<void>;
  closeFocus: () => void;
  setActiveTab: (tab: 'recent' | 'full' | 'case') => void;
  addMessage: (message: Message) => void;

  // Intervention actions (mock)
  listen: () => Promise<{ sip_endpoint: string } | null>;
  whisper: (directive: string, timing: 'immediate' | 'next_turn' | 'end_of_turn') => Promise<boolean>;
  takeover: () => Promise<boolean>;
}

export const useFocusStore = create<FocusState>((set, get) => ({
  focusedInteractionId: null,
  focusModel: null,
  isLoading: false,
  isPanelOpen: false,
  error: null,
  activeTab: 'recent',

  openFocus: async (interactionId: string) => {
    set({ isLoading: true, error: null, isPanelOpen: true, focusedInteractionId: interactionId, activeTab: 'recent' });

    await new Promise((resolve) => setTimeout(resolve, 150));

    try {
      const focusModel = getMockFocusModel(interactionId);

      if (focusModel) {
        set({ focusModel, isLoading: false });
      } else {
        set({ error: 'Interaction not found', isLoading: false });
      }
    } catch (error) {
      set({ error: 'Failed to load interaction details', isLoading: false });
    }
  },

  closeFocus: () => {
    set({
      focusedInteractionId: null,
      focusModel: null,
      isPanelOpen: false,
      error: null,
      activeTab: 'recent',
    });
  },

  setActiveTab: (tab) => {
    set({ activeTab: tab });
  },

  addMessage: (message: Message) => {
    set((state) => {
      if (!state.focusModel) return state;
      return {
        focusModel: {
          ...state.focusModel,
          messages_last_90s: [...state.focusModel.messages_last_90s, message],
          messages_full: [...state.focusModel.messages_full, message],
        },
      };
    });
  },

  listen: async () => {
    const { focusedInteractionId } = get();
    if (!focusedInteractionId) return null;

    await new Promise((resolve) => setTimeout(resolve, 200));
    return { sip_endpoint: `sip:snoop-${focusedInteractionId}@opensips:5060` };
  },

  whisper: async (directive: string, timing) => {
    const { focusedInteractionId, addMessage } = get();
    if (!focusedInteractionId) return false;

    await new Promise((resolve) => setTimeout(resolve, 150));

    const whisperMessage: Message = {
      id: `whisper-${Date.now()}`,
      interaction_id: focusedInteractionId,
      role: 'system',
      content: `[Supervisor Whisper - ${timing}] ${directive}`,
      created_at: new Date().toISOString(),
    };

    addMessage(whisperMessage);
    return true;
  },

  takeover: async () => {
    const { focusedInteractionId, focusModel, addMessage } = get();
    if (!focusedInteractionId || !focusModel) return false;

    await new Promise((resolve) => setTimeout(resolve, 200));

    set((state) => {
      if (!state.focusModel) return state;
      return {
        focusModel: {
          ...state.focusModel,
          row: { ...state.focusModel.row, state: 'human_owned' },
        },
      };
    });

    const takeoverMessage: Message = {
      id: `takeover-${Date.now()}`,
      interaction_id: focusedInteractionId,
      role: 'system',
      content: '[Supervisor has taken over the conversation]',
      created_at: new Date().toISOString(),
    };

    addMessage(takeoverMessage);
    return true;
  },
}));
