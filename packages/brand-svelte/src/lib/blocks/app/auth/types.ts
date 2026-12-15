export type { FormResult, PasswordRule } from "@hmziqrs/brand-core/data";
import type { Snippet } from "svelte";
import type { AuthProvider } from "@hmziqrs/brand-core/data";

export type Provider = AuthProvider & {
  icon: Snippet | { path: string };
  onclick?: (event: MouseEvent) => void;
};
