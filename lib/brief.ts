import { includedEffects } from "./effects";
import { concepts, directions, effects, plans } from "@/app/studio/data";

type Draft = {
  email: string;
  project: string;
  plan: string;
  capHours?: number;
  example: string | null;
  stylePick?: string;
  extras: string[];
};

export function briefFields(draft: Draft) {
  const concept = concepts.find(c => c.id === draft.example);
  const style = directions.find(d => d.id === draft.stylePick);
  return {
    email: draft.email,
    project: draft.project,
    plan: plans.find(p => p.id === draft.plan)!.label,
    capHours: draft.plan === "custom" ? draft.capHours ?? null : null,
    example: [concept?.name, style && `${style.name} style`].filter(Boolean).join(" · ") || null,
    extras: effects.filter(e => draft.extras.includes(e.id)).map(e => e.title),
  };
}

export type BriefFields = ReturnType<typeof briefFields>;

export function briefText(fields: BriefFields) {
  return [
    `Contact: ${fields.email}`,
    `Plan: ${fields.plan}`,
    fields.capHours && `Requested cap: ${fields.capHours} h`,
    fields.example && `Design reference: ${fields.example}`,
    fields.extras.length > 0 && `Playground effects: ${fields.extras.join(", ")}`,
    fields.extras.length > includedEffects && `Effects above the included ${includedEffects} to quote: ${fields.extras.length - includedEffects}`,
  ].filter(Boolean).join("\n") + "\n\nProject description:\n" + fields.project;
}
