import { PROFILE_LINKS, education, isLive, profile } from "@/data/portfolio";

const links = [
  { label: "GitHub", url: PROFILE_LINKS.github },
  { label: "LinkedIn", url: PROFILE_LINKS.linkedin },
  { label: "Resume (PDF)", url: PROFILE_LINKS.resumePdf },
].filter((link) => isLive(link.url));

export function Contact() {
  return (
    <footer id="contact" className="shell scroll-mt-20 pb-10 pt-28 lg:pt-40">
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="rounded-3xl bg-marigold p-6 text-deep sm:p-10 lg:col-span-8 lg:p-12">
          <h2 className="type-display max-w-[14ch] text-[clamp(2.25rem,5vw,4rem)]">Have something to build?</h2>
          <a
            href={`mailto:${profile.email}`}
            className="mt-10 inline-block text-[clamp(1.0625rem,2.4vw,1.75rem)] font-semibold underline decoration-2 underline-offset-[6px] hover:decoration-4 focus-visible:outline-deep"
          >
            {profile.email}
          </a>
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
