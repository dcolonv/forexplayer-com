import Link from "next/link";
import { CalculatorPage } from "@/components/calculators/CalculatorPage";
import { RiskRewardCalculator } from "@/components/calculators/RiskRewardCalculator";
import { breakevenWinRate, expectancyR } from "@/lib/calc";
import { fmtPct, fmtR } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";

const description =
  "Enter a stop, a target and a win rate to get the reward-to-risk ratio, the win rate needed to break even and the average result per trade in R.";

export const metadata = pageMetadata({
  title: "Risk-reward calculator: breakeven win rate and expectancy",
  description,
  path: "/calculators/risk-reward",
});

const be = (ratio: number) => fmtPct(breakevenWinRate(ratio) * 100, 2, false);

export default function Page() {
  return (
    <CalculatorPage
      slug="risk-reward"
      heading="Risk-reward calculator"
      description={description}
      lead={`Enter how far away your stop and target are, and the share of trades you expect to win. A target twice as far as the stop breaks even at a win rate of ${be(2)}.`}
      working={
        <>
          <p className="formula">
            reward-to-risk ratio = target distance ÷ stop distance{"\n"}breakeven win rate = 1 ÷ (1 + ratio){"\n"}expectancy
            in R = win rate × ratio − (1 − win rate)
          </p>
          <p>
            R is the amount risked on one trade. A loss costs 1R and a win earns the ratio in R, so a trade with a target
            twice as far as its stop earns 2R or loses 1R. The breakeven win rate is the share of winners at which those
            two outcomes cancel out.
          </p>
          <p>
            Expectancy is the average result per trade over many trades. At a 40% win rate and a ratio of 2 it is 0.4 × 2
            − 0.6 = {fmtR(expectancyR(0.4, 2))} per trade. The formula assumes every win reaches the target and every
            loss stops at the stop. Spreads and stops filled beyond their level both push the real figure down.
          </p>
          <p>
            The arithmetic says which combinations of win rate and ratio make money. It cannot say what your win rate
            will be. <Link href="/guides/risk-reward-and-win-rate">Risk-reward and win rate</Link> has the full breakeven
            table, and the <Link href="/">Player&apos;s</Link> report shows the ratio and win rate of your own sessions.
          </p>
        </>
      }
      examples={[
        { inputs: "Stop 50, target 100 (ratio 2 to 1)", result: `breakeven at ${be(2)}` },
        { inputs: "Stop 50, target 50 (ratio 1 to 1)", result: `breakeven at ${be(1)}` },
        { inputs: "Ratio 2 to 1 with a 40% win rate", result: `${fmtR(expectancyR(0.4, 2))} per trade` },
      ]}
      faq={[
        {
          question: "What win rate do I need with a 1:2 risk-reward ratio?",
          answer: `${be(2)} to break even before costs: one win of 2R pays for two losses of 1R. At a ratio of 1 to 1 the breakeven is ${be(1)}, and at 3 to 1 it is ${be(3)}.`,
        },
        {
          question: "What is expectancy in trading?",
          answer: `The average result per trade, measured in R, the amount risked. It is the win rate times the reward-to-risk ratio, minus the loss rate. A 40% win rate at a ratio of 2 gives ${fmtR(expectancyR(0.4, 2))}: on average each trade earns a fifth of what it risks.`,
        },
        {
          question: "Is a higher reward-to-risk ratio always better?",
          answer:
            "No. A target further away is reached less often than a nearer one, because the price has to pass the nearer level first. Raising the ratio lowers the breakeven win rate and usually lowers the actual win rate too. Only the combination matters.",
        },
      ]}
      related={[
        { href: "/guides/risk-reward-and-win-rate", label: "Risk-reward and win rate: the breakeven table" },
        { href: "/guides/reading-your-session-report", label: "How to read a replay session report" },
        { href: "/calculators/position-size", label: "Position size calculator" },
      ]}
    >
      <RiskRewardCalculator />
    </CalculatorPage>
  );
}
