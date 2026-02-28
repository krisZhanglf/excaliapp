import { create } from "zustand";

interface AppState {
  currentDir: string | null;
  files: string[];
  selectedFile: string | null;
  excalidrawData: Record<string, unknown> | null;
  isDirty: boolean;
  lastSaved: Date | null;

  setDir: (dir: string | null) => void;
  setFiles: (files: string[]) => void;
  selectFile: (filePath: string | null) => void;
  setExcalidrawData: (data: Record<string, unknown> | null) => void;
  markDirty: () => void;
  markSaved: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  currentDir: null,
  files: [],
  selectedFile: null,
  excalidrawData: null,
  isDirty: false,
  lastSaved: null,

  setDir: (dir) => set({ currentDir: dir }),
  setFiles: (files) => set({ files }),
  selectFile: (filePath) => set({ selectedFile: filePath }),
  setExcalidrawData: (data) => set({ excalidrawData: data }),
  markDirty: () => set({ isDirty: true }),
  markSaved: () => set({ isDirty: false, lastSaved: new Date() }),
}));
