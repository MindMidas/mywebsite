import { Button } from "@/components/ui/button";
import { Moon, Sun } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";

const visible = { opacity: 1, y: "0%", rotate: 0, scale: 1 };
const sunHidden = { opacity: 0, y: "-65%", rotate: 75, scale: 0.55 };
const moonHidden = { opacity: 0, y: "65%", rotate: -65, scale: 0.55 };

export function ModeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const reduceMotion = useReducedMotion();
  useEffect(() => setMounted(true), []);

  const isDark = mounted && theme === "dark";
  const transition = {
    duration: reduceMotion ? 0 : 0.38,
    ease: [0.22, 1, 0.36, 1] as const,
  };

  return (
    <Button
      type="button"
      variant="link"
      size="icon"
      aria-label={!mounted ? "Switch theme" : isDark ? "Switch to light theme" : "Switch to dark theme"}
      className={cn("relative overflow-hidden", className)}
      onClick={() => setTheme(isDark ? "light" : "dark")}
    >
      <span className="relative block h-full w-full" aria-hidden>
        <motion.span
          className="absolute inset-0 flex items-center justify-center"
          initial={false}
          animate={isDark ? sunHidden : visible}
          transition={transition}
        >
          <Sun className="size-full stroke-[2]" />
        </motion.span>
        <motion.span
          className="absolute inset-0 flex items-center justify-center"
          initial={false}
          animate={isDark ? visible : moonHidden}
          transition={transition}
        >
          <Moon className="size-full stroke-[2]" />
        </motion.span>
      </span>
    </Button>
  );
}
