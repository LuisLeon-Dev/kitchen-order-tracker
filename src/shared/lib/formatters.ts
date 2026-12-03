const usdFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Formatea un monto numérico a dólares estadounidenses ($ USD).
 */
export function formatCurrency(amount: number): string {
  return usdFormatter.format(amount);
}

/**
 * Formatea el correlativo de pedido por jornada (ej. 1 -> #001).
 */
export function formatOrderNumber(orderNumber: number): string {
  return `#${String(orderNumber).padStart(3, "0")}`;
}

const TIME_ZONE = "America/El_Salvador";

/**
 * Formatea una fecha/hora a hora local legible (ej. 02:35 p. m.).
 * Normaliza espacios no separables de ICU para evitar hydration mismatch entre SSR y navegador.
 */
export function formatTime(dateInput: string | Date): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  return new Intl.DateTimeFormat("es-SV", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: TIME_ZONE,
  })
    .format(date)
    .replace(/[\u00a0\u202f]/g, " ");
}

/**
 * Formatea una fecha a formato legible (ej. 3 dic 2026).
 */
export function formatDate(dateInput: string | Date): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  return new Intl.DateTimeFormat("es-SV", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: TIME_ZONE,
  })
    .format(date)
    .replace(/[\u00a0\u202f]/g, " ");
}
