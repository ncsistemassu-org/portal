type NetworkInformation = { saveData?: boolean; effectiveType?: string };

/**
 * True when we should not spend bandwidth on decorative video:
 * the visitor enabled data saver or is on a 2G-class connection.
 */
export function prefersLightMedia(): boolean {
  if (typeof navigator === "undefined") return false;

  const connection = (navigator as Navigator & { connection?: NetworkInformation }).connection;
  if (!connection) return false;

  return Boolean(connection.saveData) || /(^|-)2g$/.test(connection.effectiveType ?? "");
}
