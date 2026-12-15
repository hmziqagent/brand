import { toast, type ExternalToast } from "svelte-sonner";

type PromiseMessages<T> = {
  loading: string;
  success: string | ((value: T) => string);
  error: string | ((error: unknown) => string);
};

export const notify = {
  success: (message: string, data?: ExternalToast) => toast.success(message, data),
  error: (message: string, data?: ExternalToast) => toast.error(message, data),
  info: (message: string, data?: ExternalToast) => toast.info(message, data),
  promise: <T>(promise: Promise<T>, messages: PromiseMessages<T> & ExternalToast) => toast.promise(promise, messages),
};
