export interface GateItem {
  readonly id: string;
  readonly label: string;
  readonly category: "TypeScript" | "Accessibility" | "Testing" | "Git";
  readonly completed: boolean;
}