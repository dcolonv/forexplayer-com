import Link from "next/link";
import { CalculatorPage } from "@/components/calculators/CalculatorPage";
import { PositionSizeCalculator } from "@/components/calculators/PositionSizeCalculator";
import { convert, positionSize } from "@/lib/calc";
import { fmtDate, fmtLots, fmtMoney, fmtNumber, fmtRate } from "@/lib/format";
import { dataset } from "@/lib/rates.server";
import { pageMetadata } from "@/lib/seo";

const description =
  "Work out how many units or lots to trade so that a stop of a given size loses a fixed share of your account. Formula, worked examples, eight account currencies.";

export const metadata = pageMetadata({
  title: "Forex position size calculator: units from your risk",
  description,
  path: "/calculators/position-size",
});

const usdPerJpy = convert(dataset.perEuro, "JPY", "USD");
const usdPerGbp = convert(dataset.perEuro, "GBP", "USD");
const one = positionSize({ balance: 10_000, riskPct: 1, stopPips: 50, pip: 0.0001, quoteToAccount: 1 });
const two = positionSize({ balance: 5_000, riskPct: 2, stopPips: 40, pip: 0.01, quoteToAccount: usdPerJpy });
const three = positionSize({ balance: 10_000, riskPct: 1, stopPips: 100, pip: 0.0001, quoteToAccount: usdPerGbp });
const units = (n: number) => `${fmtNumber(n)} units`;

export default function Page() {
  return (
    <CalculatorPage
      slug="position-size"
      heading="Position size calculator"
      description={description}
      lead="Enter your balance, the share of it you are willing to lose on one trade, and how far away the stop is. The result is the number of units at which a stop-out costs that amount."
      working={
        <>
          <p className="formula">units = (balance × risk %) ÷ (stop in pips × pip size × value of 1 quote unit in your account currency)</p>
          <p>
            The top line is the money you are prepared to lose. The bottom line is what one unit of the pair loses if the
            price moves the whole stop distance against you. Dividing one by the other gives the size.
          </p>
          <ul>
            <li>
              <strong>Pip size</strong> is 0.0001 for most pairs and 0.01 for pairs quoted in yen. This is a market
              convention.
            </li>
            <li>
              <strong>The conversion rate</strong> is needed because a pip is an amount of the quote currency. For EUR/USD
              and a dollar account it is 1. For USD/JPY and a dollar account it is the price of one yen in dollars.
            </li>
            <li>
              <strong>Rounding</strong> is always down. The calculator shows the exact number of units and the number
              rounded down to whole micro lots of 1,000 units, the size the <Link href="/">Player</Link> trades in.
            </li>
          </ul>
          <p>
            The rates used for conversion are the European Central Bank&rsquo;s reference rates of {fmtDate(dataset.lastDate)}.
            You can type over the rate. <Link href="/guides/position-sizing-one-percent-rule">The 1% rule worked out</Link>{" "}
            goes through the reasoning step by step.
          </p>
        </>
      }
      examples={[
        { inputs: "$10,000 account, 1% risk, 50-pip stop, EUR/USD", result: `${units(one.units)} (${fmtLots(one.unitsMicro)} lots)` },
        {
          inputs: `$5,000 account, 2% risk, 40-pip stop, USD/JPY at ${fmtRate(1 / usdPerJpy, 4)}`,
          result: `${units(two.units)} (${fmtLots(two.unitsMicro)} lots, rounded down to micro lots)`,
        },
        {
          inputs: `$10,000 account, 1% risk, 100-pip stop, EUR/GBP with one pound at $${fmtRate(usdPerGbp, 6)}`,
          result: `${units(three.units)} (${fmtLots(three.unitsMicro)} lots, rounded down to micro lots)`,
        },
      ]}
      examplesNote={
        <p>
          In the first example the money at risk is {fmtMoney(one.riskAmount)} and one pip of {fmtNumber(one.units)} units
          is worth {fmtMoney(one.pipValue)}, so 50 pips cost {fmtMoney(one.pipValue * 50)}.
        </p>
      }
      faq={[
        {
          question: "How do I calculate position size in forex?",
          answer: `Divide the money you are willing to lose by the loss per unit at your stop. With a $10,000 account, 1% risk and a 50-pip stop on EUR/USD: $100 ÷ (50 × 0.0001 × 1) = ${fmtNumber(one.units)} units, which is ${fmtLots(one.unitsMicro)} standard lots.`,
        },
        {
          question: "Why does the quote currency of the pair matter?",
          answer:
            "Because a pip is an amount of the quote currency. A pip of USD/JPY is 0.01 yen per unit, so its value in dollars depends on the price of a yen. The calculator converts it to your account currency with the latest ECB reference rate, which you can overwrite.",
        },
        {
          question: "If I risk 1%, is 1% the most I can lose on the trade?",
          answer:
            "Only if the stop is filled at its level. A stop is closed at the next available price, and when the price jumps past it the loss is larger. The Swiss franc scenario on this site shows a trade planned at 1% that loses about a fifth of the account.",
        },
      ]}
      related={[
        { href: "/guides/position-sizing-one-percent-rule", label: "The 1% rule worked out" },
        { href: "/guides/drawdown-and-recovery", label: "Drawdown and recovery" },
        { href: "/scenarios/swiss-franc-2015", label: "A stop that could not protect: the Swiss franc, 2015" },
        { href: "/", label: "Try a size in the Player" },
      ]}
    >
      <PositionSizeCalculator perEuro={dataset.perEuro} asOf={dataset.lastDate} />
    </CalculatorPage>
  );
}
