"use client";
import { Check } from "lucide-react";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { LogoMark } from "@/components/logo";

/** A phone made of CSS 3D faces. Drag it to turn it; the screen is a live mini demo. */
export function Phone3D() {
  const [rot, setRot] = useState({ x: 6, y: -22 });
  const [approved, setApproved] = useState(false);
  const drag = useRef<{ x: number; y: number; rx: number; ry: number } | null>(null);
  const idle = useRef(true);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const tick = (t: number) => {
      if (idle.current) setRot({ x: 6 + Math.sin(t / 1800) * 3, y: -22 + Math.sin(t / 2400) * 14 });
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  const down = (e: PointerEvent) => {
    if ((e.target as HTMLElement).closest("button")) return;
    idle.current = false;
    drag.current = { x: e.clientX, y: e.clientY, rx: rot.x, ry: rot.y };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    setRot({ x: Math.max(-25, Math.min(25, d.rx - (e.clientY - d.y) * 0.3)), y: d.ry + (e.clientX - d.x) * 0.5 });
  };
  const up = () => { drag.current = null; setTimeout(() => { idle.current = !drag.current; }, 2500); };

  const W = 260;
  const T = 14;
  return (
    <div className="flex justify-center py-6 [perspective:1300px]">
      <div
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        className="relative h-[530px] cursor-grab touch-pan-y select-none active:cursor-grabbing [transform-style:preserve-3d]"
        style={{ width: W, transform: `rotateX(${rot.x}deg) rotateY(${rot.y}deg)` }}
      >
        {/* edges */}
        <div className="absolute top-6 bottom-6 left-1/2 rounded bg-stone-700" style={{ width: T, marginLeft: -T / 2, transform: `rotateY(90deg) translateZ(${W / 2}px)` }} />
        <div className="absolute top-6 bottom-6 left-1/2 rounded bg-stone-700" style={{ width: T, marginLeft: -T / 2, transform: `rotateY(-90deg) translateZ(${W / 2}px)` }} />
        {/* back */}
        <div className="absolute inset-0 grid place-items-center rounded-[2.6rem] bg-gradient-to-br from-stone-700 to-stone-900 [backface-visibility:hidden]" style={{ transform: `rotateY(180deg) translateZ(${T / 2}px)` }}>
          <LogoMark className="size-14 opacity-80" />
        </div>
        {/* front */}
        <div className="absolute inset-0 rounded-[2.6rem] bg-stone-900 p-2.5 shadow-2xl [backface-visibility:hidden]" style={{ transform: `translateZ(${T / 2}px)` }}>
          <div className="relative flex h-full flex-col overflow-hidden rounded-[2.1rem] bg-stone-50 text-stone-900">
            <div className="mx-auto mt-2 h-5 w-24 rounded-full bg-stone-900" />
            <div className="flex-1 space-y-3 px-4 pt-4 text-left">
              <p className="text-[11px] text-stone-500">Asha Interiors · Flat 402</p>
              <p className="text-lg leading-tight font-bold">Two more power points</p>
              <div className="space-y-2 rounded-xl border border-stone-200 bg-white p-3 text-xs">
                <div className="flex justify-between"><span>Power point with wiring<br /><span className="text-stone-500">2 nos × ₹850</span></span><span className="font-medium">₹1,700</span></div>
                <div className="flex justify-between border-t border-stone-100 pt-2 text-sm font-semibold"><span>Total</span><span>₹1,700</span></div>
              </div>
              {approved ? (
                <div className="motion-safe:animate-pop flex flex-col items-center gap-2 rounded-xl bg-emerald-50 p-4 text-center">
                  <span className="grid size-10 place-items-center rounded-full bg-emerald-500 text-white"><Check size={22} /></span>
                  <p className="text-sm font-semibold text-emerald-800">Approved by Mr. Rao</p>
                  <p className="text-[11px] text-emerald-700">Saved with date and time</p>
                </div>
              ) : (
                <div className="space-y-2 rounded-xl border border-stone-200 bg-white p-3">
                  <p className="text-[11px] text-stone-500">Your name</p>
                  <p className="rounded-md border border-stone-300 px-2 py-1.5 text-xs">Mr. Rao</p>
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button type="button" onClick={() => setApproved(true)} className="rounded-lg bg-emerald-600 py-2 text-xs font-semibold text-white">Approve</button>
                    <span className="rounded-lg border border-stone-300 py-2 text-center text-xs font-semibold">Reject</span>
                  </div>
                </div>
              )}
            </div>
            {approved && <button type="button" onClick={() => setApproved(false)} className="mb-4 text-[11px] text-stone-500 underline">Replay</button>}
          </div>
        </div>
      </div>
    </div>
  );
}
