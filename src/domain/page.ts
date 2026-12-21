export interface Page<T> {
  items: T[];
  totalCount: number;
  totalPages: number;
}

export function emptyPage<T>(): Page<T> {
  return { items: [], totalCount: 0, totalPages: 0 };
}
