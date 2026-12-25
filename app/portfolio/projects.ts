export const projects = [
  {
    slug: "my-rehab-physio",
    name: "My Rehab Physio",
    domain: "myrehabphysio.in",
    description: "A three-location clinic site that puts Mumbai neighbourhoods, opening hours and home visits within easy reach.",
    colour: "#ee7950",
  },
  {
    slug: "physionow",
    name: "PhysioNOW",
    domain: "getphysionow.in",
    description: "A flowing line ties the PhysioNOW homepage together as visitors explore care options and contact the Powai or Fort clinic.",
    colour: "#59b997",
  },
  {
    slug: "adapt",
    name: "Adapt Physiotherapy",
    domain: "adaptphysiotherapy.in",
    description: "A home physiotherapy site that introduces the team, explains treatment options and guides visitors to a consultation.",
    colour: "#64b7ea",
  },
] as const;

export type Project = typeof projects[number];
export const projectUrl = (project: Project) => `https://www.${project.domain}/`;
