
import { BrowserSupport } from "./types";

export const checkBrowserSupport = (): BrowserSupport => {
  return {
    mediaDevices: !!navigator.mediaDevices,
    getUserMedia: !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia)
  };
};
