import { directory, type GuideId } from "./directory";

type GuideCopy = {
  title: string;
  description: string;
  headline: [string, string];
  intro: string;
  tryIt: string;
  project: string;
  outline: string;
  steps: [string, string][];
  questions: [string, string][];
  related: GuideId[];
};

const copy: Record<GuideId, GuideCopy> = {
  physio: {
    title: "Physiotherapy Clinic Website Design in India",
    description: "Explore three real physiotherapy websites in Mumbai. Plan a ₹999 clinic site with branch maps, home visit areas and WhatsApp enquiries.",
    headline: ["Physiotherapy", "websites"],
    intro: "In the clinic or at home? Help patients find the right physiotherapist, check who covers their area and contact the right team.",
    tryIt: "Switch between clinic and home visits",
    project: "I’d like a website for my physiotherapy practice. ",
    outline: "Two ways to see a physio. One clear starting point.",
    steps: [
      ["Start with the visit", "A patient in Powai may want to walk to a clinic. A relative booking for someone else may need a home visit. Give those two visitors a choice before asking them to read a list of treatments."],
      ["Introduce the team", "Pair each therapist’s photo with the focus of their practice, qualifications, languages and locations. Use the words people use when they call reception."],
      ["Map your coverage", "Put a map pin, opening times and a local phone number together for each branch. For visits at home, list the neighbourhoods you actually cover and explain how to check an address."],
      ["Write the first message", "A branch link can open WhatsApp with “Can I check the next available clinic visit in Powai?” A home visit link can ask about coverage. Your team confirms the details privately."],
    ],
    questions: [
      ["Can a home physiotherapist have a site without a clinic address?", "Yes. Start with the areas you travel to, the days you visit and how a family can arrange a call. A service area list can take the place of a public home address."],
      ["Can each branch receive its own enquiries?", "Yes. Supply the direct phone or WhatsApp number for each location. A visitor can select a branch and reach that reception desk without being transferred."],
      ["What should I send for a preview?", "Your locations, hours, team profiles, real practice photos and public contact details. Leave patient names, treatment notes and medical records out of the brief."],
    ],
    related: ["doctors", "dentists", "budget"],
  },
  doctors: {
    title: "Website Design for Doctors & Clinics in India",
    description: "Plan a doctor’s website with consulting hours by location, qualifications, maps and appointment enquiries. Try the clinic timetable and preview a ₹999 site.",
    headline: ["Websites for", "doctors"],
    intro: "Make it easy to check where you’re consulting on Tuesday, find the right entrance and call reception before setting out.",
    tryIt: "Choose a day to see the clinic hours",
    project: "I’d like a website for my medical practice. ",
    outline: "A timetable patients can actually use.",
    steps: [
      ["Lead with the practice", "Put your name, specialty, languages and the areas you serve together. A returning patient should be able to call reception from the first screen."],
      ["Group hours by day", "If you consult at one clinic in the morning and another in the evening, keep the address, hours and contact number together for each session. Show the weekly closing day too."],
      ["Help a first-time visitor", "Explain whether you take walk-ins, who confirms requests and how to change an appointment. Add the building name, floor, lift access and a photo of the entrance."],
      ["Make updates easy to plan", "Decide who tells you when hours change. A published weekly timetable suits a steady rota. If the desk needs to edit slots every day, scope a private scheduling tool."],
    ],
    questions: [
      ["Can one profile cover two clinics?", "Yes. Keep the doctor’s profile in one place and list each location with its own sessions, map link and reception number. A visitor picking a day can see which clinic to call."],
      ["Does clicking an appointment link reserve a slot?", "A call or WhatsApp link starts a conversation. Your receptionist confirms the appointment. A separate booking dashboard can record requests and let staff approve them."],
      ["What belongs on a public practice website?", "Public information you approve, such as qualifications, specialty, languages, consulting times and fees. Please keep patient records, reports and personal health information out of the website brief."],
    ],
    related: ["physio", "dentists", "budget"],
  },
  dentists: {
    title: "Dental Clinic Website Design in India",
    description: "Design a ₹999 dental clinic website with treatment pages, dentist profiles and first-visit details. Try an interactive treatment menu and plan your pages.",
    headline: ["Websites for", "dentists"],
    intro: "A first visit feels easier when people know who they’ll meet, what to ask and how much time to set aside.",
    tryIt: "Pick a treatment to see the visit guide",
    project: "I’d like a website for my dental clinic. ",
    outline: "From a treatment name to a first visit.",
    steps: [
      ["Show the space", "Use a real photo of reception and a friendly introduction to the practice. A clear entrance photo or landmark is especially useful when several clinics share a building."],
      ["Give treatments a menu", "Group the services your practice offers into plain-language sections. For each one, explain who sees the patient, what the first appointment covers and what gets priced separately."],
      ["Put a face to a name", "Match each dentist to their qualifications, areas of practice, languages and available days. Link visiting specialists to the days they are in the clinic."],
      ["Make it easy to ask", "A parent asking about braces needs a different conversation from someone arranging a routine check-up. Start the enquiry with the selected service and let the desk take it from there."],
    ],
    questions: [
      ["Can we show fees without quoting every treatment?", "You can publish a fixed consultation fee, say what it includes and explain when the dentist provides a separate estimate. Send the wording and amounts you want patients to see."],
      ["Do we need before-and-after photographs?", "No. Team portraits, reception photos, a view of the treatment room and a clear first-visit guide can introduce your clinic without using patient photographs."],
      ["Can we show visiting days for specialists?", "Yes. Supply the schedule and a contact for changes. If the team needs to open and close slots itself, we can price that as a managed booking workflow."],
    ],
    related: ["doctors", "physio", "budget"],
  },
  restaurants: {
    title: "Restaurant Website Design & QR Menus in India",
    description: "Plan a mobile menu for your restaurant or café. Try a dish selector, see how a QR menu and WhatsApp orders work, and preview a 1–4 page site for ₹999.",
    headline: ["Websites for", "restaurants"],
    intro: "Let diners read your menu on a phone, pick something delicious and find out if the kitchen is still open.",
    tryIt: "Turn the menu to see the next dish",
    project: "I’d like a website for my restaurant or café. ",
    outline: "What’s on the menu tonight?",
    steps: [
      ["Give diners a quick answer", "Show the cuisine, neighbourhood, opening hours and last order time beside one great photograph. Make the menu the first link, especially for people scanning a code at the table."],
      ["Build a readable menu", "Send dish names, sections, prices, portion sizes and the dietary labels you use in the kitchen. We can typeset those as text so a guest can zoom in or search the page for a favourite."],
      ["Separate pickup and tables", "For a takeaway, start a WhatsApp message with the dish, quantity and pickup time. For a table, ask for the date and party size. Staff reply to confirm availability."],
      ["Help people find the door", "Add a map link, nearby landmark, parking details and a phone number. If the takeaway counter is around the corner, include a photo of that entrance too."],
    ],
    questions: [
      ["Can a printed QR code open our menu?", "Yes. Point the printed code at the menu page on your own domain. Keep that address when prices or dishes change so the same code on the tables keeps working."],
      ["Who can update the prices?", "For a fixed menu, agree on how often you’ll need edits when you request a preview. If your team changes specials every day, ask for a menu editor as the single workflow in a dashboard."],
      ["Can customers pay online?", "A menu with contact links lets your team handle the order. A cart that takes payment, checks stock and sends tickets to the kitchen needs a separate estimate. Tell us which ordering system you already use."],
    ],
    related: ["business", "salons", "budget"],
  },
  salons: {
    title: "Salon Website Design & Booking Links in India",
    description: "Try an interactive salon lookbook with service prices and timings. Plan a ₹999 website with a stylist gallery, location and WhatsApp appointment links.",
    headline: ["Websites for", "salons"],
    intro: "Turn the photo a client loves into a service they can ask for, with a starting price, chair time and the stylist’s name.",
    tryIt: "Flick through the salon lookbook",
    project: "I’d like a website for my salon. ",
    outline: "From a saved look to a chair in your salon.",
    steps: [
      ["Curate the looks", "Choose a handful of your own photographs that show the work you want more of. Use images you have permission to publish. Add the service and stylist to each caption."],
      ["Make pricing legible", "List the starting price and approximate chair time beside each service. For colour, say what changes the quote, such as length or a previous treatment, and when a consultation is needed."],
      ["Introduce the stylists", "Pair each stylist with a speciality, a few examples and the days they work. If a look takes two appointments, explain that before a client chooses a date."],
      ["Start the conversation", "Let the visitor ask for the look by name on WhatsApp. Include the branch, an option to request a preferred time and a link to any deposit or cancellation policy."],
    ],
    questions: [
      ["Can I use the photos from my salon’s social feed?", "Send the original photos you own and have permission to share. We can organise them by service and link out to your social profile for newer work."],
      ["What if prices change with hair length?", "Show a starting rate with clear examples for short, medium and long hair. Explain which extras affect the final price and when the stylist will confirm it."],
      ["Can clients choose a stylist and book online?", "A simple link can open your existing booking service. A new request queue for your team can fit a dashboard. Live availability across multiple chairs and deposits need a separate estimate."],
    ],
    related: ["business", "restaurants", "budget"],
  },
  business: {
    title: "Website Design for Small Businesses in India",
    description: "Plan a local business website around visits, enquiries or quotes. Try a florist example, choose the pages you need and request a free preview of a ₹999 site.",
    headline: ["Small business", "websites"],
    intro: "What should happen after someone finds you online? Give them a good reason to visit, call or ask for a quote.",
    tryIt: "Pick a reason to visit the flower shop",
    project: "I’d like a website for my small business. ",
    outline: "Build around one customer decision.",
    steps: [
      ["If people visit you", "A shop needs today’s hours, an entrance photo, a landmark and directions near the top. Try Home, Products and Visit. A florist could show which bouquets are usually ready for collection."],
      ["If you travel to them", "A mobile repair service can lead with the types of work it accepts, the localities it serves and any call-out charge. Try Services, Areas covered and Request a visit."],
      ["If every job needs a quote", "A photographer or event florist can show three completed jobs with the scope of each. Try Work, Packages, About and Enquire. Ask for the date, occasion and rough budget."],
      ["If you already sell on social media", "Give repeat questions a permanent answer on one small page. Put delivery areas, lead times, payment arrangements and a direct message link together. Share that page in your profile."],
    ],
    questions: [
      ["Is one page enough for a local business?", "Often, yes. If customers need one decision, one location and one way to contact you, start there. A long catalogue or several different services may deserve separate pages."],
      ["Can I keep my existing WhatsApp number and domain?", "Yes. Use the business number you already answer. If you own a domain, we can connect it for free. Tell us if it also handles company email so we can plan around the existing setup."],
      ["What should I collect before requesting a preview?", "Choose the customer action that matters most. Then send your business name, public contact details, hours, a few original photos and answers to the questions you hear most often."],
    ],
    related: ["restaurants", "salons", "budget"],
  },
  budget: {
    title: "Affordable Website Design in India from ₹999",
    description: "Estimate a website budget in rupees. Compare a ₹999 website, a ₹4,999 dashboard and capped custom work. See which costs to allow for after launch.",
    headline: ["Affordable", "web design"],
    intro: "What will your website cost? Pick what you need and see the build price in rupees, including what you’ll need to budget for separately.",
    tryIt: "Choose a plan to print your estimate",
    project: "",
    outline: "What goes into a website budget?",
    steps: [
      ["₹999 for a public website", "One to four pages share a single design fee. A café with a menu and a map pays the same build price as a one-page portfolio. You supply the text and pictures. See the private preview first and pay only if you approve."],
      ["₹4,999 for a site and dashboard", "Choose one job the business needs to manage, such as updating menu prices behind a login. The price includes the interface, database and server logic for that workflow. This plan replaces the ₹999 build fee."],
      ["₹1,200 an hour for custom work", "A five-hour limit puts a ceiling of ₹6,000 on the agreed work. If it takes three hours you pay ₹3,600. We agree on the scope and cap together and check with you before extending it."],
      ["Allow for running costs", "Connecting a domain you own is free. Check the registration and renewal prices with your registrar. We’ll discuss hosting and any recurring charges before you commit. Premium effects and ongoing edits are quoted separately."],
    ],
    questions: [
      ["Is ₹999 a monthly subscription?", "₹999 is the build price for the whole 1–4 page site. Your domain and hosting can have their own renewal dates. Ask for both the first-year cost and the renewal cost before buying them."],
      ["How can I keep the first version affordable?", "Use a WhatsApp enquiry link if someone can confirm orders manually. Start with the services you sell most often and use your own photos. Add a dashboard when you know exactly what your team needs to update."],
      ["What happens if I pass on the website preview?", "You owe ₹0 and the site stays private. The free preview applies to the ₹999 website. We agree on pricing and scope separately for a dashboard or hourly work."],
    ],
    related: ["business", "physio", "restaurants"],
  },
};

export const guides = directory.map(item => ({
  ...item,
  ...copy[item.id],
  path: "/" + item.slug,
}));

export type Guide = typeof guides[number];
