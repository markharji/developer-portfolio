import { Contact } from "@/components/Contact";
import { Education } from "@/components/Education";
import { Experience } from "@/components/Experience";
import { Film } from "@/components/Film";
import { Hero } from "@/components/Hero";
import { Impact } from "@/components/Impact";
import { Projects } from "@/components/Projects";
import { SkillMatrix } from "@/components/SkillMatrix";
import { sailStripes } from "@/lib/vinta";

export default function Home() {
  return (
    <>
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero />
        <Film stripes={sailStripes(new Date())} />
        <Impact />
        <Projects />
        <Experience />
        <Education />
        <SkillMatrix />
      </main>
      <Contact />
    </>
  );
}
