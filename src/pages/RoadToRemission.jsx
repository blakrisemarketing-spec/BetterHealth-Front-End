import Seo from "../components/Seo";
import RtrDesignB from "../components/programme/RtrDesignB";

// Road to Remission 2027 (40 seats, from 18 January 2027). The page sells a
// phone call, not the programme: the only conversion is the lead form, and
// Janet or Anita sell the seat on the call (Damzi, 28 November 2026: call only,
// no pay button).
//
// The quiz comes first (Damzi, 30 November 2026), so people who will not give
// their number yet can still be retargeted. Copy and every figure:
// src/data/road-to-remission.js.

export default function RoadToRemissionPage() {
  return (
    <>
      <Seo route="road-to-remission" />
      <RtrDesignB />
    </>
  );
}
