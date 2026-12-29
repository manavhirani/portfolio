/**
 * The opening sentence from Claude Shannon's "Prediction and Entropy of Printed English" (1951).
 * A person guessed it one symbol at a time. `then` has the number of guesses they needed.
 */
export const given = "there is no ";
export const hidden = "reverse on a motorcycle";
export const then = [15, 1, 17, 1, 1, 1, 2, 1, 3, 2, 1, 2, 2, 7, 1, 1, 1, 1, 4, 1, 1, 1, 1];

/** 26 letters and the space. */
export const symbols = "abcdefghijklmnopqrstuvwxyz ";

/** Random guesses without repeats need 14 of the 27 symbols on average. */
export const byChance = ((symbols.length + 1) / 2) * hidden.length;

export const sum = (n: number[]) => n.reduce((a, b) => a + b, 0);

export function verdict(total: number) {
  if (total <= 40) return "you've read the paper.";
  if (total < sum(then)) return "you beat the original. seventy-odd years late, still counts.";
  if (total <= 110) return "the original did a bit better. to be fair, they had fewer tabs open.";
  return "you guess like a random number generator. a good one.";
}
