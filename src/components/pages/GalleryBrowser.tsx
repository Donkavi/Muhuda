"use client";
import { useState } from "react";
import { cn } from "@/lib/utils";
import type { SiteImage } from "@/types";
import { PhotoWall } from "./PhotoWall";

export interface GalleryGroup { label: string; photos: SiteImage[] }

export function GalleryBrowser({ groups }: { groups: GalleryGroup[] }) {
  const [active, setActive] = useState(0);
  return (
    <div>
      <div role="group" aria-label="Filter photos" className="wrap mb-10 flex flex-wrap gap-2">
        {groups.map((g, i) => (
          <button key={g.label} type="button" aria-pressed={i === active} onClick={() => setActive(i)} className={cn("min-h-11 rounded-full px-5 font-bold transition-colors", i === active ? "bg-ocean text-foam" : "bg-sand text-ocean hover:bg-ocean/15")}>{g.label}</button>
        ))}
      </div>
      <PhotoWall key={active} photos={groups[active].photos} />
    </div>
  );
}
