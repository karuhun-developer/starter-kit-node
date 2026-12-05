type FetchOptions = Parameters<typeof $fetch>[1];

export function apiErrorMessage(error: unknown): string {
  if (typeof error === "object" && error !== null) {
    const data = (error as { data?: { error?: { message?: string } } }).data;
    if (data?.error?.message) return data.error.message;

    const message = (error as { message?: string }).message;
    if (message && !message.includes("fetch")) return message;
  }
  return "Tidak bisa menghubungi server. Periksa koneksi lalu coba lagi.";
}

export function useApi() {
  const config = useRuntimeConfig();
  const request = useRequestFetch();
  const cookie = import.meta.server ? useRequestHeaders(["cookie"]).cookie : undefined;

  async function fetchApi<T>(path: string, options: FetchOptions = {}): Promise<T> {
    if (import.meta.server) {
      return $fetch<T>(`${config.apiUrl}${path}`, {
        ...options,
        headers: {
          ...(cookie ? { cookie } : {}),
          ...(options?.headers as Record<string, string> | undefined),
        },
      });
    }

    return request<T>(path, options);
  }

  return { fetchApi };
}
