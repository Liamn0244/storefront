import { act, render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  clearCustomerRscCache,
  ServiceWorkerRegistration,
} from "../ServiceWorkerRegistration";

describe("ServiceWorkerRegistration", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("does not register the service worker outside production", () => {
    const register = vi.fn();
    vi.stubGlobal("navigator", {
      serviceWorker: { register },
    });

    render(<ServiceWorkerRegistration />);

    expect(register).not.toHaveBeenCalled();
  });

  it("posts cache invalidation to the active service worker", async () => {
    const postMessage = vi.fn();
    vi.stubGlobal("navigator", {
      serviceWorker: {
        ready: Promise.resolve({
          active: { postMessage },
        }),
      },
    });

    await act(async () => {
      clearCustomerRscCache();
      await Promise.resolve();
    });

    await waitFor(() =>
      expect(postMessage).toHaveBeenCalledWith({
        type: "CLEAR_CUSTOMER_RSC_CACHE",
      }),
    );
  });
});
