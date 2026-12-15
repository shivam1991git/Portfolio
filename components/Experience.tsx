import { experience } from "../lib/content";
import { Serif } from "./ui/Section";
import { StorySection } from "./ui/Timeline";

export default function Experience() {
  return (
    <StorySection
      id="experience"
      index="04"
      label="Experience"
      title={
        <>
          Where I&apos;ve <Serif>shipped.</Serif>
        </>
      }
      intro="A professional journey building real-world applications — from reusable React components to enterprise data pipelines."
      entries={experience}
    />
  );
}
