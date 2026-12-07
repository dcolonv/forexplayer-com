export type CalculatorInfo = {
  slug: string;
  /** Short name for navigation and cards. */
  name: string;
  /** One line for cards and llms.txt. */
  summary: string;
};

export const calculators: CalculatorInfo[] = [
  {
    slug: "position-size",
    name: "Position size calculator",
    summary: "How many units to trade so that a stop of a given size loses a fixed share of the account.",
  },
  {
    slug: "pip-value",
    name: "Pip value calculator",
    summary: "What one pip is worth, in your account currency, for a position of any size.",
  },
  {
    slug: "margin",
    name: "Margin calculator",
    summary: "How much of the account a position ties up at a given leverage.",
  },
  {
    slug: "risk-reward",
    name: "Risk-reward calculator",
    summary: "The win rate a reward-to-risk ratio needs to break even, and the average result per trade.",
  },
];
