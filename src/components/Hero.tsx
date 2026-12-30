import { PROFILE_LINKS, isLive, profile, roles } from "@/data/portfolio";
import { roleAnchor, sailVar, tenureInMonths } from "@/lib/roles";
import { HeroSail, type Stripe } from "./HeroSail";
import { Icon } from "./Icon";
import { MagneticLink } from "./motion/MagneticLink";
import { Reveal } from "./motion/Reveal";
import { StaggerWords } from "./motion/StaggerWords";
import { WORD_STAGGER } from "./motion/timing";

function formatTenure(months: number): string {
  const years = Math.floor(months / 12);
  const rest = months % 12;
  return [years && `${years} yr`, rest && `${rest} mo`].filter(Boolean).join(" ");
}

export function Hero() {
  const now = new Date();
  const stripes: Stripe[] = [...roles].reverse().map((role) => {
    const months = tenureInMonths(role, now);
    return { id: role.id, anchor: roleAnchor(role.id), company: role.company, months, tenure: formatTenure(months), color: sailVar(role.color) };
  });

  const headlineDelay = profile.name.split(" ").length * WORD_STAGGER;
  const supportDelay = headlineDelay + profile.headline.split(" ").length * WORD_STAGGER + 0.15;

  return (
    <section
      aria-labelledby="hero-name"
      className="shell grid gap-4 pt-4 lg:grid-cols-12 lg:pt-6"
    >
      <div className="flex flex-col justify-between gap-12 py-8 lg:col-span-7 lg:py-10 lg:pr-10">
        <h1 id="hero-name" className="type-display text-[clamp(2rem,10.4vw,4.5rem)] lg:text-[clamp(3.25rem,5.4vw,5.25rem)]">
          <StaggerWords text={profile.name} />
        </h1>
        <div>
          <p className="type-heading max-w-[24ch] text-[clamp(1.5rem,2.5vw,2.25rem)]">
            <StaggerWords text={profile.headline} delay={headlineDelay} />
          </p>
          <Reveal on="load" delay={supportDelay} className="mt-6">
            <p className="max-w-[56ch] text-soft">{profile.summary}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#work"
                className="flex h-12 items-center rounded-lg bg-marigold px-6 font-semibold text-deep hover:brightness-110"
              >
                See the work
              </a>
              <MagneticLink
                href={`mailto:${profile.email}`}
                className="h-12 rounded-lg bg-raised px-6 font-semibold"
                splash={{ color: "var(--sail-marigold)", ink: "#0b2529" }}
              >
                <Icon id="mail" className="size-5" />
                Email Mark
              </MagneticLink>
              {isLive(PROFILE_LINKS.resumePdf) && (
                <MagneticLink
                  href={PROFILE_LINKS.resumePdf}
                  className="h-12 rounded-lg bg-raised px-6 font-semibold"
                  splash={{ color: "var(--sail-green)", ink: "#000" }}
                >
                  <Icon id="download" className="size-5" />
                  Download resume
                </MagneticLink>
              )}
            </div>
          </Reveal>
        </div>
      </div>
      <HeroSail stripes={stripes} />
    </section>
  );
}
