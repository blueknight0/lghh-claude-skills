#!/usr/bin/env python3
"""HTML 목업 → PNG(헤드리스 Edge·Chrome). 장표에 넣을 화면 목업·도식을 그릴 때 쓴다.

사용: python snap_html.py page.html out.png 1200 700 [배율=2]
- 폭·높이는 CSS 픽셀(body 크기와 맞춤). 배율 2면 PNG는 2400×1400
- 윈도우 Edge는 저장 경로에 한글이 있으면 실패하므로 임시 폴더(영문 경로)에 찍고 옮긴다
"""
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

CANDIDATES = [
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser",
]


def main():
    if len(sys.argv) < 5:
        print(__doc__)
        sys.exit(2)
    html, out, w, h = Path(sys.argv[1]).resolve(), Path(sys.argv[2]).resolve(), int(sys.argv[3]), int(sys.argv[4])
    scale = sys.argv[5] if len(sys.argv) > 5 else "2"
    browser = next((c for c in CANDIDATES if os.path.exists(c)), None)
    if not browser:
        sys.exit("Edge·Chrome을 찾지 못함")
    tmp = Path(tempfile.mkdtemp(prefix="snap_"))
    shot = tmp / "shot.png"
    cmd = [browser, "--headless", "--disable-gpu", "--hide-scrollbars", f"--force-device-scale-factor={scale}",
           f"--window-size={w},{h}", f"--screenshot={shot}", html.as_uri()]
    subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=120)
    if not shot.exists():
        sys.exit("캡처 실패: " + " ".join(cmd))
    out.parent.mkdir(parents=True, exist_ok=True)
    shutil.move(str(shot), str(out))
    shutil.rmtree(tmp, ignore_errors=True)
    print(f"저장: {out}")


if __name__ == "__main__":
    main()
