import { apiFetch } from "@/lib/http";
import type {
  OnboardingItem,
  OnboardingItemPayload,
  OnboardingTemplate,
  OnboardingTemplatePayload,
  PlantillaItem,
  PlantillaItemPayload
} from "@/lib/types/onboarding-catalog";
import type { Page } from "@/lib/types/pagination";

type MaybePage<T> = Page<T> | T[] | { data?: T[]; results?: T[] };

function toPage<T>(response: MaybePage<T>): Page<T> {
  if (Array.isArray(response)) {
    return {
      items: response,
      total: response.length,
      page: 1,
      size: response.length,
      pages: 1
    };
  }

  const items =
    "items" in response && Array.isArray(response.items)
      ? response.items
      : "data" in response && Array.isArray(response.data)
        ? response.data
        : "results" in response && Array.isArray(response.results)
          ? response.results
          : [];

  return {
    items,
    total: "total" in response && typeof response.total === "number" ? response.total : items.length,
    page: "page" in response && typeof response.page === "number" ? response.page : 1,
    size: "size" in response && typeof response.size === "number" ? response.size : items.length,
    pages: "pages" in response && typeof response.pages === "number" ? response.pages : 1
  };
}

export function listItems(authHeader: string) {
  return apiFetch<MaybePage<OnboardingItem>>(
    "/api/items/",
    undefined,
    authHeader
  ).then(toPage);
}

export function createItem(authHeader: string, payload: OnboardingItemPayload) {
  return apiFetch<OnboardingItem>(
    "/api/items/",
    {
      method: "POST",
      body: JSON.stringify(payload)
    },
    authHeader
  );
}

export function updateItem(
  authHeader: string,
  itemId: number,
  payload: Partial<OnboardingItemPayload>
) {
  return apiFetch<OnboardingItem>(
    `/api/items/${itemId}`,
    {
      method: "PUT",
      body: JSON.stringify(payload)
    },
    authHeader
  );
}

export function deleteItem(authHeader: string, itemId: number) {
  return apiFetch<void>(
    `/api/items/${itemId}`,
    {
      method: "DELETE"
    },
    authHeader
  );
}

export function listTemplates(authHeader: string) {
  return apiFetch<MaybePage<OnboardingTemplate>>(
    "/api/plantillas-onboarding/",
    undefined,
    authHeader
  ).then(toPage);
}

export function createTemplate(
  authHeader: string,
  payload: OnboardingTemplatePayload
) {
  return apiFetch<OnboardingTemplate>(
    "/api/plantillas-onboarding/",
    {
      method: "POST",
      body: JSON.stringify(payload)
    },
    authHeader
  );
}

export function updateTemplate(
  authHeader: string,
  templateId: number,
  payload: Partial<OnboardingTemplatePayload>
) {
  return apiFetch<OnboardingTemplate>(
    `/api/plantillas-onboarding/${templateId}`,
    {
      method: "PUT",
      body: JSON.stringify(payload)
    },
    authHeader
  );
}

export function deleteTemplate(authHeader: string, templateId: number) {
  return apiFetch<void>(
    `/api/plantillas-onboarding/${templateId}`,
    {
      method: "DELETE"
    },
    authHeader
  );
}

export function addTemplateItem(
  authHeader: string,
  templateId: number,
  payload: PlantillaItemPayload
) {
  return apiFetch<PlantillaItem>(
    `/api/plantillas-onboarding/${templateId}/items`,
    {
      method: "POST",
      body: JSON.stringify(payload)
    },
    authHeader
  );
}

export function updateTemplateItem(
  authHeader: string,
  templateId: number,
  templateItemId: number,
  payload: Partial<PlantillaItemPayload>
) {
  return apiFetch<PlantillaItem>(
    `/api/plantillas-onboarding/${templateId}/items/${templateItemId}`,
    {
      method: "PUT",
      body: JSON.stringify(payload)
    },
    authHeader
  );
}

export function deleteTemplateItem(
  authHeader: string,
  templateId: number,
  templateItemId: number
) {
  return apiFetch<void>(
    `/api/plantillas-onboarding/${templateId}/items/${templateItemId}`,
    {
      method: "DELETE"
    },
    authHeader
  );
}
