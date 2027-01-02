import { Contact } from "@/components/Contact";
import { Education } from "@/components/Education";
import { Experience } from "@/components/Experience";
import { Film } from "@/components/Film";
import { Hero } from "@/components/Hero";
import { Impact } from "@/components/Impact";
import { Projects } from "@/components/Projects";
import { SkillMatrix } from "@/components/SkillMatrix";
import { Voyage } from "@/components/Voyage";
import { sailStripes } from "@/lib/vinta";

export default function Home() {
  const stripes = sailStripes(new Date());
  return (
    <>
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero />
        <Film stripes={stripes} />
        <Impact />
        <Projects />
        <Experience />
        <Education />
        <SkillMatrix />
        <Voyage stripes={stripes} />
      </main>
      <Contact />
    </>
  );
}
