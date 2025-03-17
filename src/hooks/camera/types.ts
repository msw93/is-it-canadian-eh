
import React from 'react';

export interface UseCameraProps {
  onImageCapture: (imageDataUrl: string) => void;
  debug?: boolean;
}

export interface UseCameraReturn {
  videoRef: React.RefObject<HTMLVideoElement>;
  canvasRef: React.RefObject<HTMLCanvasElement>;
  capturedImage: string | null;
  isActive: boolean;
  error: string | null;
  browserSupport: {
    mediaDevices: boolean;
    getUserMedia: boolean;
  };
  startCamera: () => Promise<void>;
  stopCamera: () => void;
  captureImage: () => void;
  handleFileUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
  resetCamera: () => void;
  isInitialized: boolean;
  facingMode: 'environment' | 'user';
  switchCamera: () => Promise<void>;
}

// Add the BrowserSupport interface that was missing
export interface BrowserSupport {
  mediaDevices: boolean;
  getUserMedia: boolean;
}
