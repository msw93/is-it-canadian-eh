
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
      height: videoRef.current?.offsetHeight,
      displayStyle: videoRef.current?.style.display || 'not set',
      visibility: videoRef.current?.style.visibility || 'not set',
      hidden: videoRef.current?.hidden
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
    // DOM properties
    offsetWidth: videoElement.offsetWidth,
    offsetHeight: videoElement.offsetHeight,
    clientWidth: videoElement.clientWidth, 
    clientHeight: videoElement.clientHeight,
    
    // Video-specific properties
    videoWidth: videoElement.videoWidth,
    videoHeight: videoElement.videoHeight,
    
    // Style properties
    display: videoElement.style.display || 'not set',
    visibility: videoElement.style.visibility || 'not set',
    position: videoElement.style.position || 'not set',
    
    // State
    paused: videoElement.paused,
    ended: videoElement.ended,
    muted: videoElement.muted,
    readyState: videoElement.readyState,
    
    // Parent container details
    parentWidth: videoElement.parentElement?.offsetWidth || 0,
    parentHeight: videoElement.parentElement?.offsetHeight || 0
  });
};

/**
 * Force layout recalculation for the video element
 * This can help in some browsers when the video element isn't displaying
 * @param videoElement The video element to update
 */
export const forceVideoLayout = (videoElement: HTMLVideoElement): void => {
  // Read layout properties to force a reflow
  const width = videoElement.offsetWidth;
  
  // Force display update
  videoElement.style.display = 'none';
  
  // Force browser to recalculate layout
  setTimeout(() => {
    videoElement.style.display = 'block';
  }, 0);
};
