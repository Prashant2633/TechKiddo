import { useRef } from 'react';

// Global mutable store for render counts to avoid triggering state updates during render
export interface RenderRegistryItem {
  name: string;
  count: number;
  lastUpdated: string;
}

export const globalRenderRegistry: Record<string, RenderRegistryItem> = {};

/**
 * Tracks the rendering of a component.
 * Increments the render count directly inside the render phase.
 */
export function useTrackRender(componentId: string, name: string) {
  const countRef = useRef(0);
  countRef.current += 1;

  globalRenderRegistry[componentId] = {
    name,
    count: countRef.current,
    lastUpdated: new Date().toLocaleTimeString(),
  };

  return countRef.current;
}

/**
 * Reset all logged render counts
 */
export function resetRenderRegistry() {
  Object.keys(globalRenderRegistry).forEach((key) => {
    delete globalRenderRegistry[key];
  });
}
