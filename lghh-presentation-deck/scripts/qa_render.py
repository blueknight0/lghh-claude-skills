#!/usr/bin/env python3
"""PPTX 렌더링 점검용: LibreOffice로 PDF → 슬라이드 JPG 변환.

맥의 LibreOffice는 백그라운드(headless) 모드에서 시스템 글꼴을 못 읽어 한글이 빈칸으로 나온다.
같은 폴더의 fonts_qa.conf(FONTCONFIG_FILE)로 시스템 글꼴 폴더를 읽고
맑은 고딕 → Apple SD Gothic Neo로 대체해 렌더링한다. 원본 파일은 바꾸지 않는다.

사용: python3 qa_render.py deck.pptx out_dir [2-5] (페이지 범위 선택), 환경변수 QA_DPI(기본 110)
필요: /Applications/LibreOffice.app, pdftoppm(poppler)
"""
import glob
import os
import shutil
import subprocess
import sys

src, outdir = sys.argv[1], sys.argv[2]
pages = sys.argv[3] if len(sys.argv) > 3 else None
here = os.path.dirname(os.path.abspath(__file__))
os.makedirs(outdir, exist_ok=True)
qa = os.path.join(outdir, "qa_render.pptx")
shutil.copyfile(src, qa)
for f in glob.glob(os.path.join(outdir, "slide-*.jpg")):
    os.remove(f)
pdf = os.path.join(outdir, "qa_render.pdf")
if os.path.exists(pdf):
    os.remove(pdf)
env = dict(os.environ,
           FONTCONFIG_FILE=os.path.join(here, "fonts_qa.conf"),
           PATH="/Applications/LibreOffice.app/Contents/MacOS:" + os.environ.get("PATH", ""))
subprocess.run(["soffice", "--headless", "--convert-to", "pdf", "--outdir", outdir, qa], env=env, capture_output=True)
if not os.path.exists(pdf):
    sys.exit("PDF 변환 실패: LibreOffice 설치·실행 여부 확인(brew install --cask libreoffice)")
args = ["pdftoppm", "-jpeg", "-r", os.environ.get("QA_DPI", "110")]
if pages:
    a, b = pages.split("-") if "-" in pages else (pages, pages)
    args += ["-f", a, "-l", b]
subprocess.run(args + [pdf, os.path.join(outdir, "slide")], check=True)
print("\n".join(sorted(glob.glob(os.path.join(outdir, "slide-*.jpg")))))
