/// <reference types="vite/client" />
declare module "virtual:research-index" {
  const docs: import("./lib/types").ResearchDoc[];
  export default docs;
}
