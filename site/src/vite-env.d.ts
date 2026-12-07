/// <reference types="vite/client" />
declare module "virtual:research-index" {
  const docs: import("./lib/types").ResearchDoc[];
  export default docs;
}

declare module "virtual:skills-index" {
  const skills: { name: string; description: string }[];
  export default skills;
}
