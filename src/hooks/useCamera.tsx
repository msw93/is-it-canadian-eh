
import { useState, useRef, useCallback, useEffect } from 'react';
import { useToast } from "@/components/ui/use-toast";

interface UseCameraOptions {
  onImageCapture?: (imageDataUrl: string) => void;
  debug?: boolean;
}

interface UseCameraReturn {
  videoRef: React.RefObject<HTMLVideoElement>;
  canvasRef: React.RefObject<HTMLCanvasElement>;
  isActive: boolean;
  capturedImage: string | null;
  error: string | null;
  isMobile: boolean;
  browserSupport: {
    getUserMedia: boolean;
    mediaDevices: boolean;
  };
  stream: MediaStream | null;
  startCamera: () => Promise<void>;
  stopCamera: () => void;
  captureImage: () => void;
  handleFileUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
  resetCamera: () => void;
}

export function useCamera({ onImageCapture, debug = false }: UseCameraOptions = {}): UseCameraReturn {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isActive, setIsActive] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [browserSupport, setBrowserSupport] = useState<{
    getUserMedia: boolean;
    mediaDevices: boolean;
  }>({
    getUserMedia: false,
    mediaDevices: false
  });
  
  const { toast } = useToast();

  const logDebug = useCallback((message: string, data?: any) => {
    if (debug) {
      if (data) {
        console.log(message, data);
      } else {
        console.log(message);
      }
    }
  }, [debug]);

  useEffect(() => {
    logDebug('=========== CAMERA DEBUG ===========');
    logDebug('Camera hook initialized');
    
    const mobile = window.matchMedia("(max-width: 768px)").matches;
    setIsMobile(mobile);
    logDebug('Device type:', mobile ? 'Mobile' : 'Desktop');
    
    const hasGetUserMedia = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
    const hasMediaDevices = !!navigator.mediaDevices;
    
    setBrowserSupport({
      getUserMedia: hasGetUserMedia,
      mediaDevices: hasMediaDevices
    });
    
    logDebug('Browser support:', {
      getUserMedia: hasGetUserMedia ? 'Yes' : 'No',
      mediaDevices: hasMediaDevices ? 'Yes' : 'No',
      userAgent: navigator.userAgent
    });

    if (!hasMediaDevices) {
      setError('Your browser does not support camera access (MediaDevices API missing)');
      console.error('MediaDevices API is not available in this browser');
    } else if (!hasGetUserMedia) {
      setError('Your browser does not support camera access (getUserMedia missing)');
      console.error('getUserMedia is not available in this browser');
    }
    
    return () => {
      if (stream) {
        logDebug('Stopping camera stream on hook cleanup');
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [logDebug, stream]);

  const startCamera = useCallback(async () => {
    logDebug('Starting camera...');
    try {
      setError(null);
      
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Camera API not supported in this browser');
      }
      
      const constraints = {
        video: {
          facingMode: isMobile ? "environment" : "user",
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      };
      
      logDebug('Camera constraints:', JSON.stringify(constraints));
      
      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoDevices = devices.filter(device => device.kind === 'videoinput');
      logDebug('Available video devices:', videoDevices.map(d => ({
        deviceId: d.deviceId.substring(0, 5) + '...',
        label: d.label || 'Unnamed camera'
      })));
      
      logDebug('Requesting camera access with constraints');
      const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
      logDebug('Camera access granted!', mediaStream.id);
      setStream(mediaStream);
      
      if (videoRef.current) {
        logDebug('Setting video source object');
        videoRef.current.srcObject = mediaStream;
        videoRef.current.onloadedmetadata = () => {
          logDebug('Video metadata loaded, dimensions:', {
            videoWidth: videoRef.current?.videoWidth,
            videoHeight: videoRef.current?.videoHeight
          });
        };
        setIsActive(true);
      } else {
        console.error('Video ref is null, cannot set srcObject');
        throw new Error('Video element not found');
      }
    } catch (err: any) {
      console.error('Error accessing camera:', err);
      let errorMessage = 'Unable to access camera';
      
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        errorMessage = 'Camera permission denied. Please allow camera access in your browser settings.';
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        errorMessage = 'No camera found on this device.';
      } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
        errorMessage = 'Camera is already in use by another application.';
      } else if (err.name === 'OverconstrainedError') {
        errorMessage = 'Camera constraints not satisfied. Try a different camera.';
      } else if (err.name === 'TypeError') {
        errorMessage = 'Invalid camera constraints provided.';
      }
      
      setError(`${errorMessage} (${err.name})`);
      toast({
        title: "Camera Error",
        description: errorMessage,
        variant: "destructive",
      });
    }
  }, [isMobile, toast, logDebug]);

  const stopCamera = useCallback(() => {
    logDebug('Stopping camera...');
    if (stream) {
      stream.getTracks().forEach(track => {
        logDebug(`Stopping track: ${track.kind}`, track.label);
        track.stop();
      });
      setStream(null);
    }
    setIsActive(false);
    
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, [stream, logDebug]);

  const captureImage = useCallback(() => {
    logDebug('Capturing image...');
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        const imageDataUrl = canvas.toDataURL('image/jpeg');
        logDebug('Image captured successfully');
        setCapturedImage(imageDataUrl);
        
        if (onImageCapture) {
          onImageCapture(imageDataUrl);
        }
        
        toast({
          title: "Image captured!",
          description: "Analyzing your product...",
        });
      } else {
        console.error('Could not get canvas context');
      }
    } else {
      console.error('Video or canvas ref is null');
      if (!videoRef.current) console.error('Video ref is null');
      if (!canvasRef.current) console.error('Canvas ref is null');
    }
  }, [onImageCapture, toast, logDebug]);

  const handleFileUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    logDebug('File upload triggered');
    const file = event.target.files?.[0];
    if (file) {
      logDebug('File selected:', file.name, file.type, file.size);
      const reader = new FileReader();
      reader.onload = (e) => {
        const imageDataUrl = e.target?.result as string;
        logDebug('File read complete');
        setCapturedImage(imageDataUrl);
        
        if (onImageCapture) {
          onImageCapture(imageDataUrl);
        }
        
        toast({
          title: "Image uploaded!",
          description: "Analyzing your product...",
        });
      };
      reader.onerror = (e) => {
        console.error('Error reading file:', e);
      };
      reader.readAsDataURL(file);
    }
  }, [onImageCapture, toast, logDebug]);

  const resetCamera = useCallback(() => {
    logDebug('Resetting camera...');
    setCapturedImage(null);
    if (!isActive) {
      startCamera();
    }
  }, [isActive, startCamera, logDebug]);

  return {
    videoRef,
    canvasRef,
    isActive,
    capturedImage,
    error,
    isMobile,
    browserSupport,
    stream,
    startCamera,
    stopCamera,
    captureImage,
    handleFileUpload,
    resetCamera
  };
}
