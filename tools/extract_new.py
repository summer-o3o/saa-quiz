#!/usr/bin/env python3
"""새 기출 PDF(자격증 기출2.pdf)에서 문제·보기·정답·PDF 해설을 뽑아 tools/raw/raw2.json 으로 저장한다.

이 두 PDF는 슬라이드 형식이다: 분류 표지 쪽 → "문제 N" 쪽(문제·보기) → "해설" 쪽(정답 분석·오답 분석).
문제 번호는 분류마다 1부터 다시 시작하므로, 전체 번호는 Q726부터 이어서 붙인다.
(자격증 기출4.pdf는 서비스 요약 노트라 문제가 없다.)
aws-course 폴더는 읽기만 한다.

줄 합치기: 기출2는 단어 단위로 줄을 바꾸므로 항상 띄어 쓴다("(SLA) 으로"는 normalize.ts가 붙임).
"char" 방식은 글자 단위로 줄을 바꾸는 PDF용: 줄 끝에 빈칸이 남아 있을 때만 띄어 쓴다.

사용: python3 tools/extract_new.py
결과: tools/raw/raw2.json, tools/raw/report2.txt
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
TEST_DIR = os.path.expanduser("~/Desktop/workspace/aws-course/test")
# (태그, 파일, 줄 합치기 방식)
SOURCES = [("기출2", "자격증 기출2.pdf", "word")]
RAW_DIR = os.path.join(ROOT, "tools", "raw")
FIRST_NUMBER = 726

Q_RE = re.compile(r"^문제\s*(\d+)$")
CHOICE_RE = re.compile(r"^([A-H])\.\s*(.*)$", re.S)
# "(A)", "(A, C)", "(A), (C)", "(A) , (B), (C)" 모두 받는다
LETTER_GROUP = r"((?:\(\s*[A-H](?:\s*[,，/]\s*[A-H])*\s*\)\s*[,，]?\s*)+)"
ANS_RE = re.compile(r"^정답\s*분석\s*" + LETTER_GROUP + r"[:：]?\s*(.*)$", re.S)
WRONG_RE = re.compile(r"^" + LETTER_GROUP + r"[:：]?\s*(.*)$", re.S)
# 기출2 분류 표지는 앞뒤 분류까지 함께 보여 줘서 이름을 순서대로 정해 둔다
CATEGORIES_2 = ["AWS S3", "스토리지", "데이터 전송", "데이터베이스", "컴퓨팅 - 1", "컴퓨팅 - 2", "컴퓨팅 - 3",
                "네트워크", "데이터 분석", "보안", "비용 관리"]
URL_RE = re.compile(r"https?://[\x21-\x7e]+")


def page_lines(page):
    """(y, x, 글자 크기, 원문) — 원문은 줄 끝 빈칸을 남긴다 ("char" 줄 합치기에 씀)."""
    out = []
    for b in page.get_text("dict")["blocks"]:
        if b.get("type") != 0:
            continue
        for ln in b["lines"]:
            raw = "".join(s["text"] for s in ln["spans"]).lstrip()
            if raw.strip() in ("", "•", "●", "-"):
                continue
            out.append((round(ln["bbox"][1]), round(ln["bbox"][0]), ln["spans"][0]["size"], raw))
    out.sort(key=lambda t: (t[0], t[1]))
    return out


def joiner(how):
    def join(lines):
        out = ""
        for raw in lines:
            if not raw.strip():
                continue
            if not out:
                out = raw
            elif how == "word" or out[-1].isspace():
                out = out.rstrip() + " " + raw
            else:
                out += raw
        return re.sub(r"\s+", " ", out).strip()
    return join


def letters(s):
    return re.findall(r"[A-H]", s)


def parse(tag, path, how, start_number, report):
    join = joiner(how)
    doc = fitz.open(path)
    questions = []
    categories = []
    cur = None
    mode = None
    for pno, page in enumerate(doc):
        lines = page_lines(page)
        if not lines:
            continue
        big = [t for t in lines if t[2] >= 60]
        if big:
            # 분류 표지 쪽. 기출2는 "01 AWS S3"처럼 번호(큰 글씨) + 이름, 다른 PDF는 이름만 큰 글씨
            k = len(categories)
            if tag == "기출2":
                name = CATEGORIES_2[k]
            else:
                name = " ".join(t[3].strip() for t in big)
            categories.append(re.sub(r"\s*\(Storage\)", "", name).strip())
            continue
        for _y, _x, size, raw in lines:
            text = raw.strip()
            m = Q_RE.match(text)
            if m and size >= 28:
                cur = {
                    "label": int(m.group(1)), "page": pno + 1, "category": categories[-1] if categories else "",
                    "stem": [], "choices": [], "answer": [], "keyword": [], "correct": [], "wrong": {}, "extra": [],
                    "_w": None,
                }
                questions.append(cur)
                mode = "stem"
                continue
            if cur is None:
                continue
            if text == "해설" and size >= 28:
                mode = "expl"
                continue
            if mode in ("stem", "choices"):
                cm = CHOICE_RE.match(raw)
                if cm and cm.group(1) == chr(ord("A") + len(cur["choices"])):
                    cur["choices"].append({"label": cm.group(1), "lines": [cm.group(2)]})
                    mode = "choices"
                elif mode == "stem":
                    cur["stem"].append(raw)
                else:
                    cur["choices"][-1]["lines"].append(raw)
                continue
            # 해설 부분
            if text.startswith("정답 키워드"):
                mode = "keyword"
                cur["keyword"].append(re.sub(r"^정답 키워드\s*[:：]\s*", "", raw))
                continue
            am = ANS_RE.match(raw)
            if am:
                cur["answer"] = letters(am.group(1))
                mode = "correct"
                if am.group(2).strip():
                    cur["correct"].append(am.group(2))
                continue
            if re.match(r"^오답\s*분석\s*[:：]?$", text):
                mode = "wrong"
                continue
            if mode == "wrong":
                wm = WRONG_RE.match(raw)
                if wm:
                    key = ",".join(letters(wm.group(1)))
                    cur["wrong"].setdefault(key, []).append(wm.group(2))
                    cur["_w"] = key
                elif cur["_w"]:
                    cur["wrong"][cur["_w"]].append(raw)
                else:
                    cur["extra"].append(raw)
                continue
            if mode == "keyword":
                cur["keyword"].append(raw)
            elif mode == "correct":
                cur["correct"].append(raw)
            else:
                cur["extra"].append(raw)

    out = []
    for i, q in enumerate(questions):
        number = start_number + i
        choices = [{"label": c["label"], "text": join(c["lines"])} for c in q["choices"]]
        correct = join(q["correct"])
        wrong = {}
        for k, v in q["wrong"].items():
            for lab in k.split(","):
                wrong[lab] = join(v)
        keyword = join(q["keyword"])
        extra = join(q["extra"])
        links = []
        for s in [correct, *wrong.values(), extra]:
            for u in URL_RE.findall(s):
                u = u.rstrip(".,;:)]}'\"")
                if u not in links:
                    links.append(u)
        pdf_expl = []
        if keyword:
            pdf_expl.append(f"정답 키워드: {keyword}")
        if correct:
            pdf_expl.append(f"정답 분석 ({', '.join(q['answer'])}): {correct}")
        for lab in sorted(wrong):
            pdf_expl.append(f"({lab}) {wrong[lab]}")
        if extra:
            pdf_expl.append(extra)
        rq = {
            "number": number,
            "label": q["label"],
            "page": q["page"],
            "stem": join(q["stem"]),
            "choices": choices,
            "answer": q["answer"],
            "sourceUrl": None,
            "pdfExplanation": pdf_expl,
            "links": links,
            "images": [],
            "source": f"{tag} {q['category']} 문제 {q['label']}",
            "category": q["category"],
            "pdfCorrect": correct,
            "pdfWrong": wrong,
            "keyword": keyword,
        }
        where = f"Q{number} ({rq['source']}, {q['page']}쪽)"
        if not q["answer"]:
            report.append(f"{where}: 정답을 못 찾음")
        if len(choices) < 3:
            report.append(f"{where}: 보기가 {len(choices)}개")
        for a in q["answer"]:
            if a not in [c["label"] for c in choices]:
                report.append(f"{where}: 정답 {a}가 보기에 없음")
        missing = [c["label"] for c in choices if c["label"] not in q["answer"] and c["label"] not in wrong]
        if missing:
            report.append(f"{where}: 오답 분석이 없는 보기 {missing}")
        if extra:
            report.append(f"{where}: 분류 못 한 해설 줄 {extra[:80]}")
        out.append(rq)
    report.append(f"{tag}: {len(out)}문제 · 분류 {categories}")
    return out


def main():
    os.makedirs(RAW_DIR, exist_ok=True)
    report = []
    allq = []
    n = FIRST_NUMBER
    for tag, fname, how in SOURCES:
        qs = parse(tag, os.path.join(TEST_DIR, fname), how, n, report)
        allq.extend(qs)
        n += len(qs)
    report.append(f"합계 {len(allq)}문제 (Q{FIRST_NUMBER}~Q{n - 1})")
    with open(os.path.join(RAW_DIR, "raw2.json"), "w", encoding="utf-8") as f:
        json.dump(allq, f, ensure_ascii=False, indent=1)
    with open(os.path.join(RAW_DIR, "report2.txt"), "w", encoding="utf-8") as f:
        f.write("\n".join(report) + "\n")
    print("\n".join(report))


if __name__ == "__main__":
    sys.exit(main())
