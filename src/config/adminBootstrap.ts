export const BOOTSTRAP_ADMIN_EMAIL = "orimoyal@gmail.com";

export function isBootstrapAdminEmail(email: string | null | undefined): boolean {
  return email?.trim().toLowerCase() === BOOTSTRAP_ADMIN_EMAIL;
}
