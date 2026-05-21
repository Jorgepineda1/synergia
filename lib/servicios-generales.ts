export function isServiciosGeneralesAreaName(name: string | null | undefined) {
  if (!name) return false;
  const normalized = name.trim().toLowerCase();
  return normalized.includes("servicios") && normalized.includes("general");
}

export function userWorksInServiciosGenerales(
  currentUser: {
    area?: { name: string } | null;
    cargo?: { area?: { name: string } | null } | null;
  } | null
) {
  if (!currentUser) return false;
  if (isServiciosGeneralesAreaName(currentUser.area?.name)) return true;
  return isServiciosGeneralesAreaName(currentUser.cargo?.area?.name);
}
