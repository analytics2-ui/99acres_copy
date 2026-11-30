export function formatPrice(n: number | null | undefined): string {
  if (n == null) return "";
  if (n >= 1e7) return `₹${+(n / 1e7).toFixed(2)} Cr`;
  if (n >= 1e5) return `₹${+(n / 1e5).toFixed(2)} L`;
  return `₹${n.toLocaleString("en-IN")}`;
}

export function priceRange(min: number, max: number | null): string {
  return max && max > min ? `${formatPrice(min)} – ${formatPrice(max)}` : formatPrice(min);
}
