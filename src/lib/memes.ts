export type Caption = {
  text: string;
  /** Box in percent of the picture: left, top, width, height. */
  box: [number, number, number, number];
  /** "pop" is white with a black outline. "ink" is black on a blank area. */
  look: "pop" | "ink";
  /** Text height in percent of the picture width. */
  size?: number;
};

export type Meme = { id: string; name: string; w: number; h: number; page: string; captions: Caption[] };

/** Templates in /public/memes. "page" is the entry on Know Your Meme. A new one must beat the worst one here. */
export const memes: Meme[] = [
  { id: "monkey-puppet", name: "Monkey Puppet", w: 760, h: 632, page: "awkward-look-monkey-puppet", captions: [
    { text: "when they ask how i picked the random seed", box: [3, 2, 94, 30], look: "ink", size: 7 },
  ] },
  { id: "grus-plan", name: "Gru’s Plan", w: 700, h: 449, page: "grus-plan", captions: [
    { text: "find a bug in the training code", box: [29, 9, 18, 34], look: "ink", size: 3.5 },
    { text: "fix the bug", box: [79, 9, 18, 34], look: "ink", size: 3.5 },
    { text: "the results get worse", box: [29, 59, 18, 34], look: "ink", size: 3.5 },
    { text: "the results get worse", box: [79, 59, 18, 34], look: "ink", size: 3.5 },
  ] },
  { id: "this-is-fine", name: "This Is Fine", w: 580, h: 282, page: "this-is-fine", captions: [
    { text: "loss: nan", box: [1, 78, 48, 20], look: "pop", size: 7 },
  ] },
  { id: "anakin-padme", name: "Anakin and Padmé", w: 760, h: 760, page: "for-the-better-right", captions: [
    { text: "99% on the test set", box: [1, 34, 48, 15], look: "pop", size: 4.6 },
    { text: "which it had never seen, right?", box: [51, 34, 48, 15], look: "pop", size: 4.6 },
    { text: "never seen, right?", box: [51, 84, 48, 15], look: "pop", size: 4.6 },
  ] },
  { id: "surprised-pikachu", name: "Surprised Pikachu", w: 760, h: 760, page: "surprised-pikachu", captions: [
    { text: "me: rewards it for sounding right\nit: sounds right\nme:", box: [3, 2, 94, 36], look: "ink", size: 5.8 },
  ] },
  { id: "always-has-been", name: "Always Has Been", w: 760, h: 428, page: "wait-its-all-ohio-always-has-been", captions: [
    { text: "wait, it’s just guessing the next word?", box: [20, 2, 52, 28], look: "pop", size: 4.8 },
    { text: "always has been", box: [58, 84, 41, 14], look: "pop", size: 4.8 },
  ] },
];
