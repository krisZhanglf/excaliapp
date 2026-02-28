import { useAppStore } from "../store/useAppStore";

export function StatusBar() {
  const isDirty = useAppStore((s) => s.isDirty);
  const lastSaved = useAppStore((s) => s.lastSaved);
  const selectedFile = useAppStore((s) => s.selectedFile);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString(undefined, {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  return (
    <div className="no-select flex h-6 items-center border-t border-neutral-200 bg-neutral-50 px-3 text-xs text-neutral-500 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-400">
      {selectedFile ? (
        <div className="flex items-center gap-3">
          <span className="truncate max-w-md" title={selectedFile}>
            {selectedFile.split("/").pop()}
          </span>
          <span className="text-neutral-300 dark:text-neutral-600">|</span>
          {isDirty ? (
            <span className="text-amber-600 dark:text-amber-400">
              Unsaved changes
            </span>
          ) : lastSaved ? (
            <span className="text-green-600 dark:text-green-400">
              Saved at {formatTime(lastSaved)}
            </span>
          ) : (
            <span>Ready</span>
          )}
        </div>
      ) : (
        <span>No file selected</span>
      )}
    </div>
  );
}
