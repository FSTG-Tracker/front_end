import { useCallback, useEffect, useRef, useState } from 'react';

export type CameraState = 'idle' | 'requesting' | 'active' | 'error';

export interface CameraHook {
  videoRef: React.RefObject<HTMLVideoElement>;
  state: CameraState;
  errorMsg: string | null;
  devices: MediaDeviceInfo[];
  deviceId: string;
  setDeviceId: (id: string) => void;
  startCamera: () => Promise<void>;
  stopCamera: () => void;
  captureFrame: () => File | null;
}

export function useCamera(): CameraHook {
  const videoRef = useRef<HTMLVideoElement>(null!);
  const streamRef = useRef<MediaStream | null>(null);

  const [state, setState] = useState<CameraState>('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [deviceId, setDeviceId] = useState<string>('');

  // Enumerate video devices once
  useEffect(() => {
    navigator.mediaDevices
      .enumerateDevices()
      .then((devs) => {
        const vids = devs.filter((d) => d.kind === 'videoinput');
        setDevices(vids);
        if (vids.length > 0 && !deviceId) {
          setDeviceId(vids[0].deviceId);
        }
      })
      .catch(() => {});
  }, []);

  // Stop stream on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const startCamera = useCallback(async () => {
    setState('requesting');
    setErrorMsg(null);

    // Stop existing stream
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
    }

    try {
      const constraints: MediaStreamConstraints = {
        video: {
          ...(deviceId ? { deviceId: { exact: deviceId } } : { facingMode: 'user' }),
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      // Re-enumerate to get labels (requires permission first)
      const devs = await navigator.mediaDevices.enumerateDevices();
      const vids = devs.filter((d) => d.kind === 'videoinput');
      setDevices(vids);

      setState('active');
    } catch (err) {
      const msg =
        err instanceof DOMException
          ? err.name === 'NotAllowedError'
            ? 'Permission refusée. Autorisez l\'accès à la caméra dans les paramètres du navigateur.'
            : err.name === 'NotFoundError'
              ? 'Aucune caméra détectée sur cet appareil.'
              : err.name === 'NotReadableError'
                ? 'La caméra est déjà utilisée par une autre application.'
                : `Erreur caméra : ${err.message}`
          : 'Impossible d\'accéder à la caméra.';
      setErrorMsg(msg);
      setState('error');
    }
  }, [deviceId]);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setState('idle');
  }, []);

  const captureFrame = useCallback((): File | null => {
    const video = videoRef.current;
    if (!video || video.readyState < 2) return null;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(video, 0, 0);

    // Convert to blob synchronously via toDataURL
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    const arr = dataUrl.split(',');
    const mime = arr[0].match(/:(.*?);/)![1];
    const bstr = atob(arr[1]);
    const n = bstr.length;
    const u8arr = new Uint8Array(n);
    for (let i = 0; i < n; i++) u8arr[i] = bstr.charCodeAt(i);
    const blob = new Blob([u8arr], { type: mime });
    return new File([blob], `capture_${Date.now()}.jpg`, { type: mime });
  }, []);

  return { videoRef, state, errorMsg, devices, deviceId, setDeviceId, startCamera, stopCamera, captureFrame };
}
