"use client";

import { useEffect, useState } from "react";

interface RoleNavItem {
  anchor: string;
  company: string;
  color: string;
}

/** Lists the roles and follows the one you are reading. Desktop only. */
export function RoleNav({ items }: { items: readonly RoleNavItem[] }) {
  const [current, setCurrent] = useState(items[0]?.anchor);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const entered = entries.find((entry) => entry.isIntersecting);
        if (entered) setCurrent(entered.target.id);
      },
      // A thin band a third of the way down: whatever crosses it is being read.
      { rootMargin: "-33% 0px -66% 0px" },
    );
    for (const { anchor } of items) {
      const target = document.getElementById(anchor);
      if (target) observer.observe(target);
    }
    return () => observer.disconnect();
  }, [items]);

  return (
    <nav aria-label="Roles" className="mt-10 hidden lg:block">
      <ul>
        {items.map((item) => {
          const isCurrent = item.anchor === current;
          return (
            <li key={item.anchor}>
              <a
                href={`#${item.anchor}`}
                aria-current={isCurrent ? "location" : undefined}
                className="group flex h-11 items-center rounded-md font-medium text-soft hover:text-ink aria-[current]:text-ink"
              >
                <span
                  aria-hidden="true"
                  className="h-5 w-16 shrink-0 origin-left scale-x-[0.2] transition-transform duration-300 ease-out [clip-path:polygon(0_14%,100%_0,97%_100%,1%_92%)] group-hover:scale-x-[0.55] group-aria-[current]:scale-x-100 motion-reduce:transition-none"
                  style={{ background: item.color }}
                />
                <span className="-translate-x-11 transition-transform duration-300 ease-out group-hover:-translate-x-4 group-aria-[current]:translate-x-4 motion-reduce:transition-none">
                  {item.company}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
