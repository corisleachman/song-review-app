// The application owner: sees the signup directory and receives new-account
// alerts (B06). Kept in one place so the page gate and the alert agree.
export const APP_OWNER_EMAIL = 'corisleachman@googlemail.com';

export function isAppOwner(user: { email: string | null; emailConfirmed?: boolean } | null | undefined) {
  return Boolean(user?.emailConfirmed) && user?.email?.trim().toLowerCase() === APP_OWNER_EMAIL;
}
