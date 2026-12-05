export type Platform = "desktop" | "ios" | "android" | "mobile-web" | "all";

export interface Side {
  title: string;
  description: string;
  why: string[];
}

export interface Approach {
  name: string;
  when: string;
  tradeoffs: string;
}

export interface Source {
  title: string;
  url: string;
}

export interface Scenario {
  id: string;
  category: string;
  title: string;
  platform: Platform;
  problem: string;
  bad: Side;
  good: Side;
  approaches: Approach[];
  principles: string[];
  sources: Source[];
}

export interface Principle {
  id: string;
  name: string;
  summary: string;
  category: string;
  source?: Source;
}

export interface Category {
  slug: string;
  name: string;
  blurb: string;
  index: string;
}

export interface ResearchDoc {
  slug: string;
  title: string;
  number: string;
  words: number;
}
