export type XPost = {
  id: string;
  name: string;
  handle: string;
  /** Date in UTC. */
  date: string;
  /** Exact text from X. "[…]" shows a cut. */
  text: string;
  /** Like count from X on Dec 29, 2026. "see it on x" gets the current count. */
  likes: number;
  /** Avatar color. We draw initials instead of copying profile pictures. */
  hue: number;
};

/** Few on purpose. People who do the research, in their own words. */
export const xPosts: XPost[] = [
  {
    id: "904807765931024384",
    name: "Andrej Karpathy",
    handle: "karpathy",
    date: "Sep 4, 2017",
    text: "Ideally never absorb information without predicting it first. Then you can update both 1) your knowledge but also 2) your generative model.",
    likes: 3381,
    hue: 210,
  },
  {
    id: "1875603249472139576",
    name: "Sam Altman",
    handle: "sama",
    date: "Jan 4, 2025",
    text: "i always wanted to write a six-word story. here it is:\n___\n\nnear the singularity; unclear which side.",
    likes: 24227,
    hue: 150,
  },
  {
    id: "893576281375219712",
    name: "Andrej Karpathy",
    handle: "karpathy",
    date: "Aug 4, 2017",
    text: "Gradient descent can write code better than you. I'm sorry.",
    likes: 15512,
    hue: 210,
  },
  {
    id: "1710462485411561808",
    name: "Ilya Sutskever",
    handle: "ilyasut",
    date: "Oct 7, 2023",
    text: "if you value intelligence above all other human qualities, you’re gonna have a bad time",
    likes: 25497,
    hue: 265,
  },
  {
    id: "1504975036037406722",
    name: "Andrej Karpathy",
    handle: "karpathy",
    date: "Mar 19, 2022",
    text: "I don’t think a regular person appreciates how insane it is that computers work. I propose we stare at each other mind-blown for about 1 hour/day, in small groups in circles around a chip on a pedestal, appreciating that we can coerce physics to process information like that.",
    likes: 6265,
    hue: 210,
  },
  {
    id: "1491554478243258368",
    name: "Ilya Sutskever",
    handle: "ilyasut",
    date: "Feb 9, 2022",
    text: "it may be that today's large neural networks are slightly conscious",
    likes: 3961,
    hue: 265,
  },
];

export const xUrl = (p: XPost) => `https://x.com/${p.handle}/status/${p.id}`;
