import { create } from 'zustand';
import { CampaignType, SDUITheme, FullScreenOverlay, SDUIBlock } from '../types/sdui';
import { ValidationErrorLog } from '../schema/sdui.schema';

export interface ActionLogItem {
  timestamp: string;
  actionType: string;
  details: any;
}

export interface PerformanceStats {
  fps: number;
  mountedBlocks: number;
  payloadSizeKb: number;
  renderTimeMs: number;
}

export interface CampaignStore {
  activeCampaign: CampaignType;
  theme: SDUITheme;
  blocks: SDUIBlock[];
  overlay?: FullScreenOverlay;
  actionLogs: ActionLogItem[];
  validationErrors: ValidationErrorLog[];
  injectCorruptPayload: boolean;
  performanceStats: PerformanceStats;
  selectedCategoryId: string | null;
  
  // Actions
  setCampaign: (campaign: CampaignType) => void;
  updateTheme: (theme: SDUITheme) => void;
  setBlocks: (blocks: SDUIBlock[]) => void;
  setOverlay: (overlay?: FullScreenOverlay) => void;
  logAction: (actionType: string, details: any) => void;
  setValidationErrors: (errors: ValidationErrorLog[]) => void;
  toggleCorruptPayload: () => void;
  updatePerformanceStats: (stats: Partial<PerformanceStats>) => void;
  setSelectedCategoryId: (id: string | null) => void;
}

export const useCampaignStore = create<CampaignStore>((set) => ({
  activeCampaign: 'MYSTERY_GIFT_CARNIVAL',
  theme: {
    primary: '#EF4444',
    secondary: '#F59E0B',
    accent: '#10B981',
    background: '#FFF5F5',
    borderRadius: 16,
    darkMode: false,
  },
  blocks: [],
  overlay: undefined,
  actionLogs: [],
  validationErrors: [],
  injectCorruptPayload: false,
  performanceStats: {
    fps: 60,
    mountedBlocks: 0,
    payloadSizeKb: 0,
    renderTimeMs: 0,
  },
  selectedCategoryId: null,

  setCampaign: (campaign) => set({ activeCampaign: campaign }),
  updateTheme: (theme) => set({ theme }),
  setBlocks: (blocks) => set({ blocks }),
  setOverlay: (overlay) => set({ overlay }),
  logAction: (actionType, details) =>
    set((s) => ({
      actionLogs: [
        {
          timestamp: new Date().toLocaleTimeString(),
          actionType,
          details,
        },
        ...s.actionLogs.slice(0, 49), // Keep last 50 logs
      ],
    })),
  setValidationErrors: (errors) => set({ validationErrors: errors }),
  toggleCorruptPayload: () => set((s) => ({ injectCorruptPayload: !s.injectCorruptPayload })),
  updatePerformanceStats: (stats) =>
    set((s) => ({
      performanceStats: { ...s.performanceStats, ...stats },
    })),
  setSelectedCategoryId: (id) => set({ selectedCategoryId: id }),
}));
