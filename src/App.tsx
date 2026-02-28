import { useEffect, useRef } from "react";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { open } from "@tauri-apps/plugin-dialog";
import { LazyStore } from "@tauri-apps/plugin-store";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { Toaster, toast } from "sonner";
import { getExcalidrawAPI } from "./excalidrawApi";

import { useAppStore } from "./store/useAppStore";
import { Sidebar } from "./components/Sidebar";
import { ExcalidrawEditor } from "./components/ExcalidrawEditor";
import { StatusBar } from "./components/StatusBar";

import "./App.css";

const store = new LazyStore("excaliapp.json");

function App() {
  const initialized = useRef(false);

  // --- Core actions (use getState() to avoid stale closures) ---

  async function openDirectory() {
    const path = await open({ directory: true, multiple: false });
    if (!path) return;

    const dir = path as string;
    const files = await invoke<string[]>("list_excalidraw_files", { dir });

    const state = useAppStore.getState();
    state.setDir(dir);
    state.setFiles(files);
    state.selectFile(null);
    state.setExcalidrawData(null);

    await store.set("lastDir", dir);
    await store.save();
  }

  async function saveCurrentFile(silent = false) {
    const { selectedFile, markSaved } = useAppStore.getState();
    if (!selectedFile) return;

    const api = getExcalidrawAPI();
    if (!api) return;

    const elements = api.getSceneElements();
    const appState = api.getAppState();
    const files = api.getFiles();

    const content = JSON.stringify(
      {
        type: "excalidraw",
        version: 2,
        source: "excaliapp",
        elements,
        appState: { viewBackgroundColor: appState.viewBackgroundColor ?? "#ffffff" },
        files,
      },
      null,
      2
    );

    await invoke("write_file", { path: selectedFile, content });
    markSaved();
    if (!silent) toast.success("Saved");
  }

  async function handleNewFile(baseName: string) {
    const { currentDir, setFiles, selectFile, setExcalidrawData } =
      useAppStore.getState();
    if (!currentDir) return;

    const fileName = baseName.endsWith(".excalidraw")
      ? baseName
      : `${baseName}.excalidraw`;
    const fullPath = `${currentDir}/${fileName}`;

    const emptyContent = JSON.stringify(
      {
        type: "excalidraw",
        version: 2,
        source: "excaliapp",
        elements: [],
        appState: { viewBackgroundColor: "#ffffff" },
        files: {},
      },
      null,
      2
    );

    try {
      await invoke("write_file", { path: fullPath, content: emptyContent });
      // Refresh file list
      const files = await invoke<string[]>("list_excalidraw_files", {
        dir: currentDir,
      });
      setFiles(files);
      // Open the new file
      setExcalidrawData({ type: "excalidraw", version: 2, elements: [], appState: { viewBackgroundColor: "#ffffff" }, files: {} });
      selectFile(fullPath);
    } catch (e) {
      console.error("Failed to create file:", e);
      toast.error("Failed to create file");
    }
  }

  async function handleSelectFile(fileName: string) {
    const { currentDir, isDirty, selectedFile, selectFile, setExcalidrawData } =
      useAppStore.getState();

    if (!currentDir) return;

    const fullPath = `${currentDir}/${fileName}`;

    // Auto-save previous file silently before switching
    if (isDirty && selectedFile) {
      await saveCurrentFile(true);
    }

    try {
      const raw = await invoke<string>("read_file", { path: fullPath });
      const parsed = raw.trim() ? JSON.parse(raw) as Record<string, unknown> : {};
      setExcalidrawData(parsed);
      selectFile(fullPath);
    } catch (e) {
      console.error("Failed to load file:", e);
      toast.error("Failed to load file");
    }
  }

  // --- Initialization: restore last directory ---
  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    (async () => {
      try {
        const lastDir = await store.get<string>("lastDir");
        if (lastDir) {
          const files = await invoke<string[]>("list_excalidraw_files", {
            dir: lastDir,
          });
          const state = useAppStore.getState();
          state.setDir(lastDir);
          state.setFiles(files);
        }
      } catch {
        // Directory may no longer exist; silently ignore
      }
    })();
  }, []);

  // --- Keyboard shortcut: Cmd/Ctrl+S ---
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "s") {
        e.preventDefault();
        saveCurrentFile();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // --- Tauri menu events ---
  useEffect(() => {
    const unlisten = listen<string>("menu-event", (event) => {
      switch (event.payload) {
        case "open-directory":
          openDirectory();
          break;
        case "save":
          saveCurrentFile();
          break;
        case "quit":
          saveCurrentFile().finally(() => {
            getCurrentWindow().close();
          });
          break;
        case "about":
          alert("ExcaliApp v0.1.0\nA desktop editor for Excalidraw files.");
          break;
      }
    });

    return () => {
      unlisten.then((fn) => fn());
    };
  }, []);

  // --- Auto-save every 60 seconds ---
  useEffect(() => {
    const interval = setInterval(() => {
      const { isDirty, selectedFile } = useAppStore.getState();
      if (isDirty && selectedFile) {
        saveCurrentFile(true);
      }
    }, 60_000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", width: "100vw", overflow: "hidden" }}>
      <div style={{ display: "flex", flex: 1, minHeight: 0, overflow: "hidden" }}>
        <Sidebar
          onOpenDirectory={openDirectory}
          onSelectFile={handleSelectFile}
          onNewFile={handleNewFile}
        />
        <div style={{ flex: 1, minWidth: 0, position: "relative", overflow: "hidden" }}>
          <ExcalidrawEditor />
        </div>
      </div>
      <StatusBar />
      <Toaster position="bottom-right" />
    </div>
  );
}

export default App;
