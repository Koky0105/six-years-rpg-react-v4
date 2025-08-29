export type NPC = {
  id: string;
  year: number;
  name: string;
  x: number;
  y: number;
  title: string;
  date: string;
  place: string;
  details: string;
  tags?: string[];
};

export type Quiz = {
  question: string;
  options: string[];
  answerIndex: number;
  photoUrl?: string;
  hint?: string;
  where?: string;
};

export type DrawerStage = "closed" | "note" | "quiz";
