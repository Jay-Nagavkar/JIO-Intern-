export type NoteTag = "Architecture" | "Hooks" | "Performance" | "Debugging";

export type TagFilter = "All" | NoteTag;

export interface EngineeringNote {
  readonly id: string;
  readonly title: string;
  readonly content: string;
  readonly tag: NoteTag;
  readonly updatedAt: string;
}