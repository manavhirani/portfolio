export type XPost = {
  id: string;
  name: string;
  handle: string;
  date: string;
  text: string;
  /** Avatar colour. We draw initials instead of copying profile pictures. */
  hue: number;
};

/** Real posts. Each id opens the original on X. */
export const xPosts: XPost[] = [
  {
    id: "1617979122625712128",
    name: "Andrej Karpathy",
    handle: "karpathy",
    date: "Jan 24, 2023",
    text: "The hottest new programming language is English",
    hue: 210,
  },
  {
    id: "384408932061417472",
    name: "wint",
    handle: "dril",
    date: "Sep 29, 2013",
    text: "Food $200\nData $150\nRent $800\nCandles $3,600\nUtility $150\nsomeone who is good at the economy please help me budget this. my family is dying",
    hue: 20,
  },
  {
    id: "1886192184808149383",
    name: "Andrej Karpathy",
    handle: "karpathy",
    date: "Feb 2, 2025",
    text: "There's a new kind of coding I call \"vibe coding\", where you fully give in to the vibes, embrace exponentials, and forget that the code even exists. […]",
    hue: 210,
  },
  {
    id: "1875603249472139576",
    name: "Sam Altman",
    handle: "sama",
    date: "Jan 4, 2025",
    text: "i always wanted to write a six-word story. here it is:\n___\nnear the singularity; unclear which side.",
    hue: 150,
  },
  {
    id: "1519480761749016577",
    name: "Elon Musk",
    handle: "elonmusk",
    date: "Apr 27, 2022",
    text: "Next I’m buying Coca-Cola to put the cocaine back in",
    hue: 355,
  },
  {
    id: "1773679197631701238",
    name: "Joanna Maciejewska",
    handle: "AuthorJMac",
    date: "Mar 29, 2024",
    text: "[…] I want AI to do my laundry and dishes so that I can do art and writing, not for AI to do my art and writing so that I can do my laundry and dishes.",
    hue: 285,
  },
  {
    id: "1935533422589399127",
    name: "tobi lutke",
    handle: "tobi",
    date: "Jun 18, 2025",
    text: "I really like the term “context engineering” over prompt engineering. […]",
    hue: 100,
  },
  {
    id: "218439593240956928",
    name: "Horse ebooks",
    handle: "Horse_ebooks",
    date: "Jun 28, 2012",
    text: "Everything happens so much",
    hue: 35,
  },
  {
    id: "1585841080431321088",
    name: "Elon Musk",
    handle: "elonmusk",
    date: "Oct 27, 2022",
    text: "the bird is freed",
    hue: 355,
  },
  {
    id: "20",
    name: "jack",
    handle: "jack",
    date: "Mar 21, 2006",
    text: "just setting up my twttr",
    hue: 240,
  },
];

export const xUrl = (p: XPost) => `https://x.com/${p.handle}/status/${p.id}`;
