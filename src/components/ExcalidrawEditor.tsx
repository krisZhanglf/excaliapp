import { useEffect, useRef, useState } from "react";
import { Excalidraw } from "@excalidraw/excalidraw";
import type { ExcalidrawImperativeAPI } from "@excalidraw/excalidraw/types";
import { useAppStore } from "../store/useAppStore";
import { setExcalidrawAPI } from "../excalidrawApi";

const FILL: React.CSSProperties = { position: "absolute", inset: 0 };

export function ExcalidrawEditor() {
  const selectedFile = useAppStore((s) => s.selectedFile);
  const markDirty = useAppStore((s) => s.markDirty);

  const [key, setKey] = useState(0);
  const isLoadingRef = useRef(false);

  useEffect(() => {
    isLoadingRef.current = true;
    setKey((k) => k + 1);
    const timer = setTimeout(() => {
      isLoadingRef.current = false;
    }, 300);
    return () => clearTimeout(timer);
  }, [selectedFile]);

  if (!selectedFile) {
    return <div style={{ ...FILL, background: "#fff" }} />;
  }

  // Read initial data at mount time — no store subscription (avoids re-render loop)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const raw = useAppStore.getState().excalidrawData as any;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const initialData: any = {
    elements: raw?.elements ?? [],
    appState: {
      viewBackgroundColor: raw?.appState?.viewBackgroundColor ?? "#ffffff",
      viewModeEnabled: false,
      zenModeEnabled: false,
      gridModeEnabled: false,
      zoom: { value: 1 },
      activeTool: { type: "hand", customType: null },
    },
    files: raw?.files ?? {},
  };

  return (
    <div style={FILL}>
      <Excalidraw
        key={key}
        excalidrawAPI={(api: ExcalidrawImperativeAPI) => {
          setExcalidrawAPI(api);
          // Scroll to center content at 100% zoom
          setTimeout(() => {
            const elements = api.getSceneElements();
            if (elements.length > 0) {
              api.scrollToContent(elements, {
                fitToViewport: false,
              });
            }
          }, 150);
        }}
        initialData={initialData}
        onChange={() => {
          if (!isLoadingRef.current) markDirty();
        }}
        UIOptions={{
          // dockedSidebarBreakpoint: 0 — sidebar is always docked (pushes canvas)
          // instead of floating over and covering content
          dockedSidebarBreakpoint: 0,
          canvasActions: {
            loadScene: false,
            export: false,
            saveToActiveFile: false,
          },
        }}
      />
    </div>
  );
}
