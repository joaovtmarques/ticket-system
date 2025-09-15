import { create } from 'zustand';

interface UIStore {
  isCreateTicketModalOpen: boolean;
  selectedTicketType: 'PROBLEM' | 'SUPPORT' | null;
  uploadProgress: Record<string, number>;

  // 👇 novo
  selectedTicketId: string | null;

  setCreateTicketModalOpen: (open: boolean) => void;
  setSelectedTicketType: (type: 'PROBLEM' | 'SUPPORT' | null) => void;
  setUploadProgress: (fileId: string, progress: number) => void;
  removeUploadProgress: (fileId: string) => void;

  // 👇 novo
  setSelectedTicketId: (id: string | null) => void;
}

export const useUIStore = create<UIStore>((set) => ({
  isCreateTicketModalOpen: false,
  selectedTicketType: null,
  uploadProgress: {},
  selectedTicketId: null, // 👈 default

  setCreateTicketModalOpen: (open) => set({ isCreateTicketModalOpen: open }),
  setSelectedTicketType: (type) => set({ selectedTicketType: type }),
  setUploadProgress: (fileId, progress) =>
    set((state) => ({
      uploadProgress: { ...state.uploadProgress, [fileId]: progress },
    })),
  removeUploadProgress: (fileId) =>
    set((state) => {
      const newProgress = { ...state.uploadProgress };
      delete newProgress[fileId];
      return { uploadProgress: newProgress };
    }),

  setSelectedTicketId: (id) => set({ selectedTicketId: id }), // 👈 setter
}));
