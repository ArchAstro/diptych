/** One place for the site's URLs, so renamed routes are changed once. */
export const libraryUrl = (params: Record<string, string | undefined> = {}) => {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v) q.set(k, v);
  const s = q.toString();
  return s ? `/library?${s}` : "/library";
};
export const topicUrl = (slug: string) => libraryUrl({ topic: slug });
export const principleUrl = (id: string) => libraryUrl({ lens: "principle", principle: id });
export const patternUrl = (id: string) => `/p/${id}`;
export const guideUrl = (slug: string) => `/guides/${slug}`;
