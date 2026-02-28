import type { ExcalidrawImperativeAPI } from "@excalidraw/excalidraw/types";

let _api: ExcalidrawImperativeAPI | null = null;

export function setExcalidrawAPI(api: ExcalidrawImperativeAPI | null) {
  _api = api;
}

export function getExcalidrawAPI(): ExcalidrawImperativeAPI | null {
  return _api;
}
