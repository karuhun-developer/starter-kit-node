import type { PublicRole } from "@app/shared/browser";

type RolesResponse = { data: PublicRole[] };

export function useRoles() {
  const roles = useState<PublicRole[]>("roles.list", () => []);
  const loaded = useState<boolean>("roles.loaded", () => false);
  const pending = useState<boolean>("roles.pending", () => false);
  const api = useApi();

  async function fetchRoles(force = false): Promise<PublicRole[]> {
    if (loaded.value && !force) return roles.value;

    pending.value = true;
    try {
      const response = await api.fetchApi<RolesResponse>("/api/roles?limit=100");
      roles.value = response.data;
      loaded.value = true;
      return roles.value;
    } catch {
      return roles.value;
    } finally {
      pending.value = false;
    }
  }

  function roleName(id: string): string {
    const fallback: Record<string, string> = { superadmin: "Superadmin", user: "User" };
    return roles.value.find((role) => role.id === id)?.name ?? fallback[id] ?? id;
  }

  function options(): Array<{ value: string; label: string }> {
    return roles.value.map((role) => ({ value: role.id, label: role.name }));
  }

  function isSuperadmin(id: string | undefined): boolean {
    return id === "superadmin";
  }

  return { roles, loaded, pending, fetchRoles, roleName, options, isSuperadmin };
}
