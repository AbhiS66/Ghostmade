import { effectPricing } from "@/lib/effects";
import { servicePlans, type Example } from "../studio/data";

type ServiceCopy = {
  title: string;
  heading: string;
  description: string;
  intro: string;
  demo: Example;
  demoLabel: string;
  sections: [string, string][];
};

const copy: Record<typeof servicePlans[number]["id"], ServiceCopy> = {
  website: {
    title: "₹999 Website Design Package | 1–4 Custom Pages",
    heading: "Custom 1–4 page websites",
    description: "Get a custom 1–4 page website for ₹999. See a private preview before paying, with mobile layouts, maps and WhatsApp links included.",
    intro: "Give customers one place to see your work, find your shop and get in touch. Preview the whole site before you decide to pay.",
    demo: "croissant",
    demoLabel: "Try the bakery menu",
    sections: [
      ["What does ₹999 cover?", "The price covers the whole site, from one to four pages. A bakery could use Home for its bestsellers, Menu for prices, About for its story and Visit for opening hours, directions and a WhatsApp link. A photographer might use the same space for a portfolio and an enquiry page."],
      ["What do I send?", "Start with your business name, a few lines about what you do and the action you want visitors to take. Send the photos, text and contact details you want on the site. We’ll design the pages for phones and larger screens and share a private preview."],
      ["When do I pay?", "Pay ₹999 if you like the preview. If you pass, the preview stays private and you owe nothing. We’ll connect a domain you already own for free. New domain registration and renewals cost extra, and we’ll discuss hosting costs before you commit."],
      ["What if I need orders or bookings?", "A menu with a WhatsApp link fits this plan. If you want to store orders, approve requests or edit stock behind a login, look at the site and dashboard plan."],
      ["Do premium effects cost extra?", effectPricing],
    ],
  },
  dashboard: {
    title: "Website with Admin Panel from ₹4,999 in India",
    heading: "Website with an admin panel",
    description: "Manage bookings or stock with a custom website and private dashboard for ₹4,999. Includes a database, login and one workflow. Try a booking demo.",
    intro: "A private dashboard lets your team approve booking requests or update stock. Choose one workflow and try it from both sides.",
    demo: "ridge",
    demoLabel: "Try both sides of a booking",
    sections: [
      ["How does a booking work?", "Try the cabin demo. Choose dates as a guest, send a request and open the host inbox. Approve or decline the stay, then switch back to see the guest’s status. The demo uses sample data, so you can explore without making a reservation."],
      ["What’s included in ₹4,999?", "We build the customer or staff interface, the server logic and a database for one workflow. A private login gives you a dashboard where you can review and update records. For a stock tracker, that could mean a product list, quantities and a way to correct a count."],
      ["What should my brief include?", "Describe one real request from start to finish. Who submits it? Which fields matter? Who can make a change, and what should the customer see afterwards? A blank booking form or a list of spreadsheet headings is a good starting point."],
      ["When is a custom system a better fit?", "A single booking queue fits this plan. Connecting it to invoices, multiple staff roles or a separate inventory system adds more steps. We’ll estimate that work separately and agree on a spending limit with you."],
    ],
  },
  custom: {
    title: "Custom Software Development at ₹1,200 per Hour",
    heading: "Custom software development",
    description: "Plan a client portal, role-based workflow or integration with Ghostmade. Custom development costs ₹1,200 per hour with an agreed cap before work starts.",
    intro: "Connect the steps between a customer request and a finished job. Agree on the scope, hours and spending limit before work begins.",
    demo: "gulp",
    demoLabel: "Try a custom pack builder",
    sections: [
      ["What can we build?", "A repair shop might need a portal where customers check progress, technicians record parts and an owner approves invoices. Each person sees a different part of the same job. We map those permissions and the handoffs between them before writing code."],
      ["How do integrations fit in?", "Tell us which tools already hold your data and what you enter twice. For example, a pack builder can calculate quantities on the page. A custom integration could then check stock and send the selected items to an order system. We’ll review the available APIs before quoting."],
      ["How does the hourly cap work?", "At ₹1,200 an hour, a five-hour cap sets a maximum of ₹6,000 for the agreed work. If it takes three hours, you pay ₹3,600. If we need more time, we pause and ask before going over the cap."],
      ["How do I get an estimate?", "Describe the most time-consuming step, who handles it and what a successful result looks like. Include the tools involved and any budget limit. You can suggest an hour cap in the project form and see the total as you adjust it."],
    ],
  },
};

export const services = servicePlans.map(plan => ({
  ...plan,
  ...copy[plan.id],
  path: "/services/" + plan.slug,
}));
export type Service = typeof services[number];
