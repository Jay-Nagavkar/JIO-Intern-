import type { Identifiable } from "./models.ts";

export class Repository<T extends Identifiable> {
  private items: T[];

  constructor(initialItems: readonly T[] = []) {
    this.items = [...initialItems];
  }

  public getAll(): readonly T[] {
    return [...this.items];
  }

  public findById(id: number): T | undefined {
    return this.items.find(item => item.id === id);
  }

  public add(item: T): void {
    this.items = [item, ...this.items];
  }

  public removeById(id: number): boolean {
    const previousLength = this.items.length;
    this.items = this.items.filter(item => item.id !== id);
    return this.items.length < previousLength;
  }

  public getNextId(): number {
    if (this.items.length === 0) return 1;
    return Math.max(...this.items.map(item => item.id)) + 1;
  }
}