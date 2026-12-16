export const afterNavigate = (): void => {};
export const beforeNavigate = (): void => {};
export const onNavigate = (): void => {};
export const goto = (): Promise<void> => Promise.resolve();
export const invalidate = (): Promise<void> => Promise.resolve();
export const invalidateAll = (): Promise<void> => Promise.resolve();
export const preloadCode = (): Promise<void> => Promise.resolve();
export const preloadData = (): Promise<{ type: "loaded"; status: number; data: Record<string, unknown> }> =>
  Promise.resolve({ type: "loaded", status: 200, data: {} });
export const pushState = (): void => {};
export const replaceState = (): void => {};
export const refreshAll = (): Promise<void> => Promise.resolve();
export const browser = false;
export const building = false;
export const dev = false;
export const version = "";
