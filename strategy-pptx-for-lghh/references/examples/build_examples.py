"""README용 전략장표 예시(값은 모두 예시). python build_strategy_example.py <스킬 폴더> <출력 pptx>"""
import os
import sys

SKILL = sys.argv[1]
OUT = sys.argv[2]
sys.path.insert(0, os.path.join(SKILL, "scripts"))
from mckinsey_pptx import PresentationBuilder  # noqa: E402

SRC = None
FN = "출처: 예시 값(공개 저장소 설명용)"
b = PresentationBuilder(default_section_marker="예시: 브랜드 포트폴리오 점검")

b.add("dark_navy_summary",
      body="[핵심]: 예시 브랜드 6개 중 성장·고점유 2개가 매출의 58%를 차지하고, 저성장 2개의 비중은 3년 새 31%에서 19%로 감소함",
      eyebrow="예시: 브랜드 포트폴리오 점검")

b.add("executive_summary_takeaways",
      title="요약: 브랜드 포트폴리오 점검(예시)",
      sections=[
          {"takeaway": "성장·고점유 2개 브랜드가 매출의 58% 차지",
           "bullets": ["A브랜드 매출 1,240억원, 전년 대비 18% 증가", "B브랜드 온라인 비중 62%, 3년 새 2배"]},
          {"takeaway": "저성장 2개 브랜드 비중 31% → 19%로 감소",
           "bullets": ["E브랜드 2년 연속 매출 감소(연 -6%)", "F브랜드 주력 채널(방판) 축소"]},
          {"takeaway": "신규 카테고리 2개는 성장률 25% 이상, 점유율 5% 미만",
           "bullets": ["C브랜드 두피케어, 시장 성장률 27%", "D브랜드 남성 기초, 시장 성장률 25%"]},
      ],
      final_conclusion="성장 구간 2개와 신규 카테고리 2개의 투자 배분이 다음 분기 논의 대상",
      source=SRC, footnote=FN)

b.add("comparison_table",
      title="신규 카테고리 진입 방식 비교(예시)",
      options=["자체 개발", "인수", "공동 개발"],
      criteria=[
          {"name": "출시까지 기간", "scores": [1, 4, 3]},
          {"name": "필요 투자", "scores": [3, 1, 3]},
          {"name": "기술 확보", "scores": [2, 4, 3]},
          {"name": "기존 브랜드와 연계", "scores": [4, 2, 3]},
          {"name": "실패 시 손실", "scores": [3, 1, 3]},
      ],
      recommended_index=2,
      source=SRC, footnote=FN)

b.add("kpi_dashboard",
      title="2026년 3분기 주요 지표(예시)",
      kpis=[
          {"label": "매출", "value": "3,420억원", "delta": "전년 대비 +9%", "delta_dir": "up"},
          {"label": "영업이익률", "value": "11.2%", "delta": "+0.8%p", "delta_dir": "up"},
          {"label": "온라인 비중", "value": "47%", "delta": "+6%p", "delta_dir": "up"},
          {"label": "해외 비중", "value": "28%", "delta": "-2%p", "delta_dir": "down"},
          {"label": "신제품 매출 비중", "value": "14%", "delta": "변동 없음", "delta_dir": "flat"},
          {"label": "재구매율", "value": "38%", "delta": "+3%p", "delta_dir": "up"},
          {"label": "재고 회전일", "value": "71일", "delta": "-5일", "delta_dir": "up"},
          {"label": "광고비 비중", "value": "16%", "delta": "+1%p", "delta_dir": "down"},
      ],
      source=SRC, footnote=FN)

b.add("issue_tree",
      title="신제품 매출 목표 미달 원인 분해(예시)",
      root="신제품 매출 목표 대비 22% 미달",
      subtitle="유입·전환·재구매 단계별 원인과 확인된 근거",
      main_drivers=[
          {"label": "유입 부족",
           "secondaries": [{"label": "인지도", "underlying": ["출시 광고 집행 4주 지연", "검색량 목표의 55%"]},
                           {"label": "채널", "underlying": ["주력 몰 입점 1곳 누락"]}]},
          {"label": "전환 부족",
           "secondaries": [{"label": "가격", "underlying": ["경쟁 제품 대비 18% 높음"]},
                           {"label": "상세 정보", "underlying": ["효능 근거 표기 없음"]}]},
          {"label": "재구매 부족",
           "secondaries": [{"label": "사용감", "underlying": ["리뷰 불만 1위: 끈적임"]}]},
      ],
      source=SRC, footnote=FN)

b.add("gantt_timeline",
      title="신규 카테고리 출시 일정(예시)",
      weeks=list(range(1, 17)),
      subtitle="16주 일정, 처방 확정 10주 차·출시 16주 차",
      workstreams=[
          {"name": "시장·소비자 조사", "start_week": 1, "end_week": 4, "color": "blue_light"},
          {"name": "원료·처방 개발", "start_week": 3, "end_week": 10, "color": "blue_dark"},
          {"name": "안전성·효능 시험", "start_week": 8, "end_week": 13, "color": "blue_light"},
          {"name": "패키지 디자인", "start_week": 6, "end_week": 11, "color": "blue_light"},
          {"name": "생산 준비", "start_week": 11, "end_week": 15, "color": "blue_dark"},
          {"name": "출시 마케팅", "start_week": 13, "end_week": 16, "color": "blue_light"},
      ],
      milestones=[{"week": 4, "label": "콘셉트 확정"}, {"week": 10, "label": "처방 확정"}, {"week": 16, "label": "출시"}],
      source=SRC, footnote=FN)

b.add("assessment_table",
      title="브랜드별 목표 대비 실적(예시)",
      categories=[
          {"name": "성장 브랜드", "rows": [
              {"kpi": "A브랜드 매출", "target": "1,200억원", "actual": "1,240억원", "status_label": "달성", "status": "green"},
              {"kpi": "B브랜드 온라인 비중", "target": "60%", "actual": "62%", "status_label": "달성", "status": "green"}]},
          {"name": "신규 카테고리", "rows": [
              {"kpi": "C브랜드 점유율", "target": "6%", "actual": "4.8%", "status_label": "근접", "status": "amber"},
              {"kpi": "D브랜드 입점 채널", "target": "5곳", "actual": "3곳", "status_label": "미달", "status": "red"}]},
          {"name": "저성장 브랜드", "rows": [
              {"kpi": "E브랜드 원가율", "target": "38%", "actual": "39%", "status_label": "근접", "status": "amber"}]},
      ],
      columns=("지표", "목표", "실적", "판정"),
      source=SRC, footnote=FN)

os.makedirs(os.path.dirname(os.path.abspath(OUT)), exist_ok=True)
b.save(OUT)
print("saved", OUT)
