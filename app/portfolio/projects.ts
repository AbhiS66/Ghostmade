export const projects = [
  {
    slug: "my-rehab-physio",
    name: "My Rehab Physio",
    domain: "myrehabphysio.in",
    description: "A three-location clinic site that puts Mumbai neighbourhoods, opening hours and home visits within easy reach.",
    question: "Which clinic is closest?",
    decision: "The first screen names Powai, Vile Parle and Chandivali beside a photograph of the clinic. A patient who recognises a neighbourhood can check the location and hours or call straight away. The home visit option is visible at the same point.",
    colour: "#ee7950",
  },
  {
    slug: "physionow",
    name: "PhysioNOW",
    domain: "getphysionow.in",
    description: "A flowing line ties the PhysioNOW homepage together as visitors explore care options and contact the Powai or Fort clinic.",
    question: "What kind of care can I find?",
    decision: "Two paths sit together on the opening screen. A returning patient can call, while someone still deciding can explore areas of care. The Powai and Fort locations sit below those choices. A moving line on the other side of the layout echoes the practice’s focus on movement.",
    colour: "#59b997",
  },
  {
    slug: "adapt",
    name: "Adapt Physiotherapy",
    domain: "adaptphysiotherapy.in",
    description: "A home physiotherapy site that introduces the team, explains treatment options and guides visitors to a consultation.",
    question: "Will a physiotherapist visit my home?",
    decision: "The opening headline answers the home visit question first. The two links below it separate booking a consultation from exploring services. Someone arranging care for a family member can look through the team and locations before getting in touch.",
    colour: "#64b7ea",
  },
] as const;

export type Project = typeof projects[number];
export const projectUrl = (project: Project) => `https://www.${project.domain}/`;
