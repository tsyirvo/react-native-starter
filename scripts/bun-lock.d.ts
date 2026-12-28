declare module '*/bun.lock' {
  interface Workspace {
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
    name: string;
  }

  const lock: {
    packages: Record<string, [string, ...unknown[]]>;
    workspaces: Record<string, Workspace>;
  };
  export default lock;
}
