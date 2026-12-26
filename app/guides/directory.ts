export const directory = [
  { id: "physio", slug: "website-for-physiotherapists", label: "Physiotherapists", art: "motion" },
  { id: "doctors", slug: "website-for-doctors", label: "Doctors", art: "pulse" },
  { id: "dentists", slug: "website-for-dentists", label: "Dentists", art: "enamel" },
  { id: "restaurants", slug: "website-for-restaurants", label: "Restaurants", art: "margherita" },
  { id: "salons", slug: "website-for-salons", label: "Salons", art: "bob" },
  { id: "business", slug: "website-for-small-businesses", label: "Small businesses", art: "storefront" },
  { id: "budget", slug: "affordable-website-design", label: "Website cost calculator", art: null },
] as const;

export type GuideId = typeof directory[number]["id"];
