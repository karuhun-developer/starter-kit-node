export type ThemeMode = "light" | "dark";

const THEME_COOKIE = "tg_theme";

export function useTheme() {
  const cookie = useCookie<ThemeMode>(THEME_COOKIE, {
    default: () => "light",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 365,
  });

  const mode = useState<ThemeMode>("theme.mode", () =>
    cookie.value === "dark" ? "dark" : "light",
  );

  function setMode(next: ThemeMode): void {
    mode.value = next;
    cookie.value = next;
  }

  function toggle(): void {
    setMode(mode.value === "dark" ? "light" : "dark");
  }

  const isDark = computed(() => mode.value === "dark");

  return { mode, isDark, setMode, toggle };
}
