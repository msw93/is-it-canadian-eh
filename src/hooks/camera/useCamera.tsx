import { useState, useRef, useEffect, useCallback } from 'react';
import { UseCameraProps, UseCameraReturn } from './types';
import { getCameraConstraints, hasMultipleCameras, isMobileDevice } from './utils/streamUtils';
import { useToast } from '@/components/ui/use-toast';
import { logger } from '@/lib/logger';

const useCamera = ({ onImageCapture, debug = false }: UseCameraProps): UseCameraReturn => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { toast } = useToast();

  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isActive, setIsActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [hasMultipleVideoDevices, setHasMultipleVideoDevices] = useState(false);

  const browserSupport = {
    mediaDevices: !!navigator.mediaDevices,
    getUserMedia: !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia),
  };

  useEffect(() => {
    if (!browserSupport.mediaDevices) return;
    hasMultipleCameras().then((multiple) => {
      setHasMultipleVideoDevices(multiple);
      if (debug) logger.debug(`Device has ${multiple ? 'multiple' : 'single'} camera`);
    });
  }, [browserSupport.mediaDevices, debug]);

  const stopCamera = useCallback(() => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
      setIsActive(false);
      if (debug) logger.debug('Camera stopped');
    }
  }, [debug]);

  // Cleanup on unmount.
  useEffect(() => {
    return () => {
      if (debug) logger.debug('Camera hook cleanup on unmount');
      stopCamera();
    };
  }, [debug, stopCamera]);

  const startCamera = useCallback(async () => {
    try {
      if (debug) logger.debug(`startCamera called with facingMode: ${facingMode}`);
      const stream = await navigator.mediaDevices.getUserMedia(getCameraConstraints(facingMode));
      if (debug) logger.debug('Stream obtained:', stream.id);

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsActive(true);
        setError(null);
      } else {
        throw new Error('Video element not available');
      }
    } catch (err) {
      logger.error('Error accessing camera:', err);
      const message = err instanceof Error ? err.message : 'Camera access failed';
      setError(message);
      toast({ title: 'Camera Error', description: message, variant: 'destructive' });
    }
  }, [debug, facingMode, toast]);

  const switchCamera = useCallback(async () => {
    if (debug) logger.debug('Switching camera...');

    if (!hasMultipleVideoDevices && !isMobileDevice()) {
      toast({
        title: 'Camera Switch Failed',
        description: "Your device doesn't appear to have multiple cameras",
        variant: 'destructive',
      });
      return;
    }

    stopCamera();
    const newMode = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(newMode);

    setTimeout(async () => {
      try {
        await startCamera();
        toast({
          title: 'Camera Switched',
          description: newMode === 'user' ? 'Using front camera' : 'Using back camera',
        });
      } catch (err) {
        logger.error('Error switching camera:', err);
        setFacingMode(facingMode);
        startCamera();
      }
    }, 300);
  }, [debug, facingMode, hasMultipleVideoDevices, startCamera, stopCamera, toast]);

  const captureImage = useCallback(() => {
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

      if (debug) logger.debug('Image captured');
    } catch (err) {
      logger.error('Error capturing image:', err);
      setError(err instanceof Error ? err.message : 'Image capture failed');
    }
  }, [debug, onImageCapture, stopCamera]);

  const handleFileUpload = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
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
        if (debug) logger.debug('Image uploaded:', file.name);
      };
      reader.onerror = () => setError('Could not read the selected file');
      reader.readAsDataURL(file);
    },
    [debug, onImageCapture]
  );

  const resetCamera = useCallback(() => {
    setCapturedImage(null);
    setError(null);
    if (debug) logger.debug('Camera reset');
  }, [debug]);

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
    isInitialized: true,
    facingMode,
    switchCamera,
  };
};

export default useCamera;
