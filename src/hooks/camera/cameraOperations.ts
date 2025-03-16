
import { useStartCamera } from "./operations/startCamera";
import { useStopCamera } from "./operations/stopCamera";

interface CameraOperationsProps {
  videoRef: React.RefObject<HTMLVideoElement>;
  setIsActive: React.Dispatch<React.SetStateAction<boolean>>;
  setError: React.Dispatch<React.SetStateAction<string | null>>;
  setVideoWidth: React.Dispatch<React.SetStateAction<number>>;
  setVideoHeight: React.Dispatch<React.SetStateAction<number>>;
  browserSupport: { mediaDevices: boolean; getUserMedia: boolean };
  debug?: boolean;
  isInitialized?: boolean;
}

export const useCameraOperations = (props: CameraOperationsProps) => {
  const startCamera = useStartCamera(props);
  const stopCamera = useStopCamera({
    videoRef: props.videoRef, 
    setIsActive: props.setIsActive,
    debug: props.debug
  });

  return {
    startCamera,
    stopCamera
  };
};
