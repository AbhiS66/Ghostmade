# Ghostmade search plan

Use the page that best answers the visitor’s next decision. The search phrases below are hypotheses to check in Search Console. They carry no assumptions about monthly volume or ranking.

## Page map

| Destination | Searches to watch | What the visitor gets |
| --- | --- | --- |
| [Home](/) | Ghostmade, web design and development studio India | A comparison of the studio’s services, styles and prices |
| [Portfolio](/portfolio) | Ghostmade portfolio, physiotherapy website examples | Live client links and paired phone and desktop previews |
| [Website package](/services/website-design) | 4 page website package, custom website ₹999 | Exact scope, preview terms and a bakery menu example |
| [Website and dashboard](/services/website-dashboard) | website with admin panel, booking dashboard development | Both sides of an appointment request and a one-workflow estimate |
| [Custom development](/services/custom-software) | custom software hourly rate India, client portal development | Example of a custom workflow and how a cap works |
| [Physiotherapists](/website-for-physiotherapists) | physiotherapy clinic website design, home physiotherapy website | Clinic and home visit routes, three Mumbai client websites and a brief checklist |
| [Doctors](/website-for-doctors) | website design for doctors, clinic appointment website | Consulting hours by branch, reception links and a guide to appointment requests |
| [Dentists](/website-for-dentists) | dental clinic website design, website for dentists | A treatment selector and a first-visit plan |
| [Restaurants](/website-for-restaurants) | restaurant website design India, QR menu website, WhatsApp order link | A swipeable menu and a way to keep printed QR codes useful through menu changes |
| [Salons](/website-for-salons) | salon website design, hair salon price list website | A lookbook with sample prices, time estimates and booking options |
| [Small businesses](/website-for-small-businesses) | small business website design India, website with WhatsApp enquiry | A local shop example and page choices for visits, delivery and quotes |
| [Cost calculator](/affordable-website-design) | affordable website design India, website cost calculator, website under ₹1,000 | A working estimate, separate running costs and an editable budget cap |

## After launch

1. Confirm that the deployment serves the production host. In a verified Search Console property, submit [the sitemap](https://www.ghostmade.in/sitemap.xml). Use URL Inspection for the homepage, physiotherapy guide and calculator first.
2. Review each page’s search queries, impressions, clicks and click-through rate in the Performance report once impressions accumulate. Compare equivalent date ranges and check mobile separately. Treat the plan, scope and cost URLs as different decisions. If two URLs compete for the same queries, read their snippets and clarify the answer on the better match.
3. Compare recurring questions in real enquiries with the questions on the pages. A useful next case study would show a specific branch or booking decision and a client-approved outcome. Publish only substantiated results. Avoid city variants that repeat the same information.
4. Keep prices, preview terms and client links current. The industry directory feeds the page list, sitemap and text exports. Run `PORT=3421 npm run test:seo` against a local production server on that port after changing paths or metadata.

## Editorial references

These pages follow Google’s guidance on [helpful content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content), [crawlable links](https://developers.google.com/search/docs/crawling-indexing/links-crawlable) and [controlling snippets](https://developers.google.com/search/docs/appearance/snippet). The interactive samples use `data-nosnippet` so illustrative addresses, consultation hours and product prices are excluded from eligible snippets. The text exports complement the HTML pages. Neither export is a ranking guarantee.
