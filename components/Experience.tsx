import { experience } from "../lib/content";
import { Serif } from "./ui/Section";
import { StorySection } from "./ui/Timeline";

export default function Experience() {
  return (
    <StorySection
      id="experience"
      index="03"
      label="Experience"
      title={
        <>
          Where I&apos;ve <Serif>shipped.</Serif>
        </>
      }
      intro="Two companies, both shipping to real users. The full LMS case studies are in the Work section above."
      entries={experience}
    />
  );
}
