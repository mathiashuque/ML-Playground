"use client";

import { useEffect, useState } from "react";

const PALETTES = ["emerald", "cyan", "violet", "amber"] as const;
type Palette = (typeof PALETTES)[number];

export function setPalette(p: Palette) {
  document.documentElement.dataset.palette = p;
  localStorage.setItem("palette", p);
}

export function PaletteToggle() {
  const [palette, setP] = useState<Palette>("emerald");

  useEffect(() => {
    const saved = localStorage.getItem("palette");
    const initial = (PALETTES as readonly string[]).includes(saved ?? "")
      ? (saved as Palette)
      : "emerald";
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setP(initial);
    setPalette(initial);
  }, []);

  return (
    <select
      value={palette}
      onChange={(e) => {
        const p = e.target.value as Palette;
        setP(p);
        setPalette(p);
      }}
      className="rounded-lg px-3 py-2 text-sm font-mono border border-border bg-surface"
    >
      {PALETTES.map((p) => (
        <option key={p} value={p}>
          {p}
        </option>
      ))}
    </select>
  );
}
