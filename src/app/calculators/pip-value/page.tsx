import Link from "next/link";
import { CalculatorPage } from "@/components/calculators/CalculatorPage";
import { PipValueCalculator } from "@/components/calculators/PipValueCalculator";
import { convert, pipValue } from "@/lib/calc";
import { fmtDate, fmtMoney, fmtRate } from "@/lib/format";
import { dataset } from "@/lib/rates.server";
import { pageMetadata } from "@/lib/seo";

const description =
  "The value of one pip for any position size in 14 currency pairs, converted to your account currency at the latest ECB reference rates. Formula and examples.";

export const metadata = pageMetadata({
  title: "Pip value calculator: what one pip is worth in your currency",
  description,
  path: "/calculators/pip-value",
});

const usdPerJpy = convert(dataset.perEuro, "JPY", "USD");
const eurusdLot = pipValue({ units: 100_000, pip: 0.0001, quoteToAccount: 1 });
const usdjpyLot = pipValue({ units: 100_000, pip: 0.01, quoteToAccount: usdPerJpy });
const eurusdMini = pipValue({ units: 10_000, pip: 0.0001, quoteToAccount: 1 });

export default function Page() {
  return (
    <CalculatorPage
      slug="pip-value"
      heading="Pip value calculator"
      description={description}
      lead="Choose a pair and a position size to see what a one-pip move is worth in your account currency. For a dollar account, one pip of a standard lot of EUR/USD is $10."
      working={
        <>
          <p className="formula">value of one pip = units × pip size × value of 1 quote unit in your account currency</p>
          <p>
            A pip is the fourth decimal of most pairs (0.0001) and the second decimal of pairs quoted in yen (0.01), by
            market convention. Multiplied by the number of units, it gives an amount of the quote currency. The last term
            converts that amount into the currency of your account.
          </p>
          <p>
            When the quote currency is your account currency, as with EUR/USD in a dollar account, the pip value never
            changes: it is {fmtMoney(eurusdLot)} per standard lot. When it is not, the value moves with the exchange
            rate. One pip of a standard lot of USD/JPY is 1,000 yen, and what 1,000 yen is worth in dollars depends on
            the day. The rates used here are the European Central Bank&apos;s reference rates of{" "}
            {fmtDate(dataset.lastDate)}.
          </p>
          <p>
            <Link href="/guides/pips-and-pip-value">What a pip is and what it is worth</Link> has the value for every
            pair on this site in one table.
          </p>
        </>
      }
      examples={[
        { inputs: "100,000 units of EUR/USD, dollar account", result: fmtMoney(eurusdLot) },
        { inputs: `100,000 units of USD/JPY at ${fmtRate(1 / usdPerJpy, 4)}, dollar account`, result: fmtMoney(usdjpyLot) },
        { inputs: "10,000 units of EUR/USD, dollar account", result: fmtMoney(eurusdMini) },
      ]}
      faq={[
        {
          question: "How much is one pip worth?",
          answer: `It depends on the position size and the pair. For a dollar account, one pip of 100,000 units of EUR/USD is ${fmtMoney(eurusdLot)}, of 10,000 units ${fmtMoney(eurusdMini)}, and of 1,000 units ${fmtMoney(eurusdMini / 10)}. The same holds for any pair quoted in US dollars.`,
        },
        {
          question: "Why is a pip of USD/JPY worth a different amount from a pip of EUR/USD?",
          answer: `A pip of USD/JPY is an amount of yen, 1,000 yen for a standard lot, and has to be converted. At the ECB reference rates of ${fmtDate(dataset.lastDate)}, with USD/JPY at ${fmtRate(1 / usdPerJpy, 4)}, that is ${fmtMoney(usdjpyLot)}.`,
        },
        {
          question: "Does the pip value change while a trade is open?",
          answer:
            "Not when the pair's quote currency is your account currency. Otherwise it moves with the exchange rate between the quote currency and your account currency, usually by a small amount from day to day.",
        },
      ]}
      related={[
        { href: "/guides/pips-and-pip-value", label: "What a pip is and what it is worth" },
        { href: "/calculators/position-size", label: "Turn a pip value into a position size" },
        { href: "/pairs", label: "The 14 pairs and their histories" },
      ]}
    >
      <PipValueCalculator perEuro={dataset.perEuro} asOf={dataset.lastDate} />
    </CalculatorPage>
  );
}
