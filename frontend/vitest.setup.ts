import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

// Mirror next.config.ts (trailingSlash: true) so links keep "/teacher/" as in the build.
process.env.__NEXT_TRAILING_SLASH = "true";

afterEach(() => cleanup());

// next/navigation is not available outside the Next runtime.
vi.mock("next/navigation", () => ({
  usePathname: vi.fn(() => "/"),
  useRouter: vi.fn(() => ({ push: vi.fn(), back: vi.fn(), prefetch: vi.fn() })),
}));
