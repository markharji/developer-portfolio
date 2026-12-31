import { NavLinks } from "./NavLinks";
import { ThemeToggle } from "./ThemeToggle";

export function SiteHeader() {
  return (
    <header className="sticky top-3 z-30 pt-1">
      <div className="shell">
        {/* Negative margins keep the text on the page's left and right edges. */}
        <div className="glass -mx-3 flex h-14 items-center justify-between gap-4 rounded-2xl px-3 sm:-mx-5 sm:pl-5 sm:pr-3">
          <a href="#main" className="type-heading hidden text-base sm:block">
            Mark Mating
          </a>
          <div className="flex flex-1 items-center justify-between sm:flex-none sm:gap-2">
            <nav aria-label="Main" className="-ml-2 sm:ml-0">
              <NavLinks />
            </nav>
            <ThemeToggle />
          </div>
        </div>
      </div>
    </header>
  );
}
