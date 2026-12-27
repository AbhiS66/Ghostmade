import type { GuideId } from "../guides/directory";

type Industry = Exclude<GuideId, "budget">;

type Preset = {
  id: Industry;
  label: string;
  goal: string;
  pages: [string, string][];
  collect: string;
};

export const presets: Preset[] = [
  {
    id: "business", label: "Small business",
    goal: "Help a nearby customer check our work and ask for a quote on WhatsApp.",
    pages: [
      ["Home", "Show what we offer, our service area and one way to get in touch."],
      ["Work", "Show three recent jobs with a photo and a short description of each."],
      ["Services", "List the jobs we take on and what affects the price."],
      ["Enquire", "Ask for a date, location and short description of the job."],
    ],
    collect: "Three project photos, service areas, opening hours and a business number.",
  },
  {
    id: "physio", label: "Physiotherapy",
    goal: "Let a patient choose a branch or check whether a therapist visits their area.",
    pages: [
      ["Home", "Offer clinic visits and home visits as separate choices."],
      ["Therapists", "Show each therapist’s qualifications, languages and branches."],
      ["Home visits", "Name the neighbourhoods covered and explain how to check an address."],
      ["Clinics", "Put the map, hours and reception number beside each branch."],
    ],
    collect: "Public profiles, practice photos, branch hours and areas covered. Exclude patient data.",
  },
  {
    id: "doctors", label: "Medical practice",
    goal: "Help a patient find the right consulting session and call reception to confirm.",
    pages: [
      ["Home", "Introduce the practice, specialty and reception number."],
      ["Profile", "Publish approved qualifications and languages."],
      ["Consulting hours", "Match every session to a day, address and phone number."],
      ["First visit", "Explain walk-ins, access and how to change an appointment."],
    ],
    collect: "Approved practice profile, weekly timetable, public phone numbers and an entrance photo. Exclude patient data.",
  },
  {
    id: "dentists", label: "Dental clinic",
    goal: "Let a new patient choose a treatment and ask how the first visit works.",
    pages: [
      ["Home", "Show the practice and how to contact the front desk."],
      ["Treatments", "Group the services by the names patients use."],
      ["Dentists", "List qualifications, practice interests and visiting days."],
      ["Visit", "Explain consultation fees, directions and who confirms a request."],
    ],
    collect: "Team profiles, a reception photo, visiting days and approved fee details. Exclude patient data.",
  },
  {
    id: "restaurants", label: "Restaurant",
    goal: "Let a guest scan our menu and send a pickup request with a dish, quantity and time.",
    pages: [
      ["Home", "Show the cuisine, neighbourhood and last order time."],
      ["Menu", "List dishes, prices and dietary labels on a stable page for the printed QR code."],
      ["Pickup", "Start a WhatsApp request and explain how staff confirm it."],
      ["Visit", "Show the entrance, map and table booking number."],
    ],
    collect: "Current menu and prices, food photos, opening times and the number staff answer.",
  },
  {
    id: "salons", label: "Salon",
    goal: "Help a client pick a look and ask a stylist for a suitable time.",
    pages: [
      ["Home", "Introduce the salon with one signature look."],
      ["Lookbook", "Match each photo to a service, stylist and starting price."],
      ["Price list", "List chair time and explain how length affects the quote."],
      ["Appointments", "Link to the booking service, directions and cancellation policy."],
    ],
    collect: "Approved photographs, stylist names, service durations, prices and booking link.",
  },
];

export const launchCheck = "Test the main action on a phone, check contact details and confirm who handles updates, hosting and domain renewal.";
