export function usernameCredentials(value) {
  const username = value.trim();
  if (!/^[a-z0-9_]{3,24}$/i.test(username)) return null;

  // Supabase Auth uses an internal address for password accounts.
  const projectHost = new URL(import.meta.env.VITE_SUPABASE_URL).hostname;
  return { username, email: `clutch-user-${username.toLowerCase()}@${projectHost}` };
}
