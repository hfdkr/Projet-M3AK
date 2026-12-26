import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  localStorage.clear();
});
// jsdom does not implement these.
window.scrollTo = () => undefined;
Element.prototype.scrollIntoView = () => undefined;
