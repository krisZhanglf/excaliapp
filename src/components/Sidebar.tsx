import { useRef, useState } from "react";
import { useAppStore } from "../store/useAppStore";
import { FileText, Menu, Plus } from "lucide-react";

interface SidebarProps {
  onOpenDirectory: () => void;
  onSelectFile: (fileName: string) => void;
  onNewFile: (baseName: string) => void;
}

export function Sidebar({ onOpenDirectory, onSelectFile, onNewFile }: SidebarProps) {
  const currentDir = useAppStore((s) => s.currentDir);
  const files = useAppStore((s) => s.files);
  const selectedFile = useAppStore((s) => s.selectedFile);

  const [isCreating, setIsCreating] = useState(false);
  const [newName, setNewName] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const dirName = currentDir ? currentDir.split("/").pop() || currentDir : null;
  const stripExt = (f: string) => f.replace(/\.excalidraw$/, "");

  function startCreating() {
    if (!currentDir) return;
    setNewName("");
    setIsCreating(true);
    setTimeout(() => inputRef.current?.focus(), 0);
  }

  function confirmCreate() {
    const trimmed = newName.trim();
    if (trimmed) {
      onNewFile(trimmed);
    }
    setIsCreating(false);
    setNewName("");
  }

  function cancelCreate() {
    setIsCreating(false);
    setNewName("");
  }

  return (
    <div
      className="no-select flex flex-col"
      style={{
        width: 200,
        flexShrink: 0,
        height: "100%",
        background: "#f3f3f3",
        borderRight: "1px solid #ddd",
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "6px 10px 6px 12px",
          borderBottom: "1px solid #ddd",
        }}
      >
        <span
          style={{
            fontSize: 12,
            fontWeight: 600,
            color: "#444",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
          title={currentDir ?? ""}
        >
          {dirName ?? "No folder"}
        </span>
        <button
          onClick={onOpenDirectory}
          title="Open Directory"
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            padding: 4,
            borderRadius: 4,
            color: "#888",
            display: "flex",
            alignItems: "center",
          }}
          onMouseEnter={(e) =>
            ((e.currentTarget as HTMLButtonElement).style.background = "#e0e0e0")
          }
          onMouseLeave={(e) =>
            ((e.currentTarget as HTMLButtonElement).style.background = "none")
          }
        >
          <Menu size={15} />
        </button>
      </div>

      {/* New File button */}
      {currentDir && (
        <button
          onClick={startCreating}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 5,
            width: "100%",
            padding: "5px 12px",
            background: "none",
            border: "none",
            borderBottom: "1px solid #e8e8e8",
            cursor: "pointer",
            fontSize: 12,
            color: "#555",
            textAlign: "left",
          }}
          onMouseEnter={(e) =>
            ((e.currentTarget as HTMLButtonElement).style.background = "#e8e8e8")
          }
          onMouseLeave={(e) =>
            ((e.currentTarget as HTMLButtonElement).style.background = "none")
          }
        >
          <Plus size={13} />
          New File
        </button>
      )}

      {/* File list */}
      <div style={{ flex: 1, overflowY: "auto", paddingTop: 2 }}>
        {!currentDir && (
          <button
            onClick={onOpenDirectory}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              width: "100%",
              padding: "5px 12px",
              background: "none",
              border: "none",
              cursor: "pointer",
              fontSize: 12,
              color: "#888",
              textAlign: "left",
            }}
          >
            Open folder…
          </button>
        )}

        {/* Inline new-file input */}
        {isCreating && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "3px 8px 3px 12px",
              background: "#e6f0ff",
            }}
          >
            <FileText size={13} style={{ flexShrink: 0, color: "#888" }} />
            <input
              ref={inputRef}
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") confirmCreate();
                if (e.key === "Escape") cancelCreate();
              }}
              onBlur={confirmCreate}
              placeholder="filename"
              style={{
                flex: 1,
                fontSize: 12,
                border: "1px solid #99c0ff",
                borderRadius: 3,
                padding: "1px 4px",
                outline: "none",
                background: "#fff",
                minWidth: 0,
              }}
            />
          </div>
        )}

        {currentDir && files.length === 0 && !isCreating && (
          <div style={{ padding: "6px 12px", fontSize: 11, color: "#aaa" }}>
            No .excalidraw files
          </div>
        )}

        {files.map((fileName) => {
          const fullPath = `${currentDir}/${fileName}`;
          const isSelected = selectedFile === fullPath;
          return (
            <button
              key={fileName}
              onClick={() => onSelectFile(fileName)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                width: "100%",
                padding: "4px 12px",
                background: isSelected ? "#d6d6d6" : "none",
                border: "none",
                cursor: "pointer",
                fontSize: 12,
                color: isSelected ? "#111" : "#444",
                textAlign: "left",
                overflow: "hidden",
              }}
              onMouseEnter={(e) => {
                if (!isSelected)
                  (e.currentTarget as HTMLButtonElement).style.background = "#e8e8e8";
              }}
              onMouseLeave={(e) => {
                if (!isSelected)
                  (e.currentTarget as HTMLButtonElement).style.background = "none";
              }}
            >
              <FileText size={13} style={{ flexShrink: 0, color: "#888" }} />
              <span
                style={{
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {stripExt(fileName)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
