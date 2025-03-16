
export interface UseCameraProps {
  onImageCapture: (imageDataUrl: string) => void;
  debug?: boolean;
}

export interface BrowserSupport {
  mediaDevices: boolean;
  getUserMedia: boolean;
}

export interface UseCameraReturn {
  videoRef: React.RefObject<HTMLVideoElement>;
  canvasRef: React.RefObject<HTMLCanvasElement>;
  capturedImage: string | null;
  isActive: boolean;
  error: string | null;
  browserSupport: BrowserSupport;
  startCamera: () => Promise<void>;
  stopCamera: () => void;
  captureImage: () => void;
  handleFileUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
  resetCamera: () => void;
}
