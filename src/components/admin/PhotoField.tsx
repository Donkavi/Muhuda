"use client";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { buttonLook } from "./ui";

const W = 900;
const H = 1200;

/** Takes any photo from a phone, crops it to a portrait and shrinks it before it is sent. */
export function PhotoField({ id, current }: { id: string; current: string | null }) {
  const input = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [problem, setProblem] = useState("");
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);
  useEffect(() => {
    const form = input.current?.form;
    const clear = () => setPreview(null);
    form?.addEventListener("reset", clear);
    return () => form?.removeEventListener("reset", clear);
  }, []);

  async function prepare(el: HTMLInputElement) {
    const file = el.files?.[0];
    setProblem("");
    setPreview(null);
    if (!file) return;
    el.setCustomValidity("The photo is still being prepared.");
    try {
      const picture = await createImageBitmap(file, { imageOrientation: "from-image" });
      const scale = Math.max(W / picture.width, H / picture.height);
      const canvas = Object.assign(document.createElement("canvas"), { width: W, height: H });
      // People stand in the upper half of most photos, so keep more of the top than the bottom
      canvas.getContext("2d")!.drawImage(picture, (W - picture.width * scale) / 2, (H - picture.height * scale) * 0.3, picture.width * scale, picture.height * scale);
      let blob: Blob | null = null;
      for (const quality of [0.84, 0.7, 0.5]) { blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", quality)); if (blob && blob.size < 600_000) break; }
      if (!blob) throw new Error("No picture");
      const files = new DataTransfer();
      files.items.add(new File([blob], "portrait.jpg", { type: "image/jpeg" }));
      el.files = files.files;
      setPreview(URL.createObjectURL(blob));
    } catch {
      el.value = "";
      setProblem("That file could not be opened as a photo. Try a JPEG or PNG.");
    } finally {
      el.setCustomValidity("");
    }
  }

  const shown = preview ?? (current && `/api/media/${current}`);
  return (
    <div className="flex items-center gap-4">
      {/* eslint-disable-next-line @next/next/no-img-element -- a small local preview */}
      {shown ? <img src={shown} alt="" className="h-28 w-21 object-cover" /> : <span aria-hidden className="block h-28 w-21 bg-sand" />}
      <div>
        <label htmlFor={id} className={cn(buttonLook("quiet"), "cursor-pointer has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-sunset")}>{shown ? "Change photo" : "Add photo"}<input ref={input} id={id} name="photo" type="file" accept="image/*" className="sr-only" onChange={(e) => void prepare(e.currentTarget)} /></label>
        <p role="alert" className="mt-2 text-base font-bold text-danger empty:hidden">{problem}</p>
      </div>
    </div>
  );
}
