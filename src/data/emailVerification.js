const allowed = new Set(["/dashboard", "/connect-store", "/inventory", "/recommendations", "/settings", "/upload"]);

export function safeVerificationNext(next) {
  if (allowed.has(next)) return next;
  if (/^\/signup\?plan=(pro|pro-plus|business|trial)$/.test(next ?? "")) return next;
  return "/connect-store";
}

export function verificationPath(next) {
  return "/verify-email?" + new URLSearchParams({ next: safeVerificationNext(next) });
}
