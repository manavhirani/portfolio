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

/** Classic templates in /public/memes. "page" is the entry on Know Your Meme. */
export const memes: Meme[] = [
  { id: "drakeposting", name: "Drakeposting", w: 760, h: 760, page: "drakeposting", captions: [
    { text: "Sleeping", box: [51, 0, 48, 50], look: "ink", size: 8 },
    { text: "“I will build one small feature”", box: [51, 50, 48, 50], look: "ink", size: 7 },
  ] },
  { id: "this-is-fine", name: "This Is Fine", w: 580, h: 282, page: "this-is-fine", captions: [
    { text: "me, one minute after the demo starts", box: [1, 76, 48, 22], look: "pop", size: 5 },
  ] },
  { id: "distracted-boyfriend", name: "Distracted Boyfriend", w: 760, h: 507, page: "distracted-boyfriend", captions: [
    { text: "a new idea at 2 a.m.", box: [12, 66, 32, 30], look: "pop", size: 5.4 },
    { text: "me", box: [48, 46, 22, 14], look: "pop", size: 7 },
    { text: "the idea from 1 a.m.", box: [72, 62, 27, 32], look: "pop", size: 5.4 },
  ] },
  { id: "one-does-not-simply", name: "One Does Not Simply", w: 568, h: 335, page: "one-does-not-simply-walk-into-mordor", captions: [
    { text: "One does not simply", box: [2, 2, 96, 18], look: "pop", size: 8 },
    { text: "build “just a quick prototype”", box: [2, 80, 96, 18], look: "pop", size: 6.6 },
  ] },
  { id: "always-has-been", name: "Always Has Been", w: 760, h: 428, page: "wait-its-all-ohio-always-has-been", captions: [
    { text: "Wait, it’s all just matrix multiplication?", box: [20, 2, 52, 28], look: "pop", size: 4.8 },
    { text: "Always has been", box: [58, 84, 41, 14], look: "pop", size: 4.8 },
  ] },
  { id: "daily-struggle-two-buttons", name: "Two Buttons", w: 595, h: 900, page: "daily-struggle-two-buttons", captions: [
    { text: "finish the project", box: [11, 10, 22, 10], look: "ink", size: 4.4 },
    { text: "start another", box: [42, 5, 22, 9], look: "ink", size: 4.4 },
  ] },
  { id: "surprised-pikachu", name: "Surprised Pikachu", w: 760, h: 760, page: "surprised-pikachu", captions: [
    { text: "Me: builds a robot that can think. The robot: thinks. Me:", box: [3, 2, 94, 36], look: "ink", size: 7.4 },
  ] },
  { id: "spider-man-pointing", name: "Spider-Man Pointing at Spider-Man", w: 760, h: 428, page: "spider-man-pointing-at-spider-man", captions: [
    { text: "AI that writes the text", box: [10, 82, 36, 17], look: "pop", size: 4.8 },
    { text: "AI that summarizes the text", box: [50, 82, 48, 17], look: "pop", size: 4.8 },
  ] },
  { id: "galaxy-brain", name: "Galaxy Brain", w: 642, h: 900, page: "galaxy-brain", captions: [
    { text: "Use a calculator", box: [1, 0, 47, 24], look: "ink", size: 6.6 },
    { text: "Write a program", box: [1, 25, 47, 25], look: "ink", size: 6.6 },
    { text: "Train a model", box: [1, 50, 47, 23], look: "ink", size: 6.6 },
    { text: "Ask the model to use a calculator", box: [1, 74, 47, 25], look: "ink", size: 6.6 },
  ] },
  { id: "woman-yelling-at-cat", name: "Woman Yelling at a Cat", w: 680, h: 438, page: "woman-yelling-at-a-cat", captions: [
    { text: "“You said it was finished!”", box: [1, 1, 48, 16], look: "ink", size: 4.6 },
    { text: "it was finished on my machine", box: [51, 1, 48, 16], look: "ink", size: 4.6 },
  ] },
  { id: "is-this-a-pigeon", name: "Is This a Pigeon?", w: 760, h: 682, page: "is-this-a-pigeon", captions: [
    { text: "me", box: [16, 30, 26, 12], look: "pop", size: 8 },
    { text: "any small problem", box: [64, 2, 35, 13], look: "pop", size: 5.6 },
    { text: "Is this a new project?", box: [2, 84, 96, 14], look: "pop", size: 8 },
  ] },
  { id: "grus-plan", name: "Gru’s Plan", w: 700, h: 449, page: "grus-plan", captions: [
    { text: "Build an assistant", box: [29, 9, 18, 34], look: "ink", size: 3.5 },
    { text: "It does my work", box: [79, 9, 18, 34], look: "ink", size: 3.5 },
    { text: "It asks me 40 questions", box: [29, 59, 18, 34], look: "ink", size: 3.5 },
    { text: "It asks me 40 questions", box: [79, 59, 18, 34], look: "ink", size: 3.5 },
  ] },
  { id: "roll-safe", name: "Roll Safe", w: 702, h: 395, page: "roll-safe", captions: [
    { text: "Your side project cannot fail", box: [2, 2, 96, 16], look: "pop", size: 6.4 },
    { text: "if you never finish it", box: [2, 82, 96, 16], look: "pop", size: 6.4 },
  ] },
  { id: "anakin-padme", name: "Anakin and Padmé", w: 760, h: 760, page: "for-the-better-right", captions: [
    { text: "I built an AI for my to-do list", box: [1, 34, 48, 15], look: "pop", size: 4.6 },
    { text: "So the tasks are done, right?", box: [51, 34, 48, 15], look: "pop", size: 4.6 },
    { text: "So the tasks are done, right?", box: [51, 84, 48, 15], look: "pop", size: 4.6 },
  ] },
  { id: "hide-the-pain-harold", name: "Hide the Pain Harold", w: 480, h: 601, page: "hide-the-pain-harold", captions: [
    { text: "“It works!”", box: [2, 39, 96, 10], look: "pop", size: 9 },
    { text: "“Why does it work?”", box: [2, 88, 96, 10], look: "pop", size: 9 },
  ] },
  { id: "trade-offer", name: "Trade Offer", w: 607, h: 794, page: "trade-offer", captions: [
    { text: "your email", box: [4, 23, 40, 12], look: "pop", size: 6.6 },
    { text: "more memes", box: [56, 23, 40, 12], look: "pop", size: 6.6 },
  ] },
  { id: "monkey-puppet", name: "Monkey Puppet", w: 760, h: 632, page: "awkward-look-monkey-puppet", captions: [
    { text: "When they ask if the website really needed a 3D city", box: [3, 2, 94, 30], look: "ink", size: 6.6 },
  ] },
];
