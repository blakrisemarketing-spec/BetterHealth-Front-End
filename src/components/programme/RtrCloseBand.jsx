import { DISPLAY, rise } from "./rtr-helpers";
import { MiniFooter } from "./rtr-shared";
import { CLOSE } from "../../data/road-to-remission";

/** The dark last band; `children` is its button. */
export default function RtrCloseBand({ children }) {
  return (
    <section className="bg-[#143D31] text-[#F7F4EC]">
      <div className="mx-auto grid max-w-[1120px] gap-10 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-2 lg:items-center">
        <div {...rise()}>
          <h2 style={DISPLAY} className="text-[2.1rem] font-bold leading-tight tracking-tight sm:text-[2.8rem]">
            {CLOSE.heading}
          </h2>
          <p className="mt-4 max-w-[440px] text-[16.5px] leading-relaxed text-white/80">{CLOSE.body}</p>
        </div>
        <div {...rise(1)}>{children}</div>
      </div>
      <MiniFooter dark />
    </section>
  );
}
