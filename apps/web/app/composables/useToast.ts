export type ToastVariant = "default" | "success" | "destructive";

export type ToastMessage = {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
};

let counter = 0;

export function useToast() {
  const toasts = useState<ToastMessage[]>("toasts", () => []);

  function dismiss(id: string): void {
    toasts.value = toasts.value.filter((toast) => toast.id !== id);
  }

  function push(input: Omit<ToastMessage, "id" | "variant"> & { variant?: ToastVariant }): string {
    counter += 1;
    const id = `toast_${Date.now()}_${counter}`;
    toasts.value = [...toasts.value, { ...input, id, variant: input.variant ?? "default" }];

    if (import.meta.client) {
      window.setTimeout(() => dismiss(id), 5000);
    }
    return id;
  }

  function success(title: string, description?: string): string {
    return push({ title, description, variant: "success" });
  }

  function error(title: string, description?: string): string {
    return push({ title, description, variant: "destructive" });
  }

  return { toasts, push, success, error, dismiss };
}
