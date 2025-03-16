
import { useCallback } from "react";
import { stopMediaStream } from "../utils/streamUtils";

interface StopCameraProps {
  videoRef: React.RefObject<HTMLVideoElement>;
  setIsActive: React.Dispatch<React.SetStateAction<boolean>>;
  debug?: boolean;
}

export const useStopCamera = ({
  videoRef,
  setIsActive,
  debug = false
}: StopCameraProps) => {
  return useCallback(() => {
    if (debug) console.log('stopCamera called');
    
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stopMediaStream(stream, debug);
      videoRef.current.srcObject = null;
      setIsActive(false);
      
      if (debug) {
        console.log("Camera stopped");
      }
    } else {
      if (debug) console.log('No active camera to stop');
    }
  }, [debug, videoRef, setIsActive]);
};
