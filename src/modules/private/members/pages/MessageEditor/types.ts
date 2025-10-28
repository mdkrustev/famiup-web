export type HandleMention = (handlers: {
  onSearch: (callback: (query: string) => void) => void;
  onClose: (callback: () => void) => void;
  onActionKey: (callback: (query: string) => void) => void
}) => void;

export type Mentions = { name: string, id: string };

export type InsertMention = (name: string, id: string) => void;
export type InsertAllMentions = (mentions: Mentions[]) => void

export type SelectMention = (insertMention: InsertMention) => void
export type SelectAllMentions = (insertAllMentions: InsertAllMentions) => void


export type ActiveTabs = { b: boolean; i: boolean; u: boolean };

export type Tag = "b" | "i" | "u";

export type TabButtons = { tag: Tag; label: React.ReactNode };