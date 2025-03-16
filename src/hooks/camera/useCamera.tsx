
import { useState, useRef, useEffect } from 'react';
import { UseCameraProps, UseCameraReturn } from './types';
import { checkBrowserSupport } from './browserSupport';
import { useCameraOperations } from './cameraOperations';
import { useImageHandling } from './imageHandling';

const useCamera = ({ onImageCapture, debug = false }: UseCameraProps): UseCameraReturn => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isActive, setIsActive] = useState(false);
  const [videoWidth, setVideoWidth] = useState(0);
  const [videoHeight, setVideoHeight] = useState(0);
  const [error, setError] = useState<string | null>(null);
  
  // Check browser support for camera
  const browserSupport = checkBrowserSupport();
  
  useEffect(() => {
    if (debug) {
      console.log('Camera hook initialized with browser support:', browserSupport);
      console.log('User agent:', navigator.userAgent);
    }
  }, [debug, browserSupport]);
  
  // Camera operations (start/stop)
  const { startCamera, stopCamera } = useCameraOperations({
    videoRef,
    setIsActive,
    setError,
    setVideoWidth,
    setVideoHeight,
    browserSupport,
    debug
  });
  
  // Image handling (capture/upload/reset)
  const { captureImage, handleFileUpload, resetCamera } = useImageHandling({
    videoRef,
    canvasRef,
    isActive,
    videoWidth,
    videoHeight,
    onImageCapture,
    setCapturedImage,
    setError,
    stopCamera,
    debug
  });
  
  useEffect(() => {
    return () => {
      if (debug) console.log('Camera hook cleanup');
      stopCamera();
    };
  }, [stopCamera, debug]);
  
  return {
    videoRef,
    canvasRef,
    capturedImage,
    isActive,
    error,
    browserSupport,
    startCamera,
    stopCamera,
    captureImage,
    handleFileUpload,
    resetCamera
  };
};

export default useCamera;
