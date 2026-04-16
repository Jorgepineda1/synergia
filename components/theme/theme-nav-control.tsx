"use client";

import {
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  useState
} from "react";
import { createPortal } from "react-dom";

import { useTheme } from "@/providers/theme-provider";

const OPTIONS = [
  {
    value: "light",
    label: "Claro",
    description: "Usar interfaz clara",
    icon: "light_mode"
  },
  {
    value: "dark",
    label: "Oscuro",
    description: "Usar interfaz oscura",
    icon: "dark_mode"
  },
  {
    value: "system",
    label: "Automático",
    description: "Seguir al sistema",
    icon: "brightness_auto"
  }
] as const;

type OverlayPosition = {
  top: number;
  left: number;
};

const PANEL_WIDTH = 288;
const VIEWPORT_GUTTER = 16;
const PANEL_GAP = 12;

export function ThemeNavControl() {
  const { preference, theme, setThemePreference } = useTheme();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [position, setPosition] = useState<OverlayPosition | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const menuId = useId();

  const currentIcon = theme === "dark" ? "dark_mode" : "light_mode";

  const clearCloseTimer = useEffectEvent(() => {
    if (closeTimerRef.current === null) {
      return;
    }

    window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = null;
  });

  const updatePosition = useEffectEvent(() => {
    const trigger = triggerRef.current;

    if (!trigger) {
      return;
    }

    const rect = trigger.getBoundingClientRect();
    const maxLeft = window.innerWidth - PANEL_WIDTH - VIEWPORT_GUTTER;
    const left = Math.min(Math.max(rect.right - PANEL_WIDTH, VIEWPORT_GUTTER), maxLeft);

    setPosition({
      top: rect.bottom + PANEL_GAP,
      left
    });
  });

  const openMenu = useEffectEvent(() => {
    clearCloseTimer();
    updatePosition();
    setOpen(true);
  });

  const closeMenu = useEffectEvent(() => {
    clearCloseTimer();
    setOpen(false);
  });

  const scheduleCloseMenu = useEffectEvent(() => {
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setOpen(false);
      closeTimerRef.current = null;
    }, 120);
  });

  useEffect(() => {
    setMounted(true);

    return () => {
      setMounted(false);
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!open) {
      return;
    }

    function handlePointerDown(event: MouseEvent) {
      const target = event.target as Node | null;

      if (
        target &&
        (triggerRef.current?.contains(target) || overlayRef.current?.contains(target))
      ) {
        return;
      }

      setOpen(false);
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    function handleWindowChange() {
      updatePosition();
    }

    window.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleEscape);
    window.addEventListener("resize", handleWindowChange);
    window.addEventListener("scroll", handleWindowChange, true);

    return () => {
      window.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleEscape);
      window.removeEventListener("resize", handleWindowChange);
      window.removeEventListener("scroll", handleWindowChange, true);
    };
  }, [open, updatePosition]);

  const overlay = mounted && open && position
    ? createPortal(
        <div
          ref={overlayRef}
          role="menu"
          id={menuId}
          className="fixed z-[140] w-72 rounded-[1.6rem] border border-black/5 bg-[color:var(--bg-elevated-strong)] p-3 shadow-[var(--shadow-strong)] backdrop-blur"
          style={{
            top: `${position.top}px`,
            left: `${position.left}px`
          }}
          onMouseEnter={clearCloseTimer}
          onMouseLeave={scheduleCloseMenu}
        >
          <div className="mb-2 px-1">
            <p className="text-sm font-semibold text-ink">Apariencia</p>
            <p className="mt-1 text-xs text-brand-gray">
              Elige un tema fijo o deja que siga la configuración del sistema.
            </p>
          </div>

          <div className="grid gap-2">
            {OPTIONS.map((option) => {
              const active = preference === option.value;

              return (
                <button
                  key={option.value}
                  type="button"
                  role="menuitemradio"
                  aria-checked={active}
                  onClick={() => {
                    setThemePreference(option.value);
                    setOpen(false);
                  }}
                  className={`flex w-full items-start gap-3 rounded-2xl border px-3 py-3 text-left transition ${
                    active
                      ? "border-brand-accent/30 bg-brand-accent/10 text-brand-accent"
                      : "border-black/5 bg-[color:var(--bg-soft)] text-ink hover:border-brand-accent/20 hover:bg-brand-accent/8"
                  }`}
                >
                  <span
                    className={`material-symbols-rounded mt-0.5 text-[22px] ${
                      active ? "text-brand-accent" : "text-brand-gray"
                    }`}
                  >
                    {option.icon}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold">{option.label}</span>
                    <span className="mt-1 block text-xs text-brand-gray">
                      {option.description}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>,
        document.body
      )
    : null;

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-label="Cambiar apariencia"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => (open ? closeMenu() : openMenu())}
        onMouseEnter={openMenu}
        onMouseLeave={scheduleCloseMenu}
        onFocus={openMenu}
        className="flex h-14 w-14 items-center justify-center rounded-[1.35rem] border border-brand-accent/20 bg-brand-accent/10 text-brand-accent transition hover:border-brand-accent/35 hover:bg-brand-accent/16"
      >
        <span className="material-symbols-rounded text-[26px]">{currentIcon}</span>
      </button>
      {overlay}
    </>
  );
}
