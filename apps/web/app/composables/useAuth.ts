import type { PublicUser } from "@app/shared/browser";

type MeResponse = { data: { user: PublicUser } };
type LoginResponse = { data: { user: PublicUser; expiresAt: string } };

export function useAuth() {
  const user = useState<PublicUser | null>("auth.user", () => null);
  const pending = useState<boolean>("auth.pending", () => false);
  const api = useApi();

  async function fetchMe(force = false): Promise<PublicUser | null> {
    if (user.value && !force) return user.value;

    pending.value = true;
    try {
      const response = await api.fetchApi<MeResponse>("/api/auth/me");
      user.value = response.data.user;
      return user.value;
    } catch {
      user.value = null;
      return null;
    } finally {
      pending.value = false;
    }
  }

  async function login(email: string, password: string): Promise<PublicUser> {
    const response = await api.fetchApi<LoginResponse>("/api/auth/login", {
      method: "POST",
      body: { email, password },
    });
    user.value = response.data.user;
    return response.data.user;
  }

  async function logout(): Promise<void> {
    try {
      await api.fetchApi("/api/auth/logout", { method: "POST" });
    } finally {
      user.value = null;
      await navigateTo("/login");
    }
  }

  return { user, pending, fetchMe, login, logout };
}
