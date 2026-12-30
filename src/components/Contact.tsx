import { PROFILE_LINKS, education, isLive, profile } from "@/data/portfolio";
import { Icon } from "./Icon";
import { MagneticLink } from "./motion/MagneticLink";
import { StaggerWords } from "./motion/StaggerWords";

const links = [
  { label: "GitHub", url: PROFILE_LINKS.github },
  { label: "LinkedIn", url: PROFILE_LINKS.linkedin },
  { label: "Download resume", url: PROFILE_LINKS.resumePdf },
].filter((link) => isLive(link.url));

export function Contact() {
  return (
    <footer id="contact" className="shell scroll-mt-20 pb-10 pt-28 lg:pt-40">
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="rounded-3xl bg-marigold p-6 text-deep sm:p-10 lg:col-span-8 lg:p-12">
          <h2 className="type-display max-w-[14ch] text-[clamp(2.25rem,5vw,4rem)]">
            <StaggerWords text="Have something to build?" on="view" />
          </h2>
          <div className="mt-10">
            <MagneticLink
              href={`mailto:${profile.email}`}
              className="min-h-14 rounded-xl bg-deep px-5 text-[clamp(1rem,2.2vw,1.5rem)] font-semibold text-[#f1f4ec] focus-visible:outline-deep sm:px-7"
              splash={{ color: "var(--sail-red)", ink: "#000" }}
            >
              <Icon id="mail" className="size-6 shrink-0" />
              {profile.email}
            </MagneticLink>
          </div>
        </div>
        <div className="flex flex-col justify-between gap-10 rounded-3xl bg-panel p-6 sm:p-8 lg:col-span-4">
          <div>
            <h3 className="type-heading text-xl">Education</h3>
            <p className="mt-3">{education.degree}</p>
            <p className="mt-2 text-soft">
              {education.school}, {education.location}, {education.year}
            </p>
          </div>
          <ul className="flex flex-wrap gap-6">
            {links.map((link) => (
              <li key={link.label}>
                <a href={link.url} className="font-semibold underline underline-offset-4 hover:decoration-2">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="mt-8 text-[0.9375rem] text-soft">
        {profile.name}, {profile.location}
      </p>
    </footer>
  );
}
