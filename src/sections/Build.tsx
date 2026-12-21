import { Button } from "@/components/ui/Button";
import { Scenery } from "@/components/ui/Scenery";
import { Section } from "@/components/ui/Section";
import { BUILD } from "@/content/home";
import { DEMOS } from "@/features/build/demos";
import { GoalPicker } from "@/features/build/GoalPicker";

type Goal = (typeof BUILD.goals)[number];

function Answer({ demo, build, change }: Goal) {
  const Demo = DEMOS[demo];
  return (
    <div className="relative flex h-full flex-col overflow-hidden rounded-panel">
      <Scenery name="day-sky" className="inset-0 size-full" />
      <figure className="relative grid min-h-[340px] flex-1 place-items-center px-5 pt-8 md:px-12">
        <Demo />
        <figcaption className="sr-only">{BUILD.example}</figcaption>
      </figure>
      <div className="night relative m-3 mt-6 flex flex-wrap items-center gap-x-8 gap-y-5 rounded-card bg-night/78 p-6 backdrop-blur-xl md:px-8">
        <div className="min-w-[250px] flex-1">
          <p className="text-balance font-display font-medium text-[clamp(20px,1.65vw,25px)] text-text leading-[1.2] tracking-[-0.02em]">
            {build}
          </p>
          <p className="mt-2 text-[15.5px] text-muted leading-[1.5]">
            {change}
          </p>
        </div>
        <Button href="#contact">{BUILD.cta}</Button>
      </div>
    </div>
  );
}

/** The visitor's goal first, then what we build for it. */
export function Build() {
  const { next, other } = BUILD;
  return (
    <Section id="build">
      <GoalPicker
        goals={BUILD.goals.map((goal) => ({
          label: goal.label,
          diagnosis: goal.diagnosis,
          answer: <Answer {...goal} />,
        }))}
        intro={
          <>
            <h2 className="text-balance font-display font-medium text-h2">
              {BUILD.title}
            </h2>
            <p className="mt-3 mb-[clamp(8px,2vh,40px)] text-body text-muted">
              {BUILD.sub}
            </p>
          </>
        }
      >
        <div className="border-line border-t pt-4">
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-display font-medium text-[clamp(20px,1.7vw,25px)] text-text tracking-[-0.015em]">
            {next.title}
            <span className="rounded-pill bg-lamp px-2.5 py-1 font-medium font-sans text-[13px] text-crust tracking-normal">
              {next.when}
            </span>
          </p>
          <p className="mt-1.5 max-w-[420px] text-[16px] text-muted leading-[1.5]">
            {next.body}{" "}
            <a
              href="#contact"
              className="text-viridian underline decoration-viridian/35 underline-offset-[5px] hover:decoration-viridian"
            >
              {other.cta}
            </a>
          </p>
        </div>
      </GoalPicker>
    </Section>
  );
}
