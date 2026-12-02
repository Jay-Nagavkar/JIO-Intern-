export function filterItems<T>(
  items: readonly T[],
  predicate: (item: T) => boolean
): T[] {
  return items.filter(predicate);
}

export function sortByProperty<T, K extends keyof T>(
  items: readonly T[],
  key: K
): T[] {
  return [...items].sort((a, b) => {
    const first = a[key];
    const second = b[key];

    if (typeof first === "number" && typeof second === "number") {
      return first - second;
    }

    return String(first).localeCompare(String(second));
  });
}

export function sumProperty<T>(
  items: readonly T[],
  selector: (item: T) => number
): number {
  return items.reduce((total, item) => total + selector(item), 0);
}