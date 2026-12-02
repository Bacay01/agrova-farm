"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, RefreshCw, X } from "lucide-react";
import { squareJpeg } from "@/lib/image";

// Webcam selfie for laptops/desktops (phones use the native camera via <input capture>).
export default function CameraModal({ onCapture, onClose }) {
  const videoRef = useRef(null);
  const [facing, setFacing] = useState("user");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let stream;
    let cancelled = false;
    const media = navigator.mediaDevices
      ? navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 1280 } }, audio: false })
      : Promise.reject(new Error("no camera"));
    media
      .then((s) => {
        if (cancelled) return s.getTracks().forEach((t) => t.stop());
        stream = s;
        if (videoRef.current) videoRef.current.srcObject = s;
      })
      .catch(() => setError("We couldn't open your camera. Allow camera access in your browser, or choose a photo instead."));
    return () => {
      cancelled = true;
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [facing]);

  async function snap() {
    const video = videoRef.current;
    if (!video?.videoWidth) return;
    setBusy(true);
    try {
      onCapture(await squareJpeg(video));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-sm overflow-hidden rounded-[2rem] bg-white">
        <div className="flex items-center justify-between px-5 py-4">
          <p className="font-bold">Take a photo</p>
          <button onClick={onClose} aria-label="Close camera" className="flex h-8 w-8 items-center justify-center rounded-full bg-cream">
            <X size={16} />
          </button>
        </div>

        <div className="relative mx-5 aspect-square overflow-hidden rounded-full bg-ink">
          {error ? (
            <p className="absolute inset-0 flex items-center justify-center p-8 text-center text-sm text-white/80">{error}</p>
          ) : (
            <video ref={videoRef} autoPlay playsInline muted className="h-full w-full -scale-x-100 object-cover" />
          )}
        </div>

        <div className="flex items-center justify-center gap-4 px-5 py-6">
          <button
            onClick={() => setFacing((f) => (f === "user" ? "environment" : "user"))}
            aria-label="Switch camera"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-cream text-forest"
          >
            <RefreshCw size={18} />
          </button>
          <button
            onClick={snap}
            disabled={!!error || busy}
            aria-label="Take photo"
            className="flex h-16 w-16 items-center justify-center rounded-full bg-harvest text-white shadow-lg ring-4 ring-harvest-light transition active:scale-90 disabled:opacity-40"
          >
            <Camera size={24} />
          </button>
          <span className="h-11 w-11" />
        </div>
      </div>
    </div>
  );
}
