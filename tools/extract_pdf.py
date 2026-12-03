#!/usr/bin/env python3
"""기출 PDF에서 문제·보기·정답·PDF 해설·링크·그림을 뽑아 tools/raw/raw.json 으로 저장한다.

aws-course 폴더는 읽기만 한다 (PDF를 열어서 읽기만 함).

사용: python3 tools/extract_pdf.py [PDF 경로]
결과:
  tools/raw/raw.json       문제별 원문 (PDF 번호 1~725)
  tools/raw/report.txt     번호 검사 결과 (빠진 번호, 번호 표기 오류, 정답 못 찾음)
  public/data/img/qN-k.png 문제 그림 (문제 부분에 있는 그림만)
"""
from __future__ import annotations

import json
import os
import re
import sys
import warnings

warnings.filterwarnings("ignore")
import pymupdf as fitz  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DEFAULT_PDF = os.path.expanduser("~/Desktop/workspace/aws-course/test/자격증 기출.pdf")
RAW_DIR = os.path.join(ROOT, "tools", "raw")
IMG_DIR = os.path.join(ROOT, "public", "data", "img")
EXPECTED = 725

Q_RE = re.compile(r"^Q(\d+)\s*$")
CHOICE_RE = re.compile(r"^([A-H])\.\s*(.*)$")
ANSWER_RE = re.compile(r"^Answer\s*[:：]\s*([A-H](?:\s*[,，]?\s*[A-H])*)\s*$")
URL_START = re.compile(r"^https?://")
URL_CONT = re.compile(r"^[\w\-./#?=&%:~+]+$")


def page_stream(doc):
    """페이지 순서대로 ('line', text, page, y) / ('img', rect, page, y) 를 낸다."""
    for pno, page in enumerate(doc):
        items = []
        d = page.get_text("dict")
        for b in d["blocks"]:
            if b.get("type") != 0:
                continue
            for ln in b["lines"]:
                text = "".join(s["text"] for s in ln["spans"])
                if text.strip() == "":
                    continue
                x0, y0, _, _ = ln["bbox"]
                items.append((round(y0, 1), x0, "line", text.rstrip()))
        for img in page.get_images(full=True):
            xref = img[0]
            for r in page.get_image_rects(xref):
                if r.width < 20 or r.height < 20:
                    continue
                items.append((round(r.y0, 1), r.x0, "img", r))
        items.sort(key=lambda t: (t[0], t[1]))
        for y, _x, kind, val in items:
            yield (kind, val, pno, y)


def join_lines(lines):
    """PDF 줄바꿈을 없애고 한 문단으로 합친다. URL이 잘린 줄은 붙인다."""
    out = []
    for raw in lines:
        s = raw.strip()
        if not s:
            continue
        if out:
            prev = out[-1]
            last_tok = prev.split(" ")[-1]
            if URL_START.match(last_tok) and URL_CONT.match(s) and not URL_START.match(s):
                out[-1] = prev + s
                continue
            if re.search(r"[A-Za-z]-$", prev) and re.match(r"^[A-Za-z]", s):
                out[-1] = prev + s
                continue
        out.append(s)
    return " ".join(out)


def split_paragraph_lines(lines):
    """해설처럼 여러 문단인 글: URL·'설명' 머리·'A(O)' 머리를 기준으로 문단을 나눈다."""
    paras = [[]]
    for raw in lines:
        s = raw.strip()
        if not s:
            continue
        last = next((p for p in reversed(paras) if p), None)
        if last:
            prev = last[-1]
            last_tok = prev.split(" ")[-1]
            if URL_START.match(last_tok) and URL_CONT.match(s) and not URL_START.match(s):
                last[-1] = prev + s
                continue
        if URL_START.match(s):
            paras.append([s])
            paras.append([])
            continue
        if re.match(r"^설명\s*\d*\s*[:：]", s) or re.match(r"^[A-H]\s*\((O|X|o|x)\)", s):
            paras.append([s])
            continue
        paras[-1].append(s)
    return [join_lines(p) for p in paras if p]


def clean_url(u):
    """URL 뒤에 붙은 한글·괄호 등을 잘라 낸다."""
    m = re.match(r"https?://[\x21-\x7e]+", u)
    return m.group(0).rstrip(".,;:)]}'\"") if m else u


def main():
    pdf = sys.argv[1] if len(sys.argv) > 1 else DEFAULT_PDF
    doc = fitz.open(pdf)
    os.makedirs(RAW_DIR, exist_ok=True)
    os.makedirs(IMG_DIR, exist_ok=True)

    # 1) Q 머리글 기준으로 덩어리 나누기 (머리글이 나오는 순서 = PDF 번호)
    blocks = []
    for kind, val, pno, y in page_stream(doc):
        if kind == "line":
            m = Q_RE.match(val.strip())
            if m:
                blocks.append({"label": int(m.group(1)), "page": pno + 1, "items": []})
                continue
        if blocks:
            blocks[-1]["items"].append((kind, val, pno, y))

    report = [f"PDF: {pdf}", f"쪽 수: {doc.page_count}, 찾은 문제 머리글: {len(blocks)} (기대 {EXPECTED})"]

    questions = []
    for idx, b in enumerate(blocks, start=1):
        number = idx
        if b["label"] != number:
            report.append(f"번호 표기 오류: {b['page']}쪽의 'Q{b['label']}'은 순서상 Q{number} → Q{number}로 처리")
        stem_lines, choices, answer, links, expl_lines, images = [], [], [], [], [], []
        state = "stem"
        items = list(b["items"])
        # 'Answer:' 다음 줄에 정답 글자만 따로 나온 경우 (예: Q466) 한 줄로 합친다
        for i in range(len(items) - 1):
            if items[i][0] == "line" and re.match(r"^Answer\s*[:：]\s*$", items[i][1].strip()) and items[i + 1][0] == "line":
                k, v, pn, yy = items[i]
                items[i] = (k, v.strip() + " " + items[i + 1][1].strip(), pn, yy)
                items[i + 1] = ("skip", "", pn, yy)
        # 보기 그림 배치: 글자만 있는 "A." 줄 바로 앞이 그림이면 그림 먼저(예: Q477), 아니면 글자 먼저(예: Q710)
        label_first = True
        for i, it in enumerate(items):
            if i > 0 and it[0] == "line" and re.match(r"^A\.\s*$", it[1].strip()):
                label_first = items[i - 1][0] != "img"
                break
        for idx_item, (kind, val, pno, y) in enumerate(items):
            if kind == "skip":
                continue
            if kind == "img":
                if state in ("stem", "choices"):
                    k = len(images) + 1
                    fname = f"q{number}-{k}.png"
                    pix = doc[pno].get_pixmap(clip=val, dpi=170)
                    pix.save(os.path.join(IMG_DIR, fname))
                    img = {"src": f"data/img/{fname}", "where": state, "page": pno + 1,
                           "w": pix.width, "h": pix.height}
                    # 그림 바로 다음 줄이 보기 글자만 있는 줄("A.")이면 그림은 그 보기의 것 (예: Q477)
                    nxt = next((it for it in items[idx_item + 1:] if it[0] == "line"), None)
                    bare = re.match(r"^([A-H])\.\s*$", nxt[1].strip()) if nxt else None
                    if not label_first and bare and bare.group(1) == chr(ord("A") + len(choices)):
                        img["where"] = "choices"
                        img["choice"] = bare.group(1)
                    elif state == "choices":
                        img["choice"] = choices[-1]["label"]
                    images.append(img)
                continue
            s = val.strip()
            if state in ("stem", "choices") and re.search(r"(^|\s)Answer\s*[:：]", s) and not ANSWER_RE.match(s):
                # 보기 줄 끝에 'Answer:'가 붙어 나온 경우 (예: Q466) 나눠서 처리
                parts = re.split(r"(?:^|\s)(?=Answer\s*[:：])", s, maxsplit=1)
                head, tail = (parts[0], parts[1]) if len(parts) == 2 else ("", parts[0])
                if head.strip():
                    if state == "stem":
                        stem_lines.append(head)
                    else:
                        choices[-1]["lines"].append(head)
                am = re.match(r"Answer\s*[:：]\s*([A-H](?:\s*[,，]?\s*[A-H])*)\b(.*)$", tail)
                if am:
                    answer = re.findall(r"[A-H]", am.group(1))
                    state = "after_answer"
                    rest = am.group(2).strip()
                    if rest:
                        expl_lines.extend(re.split(r"(?=https?://)", rest))
                    continue
            if state in ("stem", "choices"):
                am = ANSWER_RE.match(s)
                if am:
                    answer = re.findall(r"[A-H]", am.group(1))
                    state = "after_answer"
                    continue
                cm = CHOICE_RE.match(s)
                expected_letter = chr(ord("A") + len(choices))
                if cm and cm.group(1) == expected_letter:
                    choices.append({"label": cm.group(1), "lines": [cm.group(2)]})
                    state = "choices"
                    continue
                if state == "stem":
                    stem_lines.append(s)
                else:
                    choices[-1]["lines"].append(s)
            else:
                expl_lines.append(s)

        source_url = None
        pdf_expl = []
        for p in split_paragraph_lines(expl_lines):
            if URL_START.match(p):
                rest = p[len(clean_url(p)):].strip()
                p = clean_url(p)
                if rest and rest not in ("참고:", "참고"):
                    pdf_expl.append(rest)
                if "examtopics.com" in p:
                    source_url = source_url or p
                elif p not in links:
                    links.append(p)
                continue
            if p.strip() in ("설명:", "설명:・", "설명", "설명 :"):
                continue
            pdf_expl.append(p)
        for p in pdf_expl:
            for u in [clean_url(x) for x in re.findall(r"https?://[^\s)\]]+", p)]:
                if "examtopics.com" not in u and u not in links:
                    links.append(u)

        q = {
            "number": number,
            "label": b["label"],
            "page": b["page"],
            "stem": join_lines(stem_lines),
            "choices": [{"label": c["label"], "text": join_lines(c["lines"])} for c in choices],
            "answer": answer,
            "sourceUrl": source_url,
            "pdfExplanation": pdf_expl,
            "links": links,
            "images": images,
        }
        if not answer:
            report.append(f"Q{number}: 정답 줄을 못 찾음 ({b['page']}쪽)")
        if len(choices) < 3:
            report.append(f"Q{number}: 보기가 {len(choices)}개뿐 ({b['page']}쪽)")
        for a in answer:
            if a not in [c["label"] for c in choices]:
                report.append(f"Q{number}: 정답 {a}가 보기에 없음")
        questions.append(q)

    nums = [q["number"] for q in questions]
    missing = [n for n in range(1, EXPECTED + 1) if n not in nums]
    report.append(f"뽑은 문제: {len(questions)} / 빠진 번호: {missing or '없음'}")
    report.append(f"그림이 있는 문제: {[q['number'] for q in questions if q['images']]}")
    multi = [q["number"] for q in questions if len(q["answer"]) > 1]
    report.append(f"정답이 여러 개인 문제({len(multi)}): {multi}")

    with open(os.path.join(RAW_DIR, "raw.json"), "w", encoding="utf-8") as f:
        json.dump(questions, f, ensure_ascii=False, indent=1)
    with open(os.path.join(RAW_DIR, "report.txt"), "w", encoding="utf-8") as f:
        f.write("\n".join(report) + "\n")
    print("\n".join(report))


if __name__ == "__main__":
    main()
