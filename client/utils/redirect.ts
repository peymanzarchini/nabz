export function getLoginRedirectUrl(): string {
  if (typeof window === "undefined") return "/login";
  const currentPath = window.location.pathname + window.location.search;
  return `/login?redirect=${encodeURIComponent(currentPath)}`;
}

export function getSafeRedirectUrl(redirectParam: string | null): string {
  if (
    redirectParam &&
    redirectParam.startsWith("/") &&
    !redirectParam.startsWith("/login") &&
    !redirectParam.startsWith("/register")
  ) {
    return redirectParam;
  }
  return "/";
}
