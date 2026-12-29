export type XPost = {
  id: string;
  name: string;
  handle: string;
  /** Date in UTC. */
  date: string;
  /** Exact text from X. "[…]" shows a cut. */
  text: string;
  /** Like count from X on Dec 29, 2026. "Show live" gets the current count. */
  likes: number;
  /** Avatar color. We draw initials instead of copying profile pictures. */
  hue: number;
};

export const xPosts: XPost[] = [
  {
    id: "384408932061417472",
    name: "wint",
    handle: "dril",
    date: "Sep 29, 2013",
    text: "Food $200\nData $150\nRent $800\nCandles $3,600\nUtility $150\nsomeone who is good at the economy please help me budget this. my family is dying",
    likes: 117105,
    hue: 20,
  },
  {
    id: "1617979122625712128",
    name: "Andrej Karpathy",
    handle: "karpathy",
    date: "Jan 24, 2023",
    text: "The hottest new programming language is English",
    likes: 72698,
    hue: 210,
  },
  {
    id: "1519480761749016577",
    name: "Elon Musk",
    handle: "elonmusk",
    date: "Apr 28, 2022",
    text: "Next I’m buying Coca-Cola to put the cocaine back in",
    likes: 4158678,
    hue: 355,
  },
  {
    id: "474971393852182528",
    name: "CIA",
    handle: "CIA",
    date: "Jun 6, 2014",
    text: "We can neither confirm nor deny that this is our first tweet.",
    likes: 191490,
    hue: 225,
  },
  {
    id: "1060067235316809729",
    name: "I Am Devloper",
    handle: "iamdevloper",
    date: "Nov 7, 2018",
    text: "Remember, a few hours of trial and error can save you several minutes of looking at the README.",
    likes: 16958,
    hue: 170,
  },
  {
    id: "232348380431544320",
    name: "Curiosity Rover",
    handle: "MarsCuriosity",
    date: "Aug 6, 2012",
    text: "I'm safely on the surface of Mars. GALE CRATER I AM IN YOU!!! #MSL",
    likes: 10080,
    hue: 12,
  },
  {
    id: "1886192184808149383",
    name: "Andrej Karpathy",
    handle: "karpathy",
    date: "Feb 2, 2025",
    text: "There's a new kind of coding I call \"vibe coding\", where you fully give in to the vibes, embrace exponentials, and forget that the code even exists. […]",
    likes: 38114,
    hue: 210,
  },
  {
    id: "849813577770778624",
    name: "Carter Wilkerson",
    handle: "carterjwm",
    date: "Apr 6, 2017",
    text: "HELP ME PLEASE. A MAN NEEDS HIS NUGGS […]",
    likes: 1125778,
    hue: 5,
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
    id: "205052027259195393",
    name: "wint",
    handle: "dril",
    date: "May 22, 2012",
    text: "IF THE ZOO BANS ME FOR HOLLERING AT THE ANIMALS I WILL FACE GOD AND WALK BACKWARDS INTO HELL",
    likes: 71359,
    hue: 20,
  },
  {
    id: "440322224407314432",
    name: "The Ellen Show",
    handle: "TheEllenShow",
    date: "Mar 3, 2014",
    text: "If only Bradley's arm was longer. Best photo ever. #oscars […]",
    likes: 1887161,
    hue: 190,
  },
  {
    id: "1773679197631701238",
    name: "Joanna Maciejewska",
    handle: "AuthorJMac",
    date: "Mar 29, 2024",
    text: "You know what the biggest problem with pushing all-things-AI is? Wrong direction.\nI want AI to do my laundry and dishes so that I can do art and writing, not for AI to do my art and writing so that I can do my laundry and dishes.",
    likes: 91389,
    hue: 285,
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
  {
    id: "1599668808285028353",
    name: "Sam Altman",
    handle: "sama",
    date: "Dec 5, 2022",
    text: "ChatGPT launched on wednesday. today it crossed 1 million users!",
    likes: 46915,
    hue: 150,
  },
  {
    id: "1585841080431321088",
    name: "Elon Musk",
    handle: "elonmusk",
    date: "Oct 28, 2022",
    text: "the bird is freed",
    likes: 2152451,
    hue: 355,
  },
  {
    id: "1935533422589399127",
    name: "tobi lutke",
    handle: "tobi",
    date: "Jun 19, 2025",
    text: "I really like the term “context engineering” over prompt engineering. \n\nIt describes the core skill better: the art of providing all the context for the task to be plausibly solvable by the LLM.",
    likes: 8577,
    hue: 100,
  },
  {
    id: "218439593240956928",
    name: "Horse ebooks",
    handle: "Horse_ebooks",
    date: "Jun 28, 2012",
    text: "Everything happens so much",
    likes: 97871,
    hue: 35,
  },
  {
    id: "20",
    name: "jack",
    handle: "jack",
    date: "Mar 21, 2006",
    text: "just setting up my twttr",
    likes: 324305,
    hue: 240,
  },
];

export const xUrl = (p: XPost) => `https://x.com/${p.handle}/status/${p.id}`;
