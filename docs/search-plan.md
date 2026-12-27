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
| [Mumbai](/website-design-mumbai) | website design Mumbai, local web designer for a Mumbai business | Three live local examples, directions by business type and a scope selector |
| [Project brief](/website-brief-template) | website brief template, website requirements checklist | Editable and printable page plan with business-specific examples |
| [Click to chat](/whatsapp-link-generator) | WhatsApp link generator India, QR code with prefilled message | A +91 link maker, downloadable QR code, instructions and a print test |

## Establish the baseline

The public check on 27 December 2026 found 13 sitemap pages on www. All returned HTTP 200 with their own canonical URLs. The planner's share image returned 404. A successful response says nothing about Google's selected canonical or the number of impressions. Keep Search Console data and project enquiries outside this repository.

1. In [Search Console](https://search.google.com/search-console) select the existing property. If needed, [verify the domain](https://support.google.com/webmasters/answer/9008080?hl=en) using the TXT record supplied by Google. Alternatively, for the URL-prefix property `https://www.ghostmade.in/`, set the HTML tag's **content value only** as `GOOGLE_SITE_VERIFICATION` in production and redeploy. Keep verification in place. Only one method is needed.
2. Submit [the sitemap](https://www.ghostmade.in/sitemap.xml) if it is not already listed. Check the Page indexing report for exclusions. Inspect the homepage, Mumbai, physiotherapy, website package and dashboard URLs first. Compare declared and selected canonicals. If a page is missing, check the live test and rendered content, fix concrete errors and [request a crawl](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl) once. Discovery and rankings are separate.
3. Export **Performance → Search results → Web → last 28 complete days → CSV**. Keep all devices initially. Export the preceding 28 days separately with identical filters. For a new site use two comparable shorter periods or just one export until a baseline exists. Save the date ranges, country, device and any filters with the files. Use the [Performance report](https://support.google.com/webmasters/answer/7576553?hl=en) for totals because rare queries may be omitted.
4. Run the local report below with Python 3.9 or newer. It reads the English Queries.csv directly, from a folder or from a ZIP. No login or network is required. The second file is optional. Keep the output private.

```sh
python3 scripts/search-report.py "$HOME/Downloads/current.zip" --previous "$HOME/Downloads/previous.zip"
```

## Decide what to change

- Use qualified enquiries and paid projects to choose commercial priorities. Track non-brand service clicks and impressions separately from free-tool traffic. Review query groups by hand. A query containing a service term can be research.
- Once a week, pick the strongest relevant query from the report. Apply that exact query filter in Search Console and look at Pages and Devices. Independent lists of queries and URLs cannot establish which page ranked. Verify the actual page before acting.
- At ten or more impressions and few clicks, check the page title, description and opening paragraph against the query. At average positions 11–20, look for a missing price detail, a relevant worked example, a clearer link or an unanswered objection. These are investigation prompts, not statistical evidence. Wait for repeat observations on sparse results.
- If two URLs overlap, clarify the decision each answers. A visitor comparing running costs needs the calculator. Someone ready to buy four pages needs the package. A new city page needs genuine local evidence.
- Log each change with the date, exact URL, query, previous text, reason and baseline. Compare equivalent periods once the page has been crawled again. Check mobile separately. Keep improvements that help the reader. Avoid attributing every change in traffic to the last edit.
- Server logs record accepted briefs by submitting path, plan and short reference. Count retries with the same reference once. Unknown means the referrer was missing or did not match a known page. A submission path does not establish the first landing page, search query, email delivery, or a payment. Reconcile with the inbox and the sales tracker.
- After changing routes, run `PORT=3421 npm run test:seo` against a production preview on that port. After release `GHOSTMADE_LIVE=1 npm run test:seo` checks the public HTML, images, headers, links and unknown URLs using GET and HEAD only.

## Editorial references

These pages follow Google’s guidance on [helpful content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content), [crawlable links](https://developers.google.com/search/docs/crawling-indexing/links-crawlable) and [controlling snippets](https://developers.google.com/search/docs/appearance/snippet). The interactive samples use `data-nosnippet` so illustrative addresses, consultation hours and product prices are excluded from eligible snippets. The text exports complement the HTML pages. Neither export is a ranking guarantee.
