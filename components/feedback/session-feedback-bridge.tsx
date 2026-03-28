"use client";

import { useEffect } from "react";

import { useAuthSessionContext } from "@/providers/auth-session-provider";
import { useFeedback } from "@/providers/feedback-provider";

export function SessionFeedbackBridge() {
  const session = useAuthSessionContext();
  const feedback = useFeedback();

  useEffect(() => {
    if (!session.loading) return;

    return feedback.showLoading({
      title: "Procesando solicitud",
      description: "Estamos actualizando la informacion de tu sesion."
    });
  }, [feedback, session.loading]);

  useEffect(() => {
    if (!session.notice) return;

    feedback.showAlert({
      variant: "success",
      title: "Operacion completada",
      description: session.notice,
      autoCloseMs: 3200
    });
    session.setNotice(null);
  }, [feedback, session.notice, session.setNotice]);

  useEffect(() => {
    if (!session.error) return;

    feedback.showAlert({
      variant: "error",
      title: "Ocurrio un problema",
      description: session.error
    });
    session.setError(null);
  }, [feedback, session.error, session.setError]);

  return null;
}
