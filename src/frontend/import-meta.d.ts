/** import.meta.glob, supported by both Turbopack and Vite (tests) */
interface ImportMeta {
  glob(pattern: string, options?: { eager?: boolean; import?: string }): Record<string, unknown>;
}
