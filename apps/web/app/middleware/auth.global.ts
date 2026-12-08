export default defineNuxtRouteMiddleware(async (to) => {
  const auth = useAuth();

  if (!auth.user.value) {
    await auth.fetchMe();
  }

  const isLoginPage = to.path === "/login";

  if (isLoginPage && auth.user.value) {
    return navigateTo("/");
  }

  if (!isLoginPage && !auth.user.value) {
    const redirect = to.fullPath === "/" ? undefined : to.fullPath;
    return navigateTo({ path: "/login", query: redirect ? { redirect } : {} });
  }

  const requiresSuperadmin = to.meta.requiresAdmin || to.meta.requiresSuperadmin;
  if (requiresSuperadmin && auth.user.value?.role !== "superadmin") {
    return navigateTo("/");
  }
});
