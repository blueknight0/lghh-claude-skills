#!/usr/bin/env python3
"""렌더링한 쪽 PNG를 4장씩 한 장으로 묶어 빠르게 훑어본다(Pillow 필요).

사용: python contact_sheet.py <쪽 PNG 폴더> <저장 폴더> [쪽 번호 ...]
- 쪽 번호를 주면 그 쪽만 묶는다(고친 쪽 재확인용)
"""
import sys
from pathlib import Path

try:
    from PIL import Image
except ImportError:
    sys.exit("Pillow가 없음: pip install pillow")


def main():
    if len(sys.argv) < 3:
        print(__doc__)
        sys.exit(2)
    src, dst = Path(sys.argv[1]), Path(sys.argv[2])
    files = sorted(p for p in src.glob("*.png") if p.stem[-1].isdigit())
    if len(sys.argv) > 3:
        want = {int(x) for x in sys.argv[3:]}
        files = [f for i, f in enumerate(files, 1) if i in want]
    dst.mkdir(parents=True, exist_ok=True)
    w, h = 1200, 675
    for k in range(0, len(files), 4):
        sheet = Image.new("RGB", (w * 2 + 10, h * 2 + 10), "#888888")
        for j, f in enumerate(files[k:k + 4]):
            im = Image.open(f).convert("RGB").resize((w, h), Image.LANCZOS)
            sheet.paste(im, ((j % 2) * (w + 10), (j // 2) * (h + 10)))
        out = dst / f"sheet_{k // 4 + 1:02d}.png"
        sheet.save(out)
        print(out)


if __name__ == "__main__":
    main()
