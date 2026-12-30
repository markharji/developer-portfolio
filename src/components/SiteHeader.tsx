import { ThemeToggle } from "./ThemeToggle";

const links = [
  { href: "#work", label: "Work" },
  { href: "#experience", label: "Experience" },
  { href: "#skills", label: "Skills" },
  { href: "#contact", label: "Contact" },
] as const;

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 bg-ground">
      <div className="shell flex h-16 items-center justify-between gap-4">
        <a href="#main" className="type-heading hidden text-lg sm:block">
          Mark Mating
        </a>
        <div className="flex flex-1 items-center justify-between sm:flex-none sm:gap-4">
          <nav aria-label="Main" className="-ml-2 sm:ml-0">
            <ul className="flex sm:gap-2">
              {links.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="flex h-11 items-center rounded-md px-2 text-[0.9375rem] font-medium text-soft hover:text-ink sm:px-3"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
