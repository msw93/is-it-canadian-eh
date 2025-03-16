
import { useState, useRef, useEffect } from 'react';
import { UseCameraProps, UseCameraReturn } from './types';
import { checkBrowserSupport } from './browserSupport';
import { useCameraOperations } from './cameraOperations';
import { useImageHandling } from './imageHandling';

const useCamera = ({ onImageCapture, debug = false }: UseCameraProps): UseCameraReturn => {
  // Create refs with proper initialization
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isActive, setIsActive] = useState(false);
  const [videoWidth, setVideoWidth] = useState(0);
  const [videoHeight, setVideoHeight] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  
  // Check browser support for camera
  const browserSupport = checkBrowserSupport();
  
  // Ensure the video element is created and available
  useEffect(() => {
    if (debug) {
      console.log('Camera hook initializing with browser support:', browserSupport);
      console.log('User agent:', navigator.userAgent);
    }
    
    // Check if videoRef is available
    const checkVideoElement = () => {
      if (videoRef.current) {
        if (debug) console.log('Video element is available ✅');
        setIsInitialized(true);
      } else {
        if (debug) console.log('Video element is not available ❌');
        
        // Try again on next animation frame to ensure DOM is fully rendered
        requestAnimationFrame(checkVideoElement);
      }
    };
    
    // Initial check
    checkVideoElement();
    
    // Clean up function
    return () => {
      if (debug) console.log('Camera hook cleanup, videoRef:', videoRef.current ? 'exists' : 'not available');
    };
  }, [debug, browserSupport]);
  
  // Camera operations (start/stop)
  const { startCamera, stopCamera } = useCameraOperations({
    videoRef,
    setIsActive,
    setError,
    setVideoWidth,
    setVideoHeight,
    browserSupport,
    debug,
    isInitialized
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
    resetCamera,
    isInitialized
  };
};

export default useCamera;
