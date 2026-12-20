import { cn } from "@/lib/utils";
import { useReducedMotion } from "motion/react";
import { useRef, type PointerEvent, type ReactNode } from "react";

interface DockProps {
  className?: string;
  children: ReactNode;
  magnification?: number;
  distance?: number;
}

interface DockIconProps {
  className?: string;
  children: ReactNode;
  label?: string;
}

const BASE_SIZE = 40;

function Dock({ className, children, magnification = 62, distance = 110 }: DockProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  function update(pointerX: number) {
    const dock = ref.current;
    if (!dock) return;
    const items = Array.from(dock.querySelectorAll<HTMLElement>(":scope > [data-dock-item]"));
    const bounds = dock.getBoundingClientRect();

    // offsetLeft ignores transforms, so the wave always follows the resting slots.
    const growth = items.map((item) => {
      if (reduced || item.dataset.dockItem !== "icon") return 0;
      const center = bounds.left + dock.clientLeft + item.offsetLeft + BASE_SIZE / 2;
      const t = Math.min(1, Math.abs(pointerX - center) / distance);
      return Math.max(0, magnification - BASE_SIZE) * (1 + Math.cos(Math.PI * t)) / 2;
    });
    const total = growth.reduce((sum, value) => sum + value, 0);
    const room = Math.max(0, document.documentElement.clientWidth - bounds.width - 16);
    const factor = total ? Math.min(1, room / total) : 1;
    let shift = -total * factor / 2;
    dock.style.setProperty("--dock-edge", shift + "px");
    items.forEach((item, index) => {
      const extra = growth[index] * factor;
      item.style.setProperty("--dock-shift", shift + extra / 2 + "px");
      item.style.setProperty("--dock-scale", String(1 + extra / BASE_SIZE));
      item.style.setProperty("--dock-rise", extra + "px");
      shift += extra;
    });
  }

  function track(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "touch" || (event.target as Element).closest("[data-dock-menu]")) return;
    update(event.clientX);
  }

  return (
    <div
      ref={ref}
      data-dock=""
      onPointerMove={track}
      onPointerLeave={() => update(Infinity)}
      onPointerCancel={() => update(Infinity)}
      className={cn("relative isolate mx-auto flex w-max items-end justify-center rounded-full", className)}
    >
      <div aria-hidden className="dock-surface absolute inset-y-0 -z-10 rounded-full border bg-card/90 shadow-[0_0_10px_3px] shadow-primary/5 backdrop-blur-3xl" />
      {children}
    </div>
  );
}

function DockIcon({ className, children, label }: DockIconProps) {
  return (
    <span className="group/dock relative flex" style={{ width: BASE_SIZE, height: BASE_SIZE }}>
      <span className={cn("dock-face relative flex size-full origin-bottom items-center justify-center rounded-full", className)}>
        <span className="flex size-1/2 items-center justify-center">{children}</span>
      </span>
      {label && (
        <span aria-hidden className="dock-label pointer-events-none absolute left-1/2 -translate-x-1/2 whitespace-nowrap rounded-xl bg-primary px-4 py-2 text-sm font-normal text-primary-foreground opacity-0 shadow-lg group-hover/dock:opacity-100">
          {label}
        </span>
      )}
    </span>
  );
}

export { Dock, DockIcon };
export type { DockProps, DockIconProps };
