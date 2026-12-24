interface IdleWindow {
  requestIdleCallback?: (
    callback: (deadline: IdleDeadline) => void,
    options?: IdleRequestOptions,
  ) => number;
  cancelIdleCallback?: (id: number) => void;
}

/**
 * Run a non-critical browser action after the document has loaded and the
 * main thread is idle. This keeps mount-time Server Actions out of the initial
 * page/navigation critical path.
 */
export function scheduleBrowserIdle(
  callback: () => void,
  timeout = 1500,
): () => void {
  let idleId: number | undefined;
  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  let listeningForLoad = false;

  const run = () => {
    const idleWindow = window as IdleWindow;
    if (idleWindow.requestIdleCallback) {
      idleId = idleWindow.requestIdleCallback(() => callback(), { timeout });
      return;
    }
    timeoutId = setTimeout(callback, timeout);
  };

  if (document.readyState === "complete") {
    run();
  } else {
    listeningForLoad = true;
    window.addEventListener("load", run, { once: true });
  }

  return () => {
    if (listeningForLoad) {
      window.removeEventListener("load", run);
    }
    const idleWindow = window as IdleWindow;
    if (idleId !== undefined) idleWindow.cancelIdleCallback?.(idleId);
    if (timeoutId !== undefined) clearTimeout(timeoutId);
  };
}
