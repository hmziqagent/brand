export const double = (value: number): number => value * 2

export const first = <T>(items: readonly T[]): T | undefined => items[0]

export const names: readonly string[] = ["a", "b"]

/** @deprecated */
export const twice = double

export const url = "https://example.com/*not-a-comment*/"

export const load = (target: string) => import(/* @vite-ignore */ target)
