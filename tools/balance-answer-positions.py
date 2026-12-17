#!/usr/bin/env python3
"""Spread multiple-choice correct answers across positions.

Most authored questions put the correct choice first, so a learner could pass
by always tapping the first option. This script moves the correct choice to a
balanced, deterministic position per question and rewrites the answer index.

Only the correct choice moves; the wrong choices keep their relative order, so
per-wrong-choice feedback that is ordered by wrong choices (for example META.wrong
in assets/linux-course-path.js) stays aligned.

Usage: python3 tools/balance-answer-positions.py [--check]
  --check  exit 1 if any file would change (no writes).
"""
import hashlib
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

# Files whose choice questions are shown in the app. python-lab-content.json is
# already balanced and pairs each choice with a reason, so it is left alone.
OBJECT_FILES = [
    "assets/lessons-ko.js",
    "assets/lessons-en.js",
    "v452-curriculum.js",
    "v456-unit4-data.js",
    "v458-unit5-data.js",
    "v461-unit6-oop.js",
    "deep-learning.html",
    "linux-crash-course.html",
    "assets/ml-foundations.js",
    "assets/python-focused-review.js",
]
TUPLE_FILES = ["linux-course.html"]

CHOICES_RE = re.compile(r'(["\']?choices["\']?\s*:\s*)\[')
ANSWER_RE = re.compile(r'(\s*,\s*["\']?answer["\']?\s*:\s*)(\d+)')
ID_RE = re.compile(r'["\']?id["\']?\s*:\s*["\']([^"\']+)["\']')
TUPLE_RE = re.compile(r'\[\s*"(Lv\d)"\s*,\s*')


def read_string(s, i):
    """Return index just past the JS string literal starting at s[i]."""
    quote = s[i]
    assert quote in "\"'`", (i, s[i:i + 20])
    j = i + 1
    while True:
        c = s[j]
        if c == "\\":
            j += 2
            continue
        if c == quote:
            return j + 1
        j += 1


def parse_array(s, start):
    """Parse a flat array of string literals beginning at s[start] == '['.

    Returns (elements as raw source text, separators between them, end index).
    """
    assert s[start] == "["
    i = start + 1
    elements, seps = [], []
    lead = ""
    while True:
        k = i
        while s[k] in " \t\r\n":
            k += 1
        if s[k] == "]":
            return elements, seps, lead, s[i:k], k + 1
        if not elements:
            lead = s[i:k]
        end = read_string(s, k)
        elements.append(s[k:end])
        m = re.compile(r"\s*(,)?\s*").match(s, end)
        sep = m.group(0)
        if m.group(1) is None:
            # Last element: the whitespace before ']' is the tail.
            if s[m.end()] != "]":
                raise ValueError("unexpected token at %d: %r" % (m.end(), s[m.end():m.end() + 20]))
            return elements, seps, lead, sep, m.end() + 1
        seps.append(sep)
        i = m.end()
        lead_next = ""


def rebuild(elements, seps, lead, tail):
    out = "[" + lead
    for n, el in enumerate(elements):
        out += el
        if n < len(seps):
            out += seps[n]
    return out + tail + "]"


def move(elements, answer, target):
    correct = elements[answer]
    rest = elements[:answer] + elements[answer + 1:]
    return rest[:target] + [correct] + rest[target:]


def unquote(raw):
    # Good enough for comparing choice text before and after a move.
    return raw[1:-1]


def plan_targets(items, salt):
    """Assign balanced positions: rank items by hash within each choice count."""
    groups = {}
    for item in items:
        groups.setdefault(item["n"], []).append(item)
    for n, group in groups.items():
        ranked = sorted(group, key=lambda it: hashlib.sha256((salt + it["key"]).encode()).hexdigest())
        if len(ranked) == 1:
            item = ranked[0]
            item["target"] = int(hashlib.sha256((salt + item["key"]).encode()).hexdigest(), 16) % n
            continue
        for rank, item in enumerate(ranked):
            item["target"] = rank % n


def collect_object_items(text):
    items = []
    for m in CHOICES_RE.finditer(text):
        start = m.end() - 1
        elements, seps, lead, tail, end = parse_array(text, start)
        am = ANSWER_RE.match(text, end)
        if not am:
            continue
        before = text[max(0, m.start() - 4000):m.start()]
        ids = ID_RE.findall(before)
        # The key must not depend on choice order, so reruns are stable.
        key = ids[-1] if ids else "|".join(sorted(elements))
        items.append({
            "start": start, "end": end, "answer_span": am.span(2),
            "elements": elements, "seps": seps, "lead": lead, "tail": tail,
            "answer": int(am.group(2)), "n": len(elements), "key": key + "|" + elements[int(am.group(2))],
        })
    return items


def collect_tuple_items(text):
    items = []
    for m in TUPLE_RE.finditer(text):
        q_start = m.end()
        q_end = read_string(text, q_start)
        cm = re.compile(r"\s*,\s*").match(text, q_end)
        start = cm.end()
        if text[start] != "[":
            continue
        elements, seps, lead, tail, end = parse_array(text, start)
        am = re.compile(r"(\s*,\s*)(\d+)").match(text, end)
        items.append({
            "start": start, "end": end, "answer_span": am.span(2),
            "elements": elements, "seps": seps, "lead": lead, "tail": tail,
            "answer": int(am.group(2)), "n": len(elements),
            "key": text[q_start:q_end] + "|" + elements[int(am.group(2))],
        })
    return items


def balance(path, tuples=False):
    text = path.read_text(encoding="utf-8")
    items = collect_tuple_items(text) if tuples else collect_object_items(text)
    expected = len(re.findall(r'\[\s*"Lv\d"', text)) if tuples else len(re.findall(r'["\']?answer["\']?\s*:\s*\d', text))
    if len(items) != expected:
        raise SystemExit("%s: found %d choice questions but %d answers" % (path, len(items), expected))
    # Lessons in Korean and English share ids, so salt by id only for those.
    salt = "meowde-lessons" if path.name.startswith("lessons-") else path.name
    if path.name.startswith("lessons-"):
        for item in items:
            item["key"] = item["key"].split("|", 1)[0]
    plan_targets(items, salt)
    out, pos = [], 0
    for item in items:
        if not 0 <= item["answer"] < item["n"]:
            raise SystemExit("%s: answer out of range for %s" % (path, item["key"]))
        moved = move(item["elements"], item["answer"], item["target"])
        assert unquote(moved[item["target"]]) == unquote(item["elements"][item["answer"]])
        assert sorted(moved) == sorted(item["elements"])
        out.append(text[pos:item["start"]])
        out.append(rebuild(moved, item["seps"], item["lead"], item["tail"]))
        a0, a1 = item["answer_span"]
        out.append(text[item["end"]:a0])
        out.append(str(item["target"]))
        pos = a1
    out.append(text[pos:])
    return text, "".join(out), items


def main():
    check = "--check" in sys.argv
    changed = []
    for rel, tuples in [(f, False) for f in OBJECT_FILES] + [(f, True) for f in TUPLE_FILES]:
        path = ROOT / rel
        before, after, items = balance(path, tuples)
        counts = {}
        for item in items:
            counts[item["target"]] = counts.get(item["target"], 0) + 1
        print("%-34s %3d questions, positions %s" % (rel, len(items), dict(sorted(counts.items()))))
        top = max(counts.values()) if counts else 0
        if len(items) >= 4 and top > len(items) / 2:
            raise SystemExit("%s: one position holds %d of %d correct answers" % (rel, top, len(items)))
        if before != after:
            changed.append(rel)
            if not check:
                path.write_text(after, encoding="utf-8")
    if check and changed:
        print("would change: " + ", ".join(changed))
        sys.exit(1)


if __name__ == "__main__":
    main()
