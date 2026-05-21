import { API_BASE_URL } from "@/lib/config";

export function buildBasicHeader(username: string, password: string) {
  return `Basic ${btoa(`${username}:${password}`)}`;
}

export async function apiFetch<T>(
  path: string,
  init?: RequestInit,
  authHeader?: string | null
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(authHeader ? { Authorization: authHeader } : {}),
        ...(init?.headers ?? {})
      }
    });
  } catch {
    throw new Error(
      `No se pudo conectar con el servidor (${API_BASE_URL}). ` +
        "Verifica que el backend esté en ejecución y que NEXT_PUBLIC_API_BASE_URL sea correcto."
    );
  }

  if (!response.ok) {
    let detail = `HTTP ${response.status}`;
    try {
      const data = (await response.json()) as { detail?: unknown };
      if (typeof data.detail === "string") {
        detail = data.detail;
      } else if (Array.isArray(data.detail)) {
        detail = data.detail
          .map((entry) => {
            if (typeof entry === "object" && entry !== null && "msg" in entry) {
              return String((entry as { msg: string }).msg);
            }
            return String(entry);
          })
          .join(". ");
      }
    } catch {
      // ignore non-json response
    }
    throw new Error(detail);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}
