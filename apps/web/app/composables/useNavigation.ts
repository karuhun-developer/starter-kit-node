import { LayoutDashboard, ShieldCheck, User, Users } from "@lucide/vue";
import type { Component } from "vue";

export type NavItem = {
  label: string;
  to: string;
  icon: Component;
  description: string;
  keywords: string[];
  requiresSuperadmin?: boolean;
};

export type NavGroup = {
  label: string;
  items: NavItem[];
};

const WORKSPACE_ITEMS: NavItem[] = [
  {
    label: "Dashboard",
    to: "/",
    icon: LayoutDashboard,
    description: "Ringkasan aktivitas, pengguna, dan antrean job.",
    keywords: ["dashboard", "beranda", "home", "statistik", "aktivitas"],
  },
];

const SETTINGS_ITEMS: NavItem[] = [
  {
    label: "Pengguna",
    to: "/settings/users",
    icon: Users,
    description: "Kelola akun, peran, dan status akses.",
    keywords: ["pengguna", "users", "akun", "anggota", "status"],
    requiresSuperadmin: true,
  },
  {
    label: "Peran",
    to: "/settings/roles",
    icon: ShieldCheck,
    description: "Atur daftar peran dan lihat jumlah penggunanya.",
    keywords: ["peran", "role", "roles", "akses", "superadmin"],
    requiresSuperadmin: true,
  },
  {
    label: "Profil",
    to: "/settings/profile",
    icon: User,
    description: "Ubah nama, email, dan password akun sendiri.",
    keywords: ["profil", "profile", "akun", "password", "email", "nama"],
  },
];

export function useNavigation() {
  const auth = useAuth();
  const isSuperadmin = computed(() => auth.user.value?.role === "superadmin");

  const workspace = computed(() => WORKSPACE_ITEMS);
  const settings = computed(() =>
    SETTINGS_ITEMS.filter((item) => !item.requiresSuperadmin || isSuperadmin.value),
  );
  const groups = computed<NavGroup[]>(() => [
    { label: "Ruang kerja", items: workspace.value },
    { label: "Pengaturan", items: settings.value },
  ]);
  const all = computed(() => groups.value.flatMap((group) => group.items));

  return { workspace, settings, groups, all, isSuperadmin };
}
