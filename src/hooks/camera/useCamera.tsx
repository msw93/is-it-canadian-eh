
import { useState, useRef, useEffect } from 'react';
import { UseCameraProps, UseCameraReturn } from './types';

const useCamera = ({ onImageCapture, debug = false }: UseCameraProps): UseCameraReturn => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isActive, setIsActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Browser support check is simplified
  const browserSupport = {
    mediaDevices: !!navigator.mediaDevices,
    getUserMedia: !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia)
  };
  
  // Clean up when component unmounts
  useEffect(() => {
    return () => {
      if (debug) console.log('Camera hook cleanup on unmount');
      stopCamera();
    };
  }, [debug]);
  
  const startCamera = async () => {
    try {
      if (debug) console.log('startCamera called');
      
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: 'environment',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        } 
      });
      
      if (debug) console.log('Stream obtained:', stream.id);
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsActive(true);
        setError(null);
      } else {
        throw new Error('Video element not available');
      }
    } catch (err) {
      console.error('Error accessing camera:', err);
      setError(err instanceof Error ? err.message : 'Camera access failed');
    }
  };
  
  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
      setIsActive(false);
      
      if (debug) console.log('Camera stopped');
    }
  };
  
  const captureImage = () => {
    if (!videoRef.current || !canvasRef.current) return;
    
    try {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      const imageDataUrl = canvas.toDataURL('image/jpeg', 0.8);
      
      setCapturedImage(imageDataUrl);
      onImageCapture(imageDataUrl);
      stopCamera();
      
      if (debug) console.log('Image captured');
    } catch (err) {
      console.error('Error capturing image:', err);
      setError(err instanceof Error ? err.message : 'Image capture failed');
    }
  };
  
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file');
      return;
    }
    
    const reader = new FileReader();
    reader.onload = (e) => {
      const imageDataUrl = e.target?.result as string;
      setCapturedImage(imageDataUrl);
      onImageCapture(imageDataUrl);
      
      if (debug) console.log('Image uploaded:', file.name);
    };
    reader.onerror = () => {
      setError('Could not read the selected file');
    };
    
    reader.readAsDataURL(file);
  };
  
  const resetCamera = () => {
    setCapturedImage(null);
    setError(null);
    
    if (debug) console.log('Camera reset');
  };
  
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
    isInitialized: true // We now always return this as true for simplicity
  };
};

export default useCamera;
