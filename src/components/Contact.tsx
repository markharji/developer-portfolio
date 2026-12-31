import type { CSSProperties } from "react";
import type { IconId } from "@/data/icons";
import { PROFILE_LINKS, isLive, profile } from "@/data/portfolio";
import { sailStripes } from "@/lib/vinta";
import { CopyEmail } from "./CopyEmail";
import { HomewardBoat } from "./HomewardBoat";
import { Icon } from "./Icon";
import { MagneticLink } from "./motion/MagneticLink";
import { StaggerWords } from "./motion/StaggerWords";

const allLinks: readonly { label: string; detail: string; url: string; icon: IconId }[] = [
  { label: "GitHub", detail: PROFILE_LINKS.github.replace("https://github.com/", "@"), url: PROFILE_LINKS.github, icon: "github" },
  { label: "LinkedIn", detail: profile.name, url: PROFILE_LINKS.linkedin, icon: "linkedin" },
  { label: "Download resume", detail: "PDF", url: PROFILE_LINKS.resumePdf, icon: "download" },
];
const links = allLinks.filter((link) => isLive(link.url));

export function Contact() {
  // The panel is dark in both themes, so its pale stripe stays pale.
  const night = { "--sail-shell": "#f1efe3", "--focus": "#f5b82e" } as CSSProperties;

  return (
    <footer id="contact" className="shell scroll-mt-20 pb-8 pt-28 lg:pt-40">
      <div className="overflow-hidden rounded-3xl bg-sea text-[#f1f4ec]" style={night}>
        <div className="grid gap-x-12 gap-y-12 p-6 sm:p-10 lg:grid-cols-12 lg:p-14">
          <div className="lg:col-span-7">
            <h2 className="type-display max-w-[12ch] text-[clamp(2.5rem,6vw,5rem)]">
              <StaggerWords text="Have something to build?" on="view" />
            </h2>
            <div className="mt-10 flex flex-wrap items-center gap-3">
              <MagneticLink
                href={`mailto:${profile.email}`}
                className="min-h-14 rounded-xl bg-marigold px-5 text-[clamp(1rem,1.7vw,1.25rem)] font-semibold text-deep sm:px-6"
                splash={{ color: "#f1f4ec", ink: "#0b2529" }}
              >
                <Icon id="mail" className="size-6 shrink-0" />
                {profile.email}
              </MagneticLink>
              <CopyEmail email={profile.email} />
            </div>
          </div>
          <ul className="grid content-end gap-1 lg:col-span-5">
            {links.map((link) => (
              <li key={link.label}>
                <a
                  href={link.url}
                  className="group -mx-4 flex min-h-16 items-center gap-4 rounded-xl px-4 hover:bg-white/10 active:bg-white/15"
                >
                  <Icon id={link.icon} className="size-6 shrink-0" />
                  <span className="type-heading text-xl">{link.label}</span>
                  <span className="ml-auto text-[#b9cdca]">{link.detail}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
        <HomewardBoat stripes={sailStripes(new Date())} />
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 text-[0.9375rem] text-soft">
        <p>
          {profile.name}, {profile.location}
        </p>
        <a href="#main" className="-mx-3 flex h-11 items-center rounded-lg px-3 font-medium hover:text-ink">
          Back to top
        </a>
      </div>
    </footer>
  );
}
