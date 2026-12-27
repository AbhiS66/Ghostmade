"""Read Search Console Performance CSV exports offline. No Google credentials needed."""

import argparse
import csv
import html
import io
import math
import re
import zipfile
from pathlib import Path


BRAND = re.compile(r"ghost[\W_]*made", re.I)
TOOL = re.compile(r"wa\.me|(?:whats\s*app|qr).*(?:maker|create|generator|generate|link|code)|"
                  r"(?:create|generate).*whats\s*app|(?:design|website|project) brief", re.I)
BUYER = re.compile(r"web\s*(?:site|designer?|develop\w*)|वеб|software|dashboard|admin panel|"
                   r"booking system|design studio|वेबसाइट|वेब डिजाइन", re.I)
SEGMENTS = ("Ghostmade", "Business & service searches", "Free tools & templates", "Other non-brand")


def segment(term):
    if BRAND.search(term):
        return SEGMENTS[0]
    if TOOL.search(term) and not re.search(r"web\s*(?:site|design).*(?:with|for) ", term, re.I):
        return SEGMENTS[2]
    if BUYER.search(term):
        return SEGMENTS[1]
    return SEGMENTS[3]


def read_export(path):
    if zipfile.is_zipfile(path):
        with zipfile.ZipFile(path) as archive:
            choices = [f for f in archive.infolist() if Path(f.filename).name.lower() == "queries.csv"]
            if len(choices) != 1:
                raise ValueError("Expected one Queries.csv inside a Search Console Performance ZIP.")
            if choices[0].file_size > 8_000_000:
                raise ValueError("Unexpectedly large query export. Please pass the CSV directly.")
            data = archive.read(choices[0])
    else:
        data = (path / "Queries.csv" if path.is_dir() else path).read_bytes()
    stream = io.StringIO(data.decode("utf-8-sig"), newline="")
    reader = csv.DictReader(stream)
    fields = {key.strip().casefold(): key for key in reader.fieldnames or []}
    query = fields.get("top queries") or fields.get("query") or fields.get("queries")
    if not query or not {"clicks", "impressions", "position"}.issubset(fields):
        raise ValueError("Use an English Queries.csv export for a single date range, without comparison columns.")
    rows = {}
    for row in reader:
        term = (row[query] or "").strip().casefold()
        if not term:
            continue
        try:
            clicks, views = (int(row[fields[key]].replace(",", "")) for key in ("clicks", "impressions"))
            pos = float(row[fields["position"]])
            if not (0 <= clicks <= views and 0 < pos < math.inf) or term in rows:
                raise ValueError
        except (ValueError, TypeError, AttributeError):
            raise ValueError(f"Check row {reader.line_num} for duplicate queries or invalid numbers.") from None
        rows[term] = (clicks, views, pos)
    return rows


def label(raw):
    # Keep the report private. Hide common contact details and escape Markdown.
    text = re.sub(r"\S+@\S+|(?:\+?\d[ .()-]*){8,}", "[redacted]", raw)
    return html.escape(re.sub(r"([\\|\[\]*_~`])", r"\\\1", " ".join(text.split())))


def change(value, old):
    return f"{value - old:+,}" if old is not None else "—"


def totals(rows, group):
    values = [stats for name, stats in rows.items() if group == segment(name)]
    return sum(v[0] for v in values), sum(v[1] for v in values)


def report(now, previous, minimum):
    print("# Ghostmade • Google search review\n")
    print("Only queries visible in this export are counted. Google may omit queries. "
          "Groups are estimates of intent. A dash means there is no matching comparison.\n")
    print("| Query group | Clicks | Δ clicks | Impressions | Δ impressions | CTR |")
    print("|---|---:|---:|---:|---:|---:|")
    for group in SEGMENTS:
        c, i = totals(now, group)
        pc, pi = totals(previous, group) if previous is not None else (None, None)
        ctr = f"{100*c/i:.1f}%" if i else "—"
        print(f"| {group} | {c:,} | {change(c, pc)} | {i:,} | {change(i, pi)} | {ctr} |")

    print(f"\n## Where to investigate first\n\nShow up to 10 queries per group with ≥{minimum} impressions. "
          "The cutoffs below are review prompts. Filter by the exact query in Search Console, "
          "then check Pages and Devices before editing. Average position varies by search.\n")
    for group in SEGMENTS[1:]:
        targets = []
        for name, (c, i, pos) in now.items():
            if segment(name) != group or i < minimum:
                continue
            prior = (previous or {}).get(name)
            if prior and c < prior[0] and i < prior[1]:
                action = "Check indexing, page changes and demand"
            elif pos <= 10 and c/i < 0.02:
                action = "Read the snippet and first answer together"
            elif 10 < pos <= 20:
                action = "Check the answer, proof and supporting links"
            elif c:
                action = "Check the route to a relevant enquiry"
            else:
                action = "Confirm relevance before investing"
            targets.append((i, name, c, pos, prior, action))
        if not targets:
            print(f"**{group}** — No queries meet the threshold. Wait for more evidence.\n")
            continue
        print(f"### {group}\n")
        print("| Query | Clicks | Δ clicks | Impressions | Δ impressions | CTR | Avg. position | Review |")
        print("|---|---:|---:|---:|---:|---:|---:|---|")
        for i, name, c, pos, prior, action in sorted(targets, reverse=True)[:10]:
            pc, pi = prior[:2] if prior else (None, None)
            print(f"| {label(name)} | {c:,} | {change(c, pc)} | {i:,} | {change(i, pi)} "
                  f"| {100*c/i:.1f}% | {pos:.1f} | {action} |")
        print()
    if previous is not None:
        missing = [name for name, (_, views, _) in previous.items()
                   if views >= minimum and name not in now and not BRAND.search(name)]
        if missing:
            print("## Previously visible queries missing from this export\n")
            print("Check filters and data coverage before drawing conclusions.\n")
            for name in sorted(missing, key=lambda t: previous[t][1], reverse=True)[:10]:
                print(f"- {label(name)} ({previous[name][1]:,} earlier impressions)")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("current", type=Path, help="Performance ZIP, extracted directory or Queries.csv")
    parser.add_argument("--previous", type=Path, help="Previous export with the same duration and filters")
    parser.add_argument("--minimum", type=int, default=10, help="Minimum impressions to list a query")
    args = parser.parse_args()
    if args.minimum < 1:
        parser.error("--minimum must be positive")
    try:
        report(read_export(args.current), read_export(args.previous) if args.previous else None, args.minimum)
    except (OSError, csv.Error, ValueError, zipfile.BadZipFile) as error:
        parser.error(str(error))
