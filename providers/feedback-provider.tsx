"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

import { ModalSurface } from "@/components/ui/modal-surface";

type FeedbackAlertVariant = "success" | "error" | "warning" | "info";

type AlertOptions = {
  variant?: FeedbackAlertVariant;
  title: string;
  description?: string;
  autoCloseMs?: number;
};

type ConfirmOptions = {
  variant?: "danger" | "primary";
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
};

type LoadingOptions = {
  title: string;
  description?: string;
};

type AlertState = {
  variant: FeedbackAlertVariant;
  title: string;
  description?: string;
  autoCloseMs?: number;
};

type ConfirmState = {
  variant: "danger" | "primary";
  title: string;
  description?: string;
  confirmLabel: string;
  cancelLabel: string;
  resolve: (value: boolean) => void;
};

type LoadingEntry = LoadingOptions & {
  id: number;
};

type FeedbackContextValue = {
  showAlert: (options: AlertOptions) => void;
  dismissAlert: () => void;
  confirm: (options: ConfirmOptions) => Promise<boolean>;
  showLoading: (options: LoadingOptions) => () => void;
  withLoading: <T>(options: LoadingOptions, task: () => Promise<T>) => Promise<T>;
};

const FeedbackContext = createContext<FeedbackContextValue | null>(null);

function getAlertTone(variant: FeedbackAlertVariant) {
  switch (variant) {
    case "success":
      return {
        icon: "check_circle",
        iconClass: "bg-emerald-50 text-emerald-700",
        buttonClass: "bg-emerald-600 text-white hover:bg-emerald-700"
      };
    case "error":
      return {
        icon: "error",
        iconClass: "bg-rose-50 text-rose-700",
        buttonClass: "bg-danger text-white hover:bg-[#b33b3b]"
      };
    case "warning":
      return {
        icon: "warning",
        iconClass: "bg-amber-50 text-amber-700",
        buttonClass: "bg-amber-500 text-white hover:bg-amber-600"
      };
    default:
      return {
        icon: "info",
        iconClass: "bg-brand-primary/10 text-brand-primary",
        buttonClass: "bg-brand-primary text-white hover:bg-[#123a5a]"
      };
  }
}

function getConfirmButtonClass(variant: "danger" | "primary") {
  return variant === "danger"
    ? "bg-danger text-white hover:bg-[#b33b3b]"
    : "bg-gradient-to-r from-brand-primary to-brand-accent text-white hover:opacity-95";
}

export function FeedbackProvider({
  children
}: {
  children: React.ReactNode;
}) {
  const loadingIdRef = useRef(0);
  const [alertState, setAlertState] = useState<AlertState | null>(null);
  const [confirmState, setConfirmState] = useState<ConfirmState | null>(null);
  const [loadingEntries, setLoadingEntries] = useState<LoadingEntry[]>([]);

  useEffect(() => {
    if (!alertState?.autoCloseMs) return;

    const timeoutId = window.setTimeout(() => {
      setAlertState(null);
    }, alertState.autoCloseMs);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [alertState]);

  const dismissAlert = useCallback(() => {
    setAlertState(null);
  }, []);

  const showAlert = useCallback((options: AlertOptions) => {
    setAlertState({
      variant: options.variant ?? "info",
      title: options.title,
      description: options.description,
      autoCloseMs: options.autoCloseMs
    });
  }, []);

  const confirm = useCallback((options: ConfirmOptions) => {
    return new Promise<boolean>((resolve) => {
      setConfirmState({
        variant: options.variant ?? "primary",
        title: options.title,
        description: options.description,
        confirmLabel: options.confirmLabel ?? "Confirmar",
        cancelLabel: options.cancelLabel ?? "Cancelar",
        resolve
      });
    });
  }, []);

  const showLoading = useCallback((options: LoadingOptions) => {
    const nextId = ++loadingIdRef.current;

    setLoadingEntries((previous) => [
      ...previous,
      {
        id: nextId,
        title: options.title,
        description: options.description
      }
    ]);

    return () => {
      setLoadingEntries((previous) =>
        previous.filter((entry) => entry.id !== nextId)
      );
    };
  }, []);

  const withLoading = useCallback(
    async <T,>(options: LoadingOptions, task: () => Promise<T>) => {
      const hideLoading = showLoading(options);

      try {
        return await task();
      } finally {
        hideLoading();
      }
    },
    [showLoading]
  );

  const contextValue = useMemo<FeedbackContextValue>(
    () => ({
      showAlert,
      dismissAlert,
      confirm,
      showLoading,
      withLoading
    }),
    [confirm, dismissAlert, showAlert, showLoading, withLoading]
  );

  const activeLoadingEntry = loadingEntries[loadingEntries.length - 1] ?? null;
  const alertTone = alertState ? getAlertTone(alertState.variant) : null;

  return (
    <FeedbackContext.Provider value={contextValue}>
      {children}

      {activeLoadingEntry ? (
        <ModalSurface className="max-w-md">
          <div className="flex flex-col items-center gap-4 py-4 text-center">
            <div className="h-14 w-14 animate-spin rounded-full border-[3px] border-brand-primary/15 border-t-brand-primary" />
            <div className="grid gap-1">
              <h2 className="text-2xl font-semibold text-ink">
                {activeLoadingEntry.title}
              </h2>
              {activeLoadingEntry.description ? (
                <p className="text-sm text-white/92">
                  {activeLoadingEntry.description}
                </p>
              ) : null}
            </div>
          </div>
        </ModalSurface>
      ) : null}

      {alertState && alertTone ? (
        <ModalSurface className="max-w-xl">
          <div className="grid gap-5">
            <div className="flex items-start gap-4">
              <div
                className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-[1.35rem] ${alertTone.iconClass}`}
              >
                <span className="material-symbols-rounded text-[28px]">
                  {alertTone.icon}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-white">
                  Notificacion
                </p>
                <h2 className="mt-2 text-2xl font-semibold text-ink">
                  {alertState.title}
                </h2>
                {alertState.description ? (
                  <p className="mt-2 text-sm leading-6 text-ink/78">
                    {alertState.description}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={dismissAlert}
                className={`rounded-2xl px-5 py-3 text-sm font-semibold transition ${alertTone.buttonClass}`}
              >
                Entendido
              </button>
            </div>
          </div>
        </ModalSurface>
      ) : null}

      {confirmState ? (
        <ModalSurface className="max-w-xl">
          <div className="grid gap-5">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[1.35rem] bg-brand-primary/10 text-brand-primary">
                <span className="material-symbols-rounded text-[28px]">help</span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand-gray">
                  Confirmacion
                </p>
                <h2 className="mt-2 text-2xl font-semibold text-ink">
                  {confirmState.title}
                </h2>
                {confirmState.description ? (
                  <p className="mt-2 text-sm leading-6 text-ink/78">
                    {confirmState.description}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  confirmState.resolve(false);
                  setConfirmState(null);
                }}
                className="rounded-2xl border border-black/10 px-5 py-3 text-sm font-semibold text-ink transition hover:bg-black/5"
              >
                {confirmState.cancelLabel}
              </button>
              <button
                type="button"
                onClick={() => {
                  confirmState.resolve(true);
                  setConfirmState(null);
                }}
                className={`rounded-2xl px-5 py-3 text-sm font-semibold transition ${getConfirmButtonClass(confirmState.variant)}`}
              >
                {confirmState.confirmLabel}
              </button>
            </div>
          </div>
        </ModalSurface>
      ) : null}
    </FeedbackContext.Provider>
  );
}

export function useFeedback() {
  const context = useContext(FeedbackContext);

  if (!context) {
    throw new Error("useFeedback must be used within FeedbackProvider");
  }

  return context;
}
