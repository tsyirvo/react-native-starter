export type UnionFromArray<T extends readonly string[]> = {
  [K in T[number]]: K;
}[T[number]];
