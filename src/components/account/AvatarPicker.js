"use client";

import { useRef, useState } from "react";
import { Camera, ImageIcon, Trash2 } from "lucide-react";
import Avatar from "@/components/account/Avatar";
import CameraModal from "@/components/account/CameraModal";
import { api, useAuth } from "@/components/account/AuthProvider";
import { squareJpeg } from "@/lib/image";

export default function AvatarPicker() {
  const { user, setUser } = useAuth();
  const [menu, setMenu] = useState(false);
  const [camera, setCamera] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const cameraInput = useRef(null);
  const galleryInput = useRef(null);

  async function upload(blob) {
    setBusy(true);
    setError("");
    setCamera(false);
    setMenu(false);
    try {
      const form = new FormData();
      form.append("avatar", blob, "avatar.jpg");
      const data = await api("/api/profile/avatar", { method: "POST", body: form });
      setUser(data.user);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function fromFile(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) return setError("Please choose a photo.");
    try {
      await upload(await squareJpeg(file));
    } catch {
      setError("We couldn't read that photo. Try another one.");
    }
  }

  async function remove() {
    setMenu(false);
    setBusy(true);
    try {
      const data = await api("/api/profile/avatar", { method: "DELETE" });
      setUser(data.user);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  function takePhoto() {
    // Phones: open the native camera app. Laptops: open the webcam window.
    const isTouch = window.matchMedia("(pointer: coarse)").matches;
    if (isTouch) cameraInput.current?.click();
    else {
      setMenu(false);
      setCamera(true);
    }
  }

  return (
    <div className="flex flex-col items-center">
      <button onClick={() => setMenu((m) => !m)} className="relative" aria-label="Change profile photo">
        <Avatar user={user} size={112} className={`shadow-lg ${busy ? "opacity-50" : ""}`} />
        <span className="absolute bottom-1 right-1 flex h-9 w-9 items-center justify-center rounded-full bg-harvest text-white ring-4 ring-white">
          <Camera size={16} />
        </span>
        {busy && <span className="absolute inset-0 animate-pulse rounded-full bg-white/40" />}
      </button>

      {menu && (
        <div className="mt-4 w-full max-w-xs overflow-hidden rounded-card bg-white shadow-xl ring-1 ring-black/5">
          <button onClick={takePhoto} className="flex w-full items-center gap-3 px-5 py-3.5 text-sm font-semibold hover:bg-cream">
            <Camera size={18} className="text-forest" /> Take a photo
          </button>
          <button onClick={() => galleryInput.current?.click()} className="flex w-full items-center gap-3 border-t border-black/5 px-5 py-3.5 text-sm font-semibold hover:bg-cream">
            <ImageIcon size={18} className="text-forest" /> Choose from gallery
          </button>
          {user?.avatarUrl && (
            <button onClick={remove} className="flex w-full items-center gap-3 border-t border-black/5 px-5 py-3.5 text-sm font-semibold text-harvest-dark hover:bg-cream">
              <Trash2 size={18} /> Remove photo
            </button>
          )}
        </div>
      )}

      {error && <p className="mt-3 text-center text-sm text-harvest-dark">{error}</p>}

      <input ref={cameraInput} type="file" accept="image/*" capture="user" className="hidden" onChange={fromFile} />
      <input ref={galleryInput} type="file" accept="image/*" className="hidden" onChange={fromFile} />

      {camera && <CameraModal onCapture={upload} onClose={() => setCamera(false)} />}
    </div>
  );
}
