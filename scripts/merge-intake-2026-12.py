#!/usr/bin/env python3
"""Merge data/new-cases-2026-12-05.json into the library. Idempotent."""
import json
import re
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
cases = json.loads((ROOT / "data" / "cases.json").read_text(encoding="utf-8"))
new = json.loads((ROOT / "data" / "new-cases-2026-12-05.json").read_text(encoding="utf-8"))
have = {case["id"] for case in cases}
added = [case for case in new if case["id"] not in have]
cases.extend(added)
(ROOT / "data" / "cases.json").write_text(
    json.dumps(cases, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
)

tax = json.loads((ROOT / "data" / "taxonomy.json").read_text(encoding="utf-8"))
cat_counts = Counter(case["category"] for case in cases)
src_counts = Counter(case["source"] for case in cases)
vol_counts = Counter(case["volume"] for case in cases)
tax["total"] = len(cases)
tax["asOf"] = "2026-12-05"
note = tax.get("notes", "")
extra = " 2026-12-05 增补 35 条已核验案例，并做成站内参考组件。既有条目的提示词未改。"
if "2026-12-05 增补 35" not in note:
    tax["notes"] = note.rstrip() + extra
for source in tax["sources"]:
    source["count"] = src_counts[source["id"]]
for category in tax["categories"]:
    category["count"] = cat_counts[category["id"]]
for volume in tax["volumes"]:
    volume["count"] = vol_counts[volume["id"]]
    for category in volume["categories"]:
        category["count"] = cat_counts[category["id"]]
(ROOT / "data" / "taxonomy.json").write_text(
    json.dumps(tax, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
)

library = {"taxonomy": tax, "cases": cases}
(ROOT / "docs" / "library.js").write_text(
    "/* Generated from data/cases.json and data/taxonomy.json. Do not edit by hand. */\n"
    "window.LIBRARY = " + json.dumps(library, ensure_ascii=False, separators=(",", ":")) + ";\n",
    encoding="utf-8",
)


def section(case):
    lines = [
        f"## {case['title']}",
        "",
        f"<a id=\"{case['id']}\"></a>",
        "",
        f"- 来源：{case['sourceLabel']}",
        f"- 作者：{case['author']}",
        f"- 日期：{case['date']}",
        f"- 子类：{case['subcategory']}",
        f"- 触发：{case['trigger']}",
        f"- 技术栈：{case['stack']}",
    ]
    if case.get("officialDemoUrl"):
        lines.append(f"- 官方演示：{case['officialDemoUrl']}")
    if case.get("originalUrl"):
        lines.append(f"- 原始出处：{case['originalUrl']}")
    lines.append(f"- 分册锚点：[{case['id']}]({case['canvasAnchor']})")
    lines.extend(["", case["description"], "", "链接：", ""])
    for link in case.get("links") or []:
        extra = "，".join(part for part in (link.get("site"), link.get("date")) if part)
        suffix = f"（{extra}）" if extra else ""
        title = link.get("title") or link["href"]
        lines.append(f"- [{title}]({link['href']}){suffix}")
    lines.extend(["", "### 提示词", "", "```", case["prompt"].rstrip("\n"), "```", ""])
    return "\n".join(lines)


by_cat = {}
for case in added:
    by_cat.setdefault(case["category"], []).append(case)

for cat_id, items in by_cat.items():
    path = ROOT / "categories" / f"{cat_id}.md"
    text = path.read_text(encoding="utf-8")
    pending = [case for case in items if f'id="{case["id"]}"' not in text]
    if not pending:
        continue
    text = re.sub(r"本类共 \d+ 条", f"本类共 {cat_counts[cat_id]} 条", text, count=1)
    toc = "\n".join(f"- [{case['title']}](#{case['id']})" for case in pending)
    marker = "## 目录\n"
    index = text.find(marker)
    if index >= 0:
        rest = text[index + len(marker) :]
        match = re.search(r"\n## ", rest)
        if match:
            at = index + len(marker) + match.start()
            text = text[:at] + "\n" + toc + text[at:]
    text = text.rstrip() + "\n\n" + "\n".join(section(case) for case in pending) + "\n"
    path.write_text(text, encoding="utf-8")

print(f"cases {len(cases)} added {len(added)}")
print("categories", dict(cat_counts))
print("sources", dict(src_counts))
print("volumes", dict(vol_counts))
