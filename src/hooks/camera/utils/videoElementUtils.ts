
/**
 * Utility functions for working with video elements
 */

/**
 * Check if a video element reference is valid and in the DOM
 * @param videoRef React ref to the video element
 * @param debug Whether to log debug information
 * @returns boolean indicating if the video element is valid
 */
export const isVideoElementValid = (
  videoRef: React.RefObject<HTMLVideoElement>,
  debug = false
): boolean => {
  const isValid = !!videoRef.current;
  const isInDom = videoRef.current ? document.contains(videoRef.current) : false;
  
  if (debug) {
    console.log('Video element validation:', {
      defined: isValid,
      inDocument: isInDom,
      width: videoRef.current?.offsetWidth,
      height: videoRef.current?.offsetHeight
    });
  }
  
  return isValid && isInDom;
};

/**
 * Log video element dimensions and properties
 * @param videoElement The video element to check
 */
export const logVideoElementDetails = (videoElement: HTMLVideoElement): void => {
  console.log("Video element details:", {
    offsetWidth: videoElement.offsetWidth,
    offsetHeight: videoElement.offsetHeight,
    clientWidth: videoElement.clientWidth, 
    clientHeight: videoElement.clientHeight,
    videoWidth: videoElement.videoWidth,
    videoHeight: videoElement.videoHeight
  });
};
