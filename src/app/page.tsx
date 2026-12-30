import { Contact } from "@/components/Contact";
import { Experience } from "@/components/Experience";
import { Hero } from "@/components/Hero";
import { Impact } from "@/components/Impact";
import { Projects } from "@/components/Projects";
import { SkillMatrix } from "@/components/SkillMatrix";

export default function Home() {
  return (
    <>
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero />
        <Impact />
        <Projects />
        <Experience />
        <SkillMatrix />
      </main>
      <Contact />
    </>
  );
}
