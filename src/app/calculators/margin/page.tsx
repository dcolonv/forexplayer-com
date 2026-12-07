import Link from "next/link";
import { CalculatorPage } from "@/components/calculators/CalculatorPage";
import { MarginCalculator } from "@/components/calculators/MarginCalculator";
import { marginRequired } from "@/lib/calc";
import { fmtDate, fmtMoney, fmtRate } from "@/lib/format";
import { dataset } from "@/lib/rates.server";
import { pageMetadata } from "@/lib/seo";

const description =
  "The margin a forex position ties up at 20:1, 30:1, 50:1 or any leverage, in your account currency, with the 50% close-out level. Formula and worked examples.";

export const metadata = pageMetadata({
  title: "Forex margin calculator: margin required at any leverage",
  description,
  path: "/calculators/margin",
});

const eurusd = dataset.perEuro.USD;
const at = (leverage: number) => marginRequired({ units: 100_000, baseToAccount: eurusd, leverage });

export default function Page() {
  return (
    <CalculatorPage
      slug="margin"
      heading="Forex margin calculator"
      description={description}
      lead="Enter a pair, a position size and a leverage to see how much of your account the position ties up, and the level at which it would be closed out."
      working={
        <>
          <p className="formula">margin = units × price of 1 base unit in your account currency ÷ leverage</p>
          <p>
            The first two terms are the value of the position in your own currency. Dividing by the leverage gives the
            deposit held against it. At 30:1 that is 3.33% of the position, at 50:1 it is 2%, and at 1:1 it is the whole
            position.
          </p>
          <p>
            The conversion uses the base currency, not the quote currency: a position of 100,000 EUR/USD is 100,000
            euros, so a dollar account needs the price of a euro in dollars. The rate comes from the European Central
            Bank&apos;s reference rates of {fmtDate(dataset.lastDate)} and can be overwritten.
          </p>
          <p>
            The close-out level shown is half the margin. Under the EU and UK rules for retail accounts a provider must
            close positions when the funds in the account fall to 50% of the margin they need.{" "}
            <Link href="/guides/leverage-and-margin">Leverage and margin</Link> covers those rules, their sources and why
            a close-out does not cap a loss.
          </p>
        </>
      }
      examples={[
        { inputs: `100,000 units of EUR/USD at ${fmtRate(eurusd, 4)}, 30:1, dollar account`, result: fmtMoney(at(30)) },
        { inputs: "The same position at 50:1", result: fmtMoney(at(50)) },
        { inputs: "The same position with no leverage, 1:1", result: fmtMoney(at(1)) },
      ]}
      faq={[
        {
          question: "How is forex margin calculated?",
          answer: `Multiply the position size by the price of the base currency in your account currency, then divide by the leverage. For 100,000 EUR/USD at ${fmtRate(eurusd, 4)} and 30:1 in a dollar account: 100,000 × ${fmtRate(eurusd, 4)} ÷ 30 = ${fmtMoney(at(30))}.`,
        },
        {
          question: "What leverage should I enter?",
          answer:
            "The leverage your account allows for that pair. For retail clients the EU measures of 2018 set 30:1 for major currency pairs and 20:1 for others, the UK allows between 30:1 and 2:1 depending on the asset, and the US rule works out at 50:1 for major pairs and 20:1 for others.",
        },
        {
          question: "Is margin the most I can lose?",
          answer:
            "No. Margin is the part of your balance set aside while the position is open. The loss depends on how far the price moves against the position and can be more than the margin, and in a fast market more than the close-out level implies.",
        },
      ]}
      related={[
        { href: "/guides/leverage-and-margin", label: "Leverage and margin: the limits and the close-out" },
        { href: "/calculators/position-size", label: "Size a position from risk, not from margin" },
        { href: "/scenarios/swiss-franc-2015", label: "Replay the day the Swiss franc floor broke" },
      ]}
    >
      <MarginCalculator perEuro={dataset.perEuro} asOf={dataset.lastDate} />
    </CalculatorPage>
  );
}
