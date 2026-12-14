/** Accept local public assets and absolute web image URLs for service artwork. */
export function canRenderImageUrl(value: string | null | undefined): value is string {
  if (!value) return false;
  return /^https?:\/\//i.test(value) || value.startsWith("/");
}
