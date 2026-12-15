import { education } from "../lib/content";
import { Serif } from "./ui/Section";
import { StorySection } from "./ui/Timeline";

export default function Education() {
  return (
    <StorySection
      id="education"
      index="05"
      label="Education"
      title={
        <>
          Foundations in <Serif>computer science.</Serif>
        </>
      }
      intro="Academic background and qualifications that shaped how I think about software, data and systems."
      entries={education}
    />
  );
}
