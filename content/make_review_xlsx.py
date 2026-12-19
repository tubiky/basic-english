import json
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
p=json.load(open('packs/core-1.json'))
wb=Workbook(); F="Arial"
HF=PatternFill("solid",fgColor="1F2A4A"); HFont=Font(name=F,bold=True,color="FFFFFF")
thin=Side(style="thin",color="D0D4DC")
def sheet(ws,head,rows,widths):
    ws.append(head)
    for c in ws[1]: c.fill=HF; c.font=HFont; c.alignment=Alignment(vertical="center",wrap_text=True)
    for r in rows: ws.append(r)
    for row in ws.iter_rows(min_row=2):
        for c in row: c.font=Font(name=F); c.alignment=Alignment(vertical="top",wrap_text=True); c.border=Border(bottom=thin)
    for i,w in enumerate(widths): ws.column_dimensions[chr(65+i)].width=w
    ws.freeze_panes="A2"; ws.auto_filter.ref=ws.dimensions
ws=wb.active; ws.title="안내"
for line in ["「하루 한 걸음 기초 영어」 1차 내용 검토용","",
 "구성: 어휘 1~10세트(200단어) · 소리의 신전 수련 1~5 · 문법 던전 A1~A5(확인 문제 12개 + 결투 문제 10개씩)",
 "고칠 내용은 마지막 '검토 의견' 열에 적어 주세요. 의견을 반영해 앱용 내용 파일을 다시 만듭니다.",
 "발음기호는 교과서식(미국식, 강세는 모음 위 ´, 두 번째 강세 `)으로 통일했습니다.",
 "'발음 확인' 열에 표시된 단어는 사전에 발음이 여러 개라서, 이 세트의 뜻에 맞는 것으로 골랐습니다."]:
    ws.append([line])
ws["A1"].font=Font(name=F,bold=True,size=14); ws.column_dimensions["A"].width=110
for r in ws.iter_rows(min_row=2):
    for c in r: c.font=Font(name=F)
words=json.load(open('data/curriculum_words.json')); multi={x["word"] for x in words if x.get("ipa_review")}
rows=[]
for s in p["vocab_sets"]:
    for i,w in enumerate(s["words"],1):
        rows.append([s["no"],s["theme"],i,w["word"],w["ipa"],w["pos_ko"],w["meaning"],w["example"],w["example_ko"],w["note"],"●" if w["word"] in multi else "",""])
sheet(wb.create_sheet("어휘 1~10세트"),["세트","주제","순서","단어","발음기호","품사","뜻","예문","예문 해석","변화형·참고","발음 확인","검토 의견"],rows,[6,14,6,12,16,7,20,34,30,28,8,24])
rows=[]
for t in p["ipa_trials"]:
    for c in t["cards"]: rows.append([t["no"],t["title"],"설명 카드",c["title"],c["body"],""])
    for r in t["runes"]: rows.append([t["no"],t["title"],"룬 카드",r["symbol"]+"  "+r["desc"],", ".join(f'{w["word"]} {w["ipa"]}' for w in r["words"]),""])
    for x in t["pairs"]: rows.append([t["no"],t["title"],"소리 구별",f'{x["a"]} / {x["b"]}',f'{x["a_ipa"]} / {x["b_ipa"]}',""])
    if t["decode"]: rows.append([t["no"],t["title"],"룬 해독",f'{len(t["decode"])}단어',", ".join(f'{d["word"]} {d["ipa"]}' for d in t["decode"]),""])
    for x in t["stress"]: rows.append([t["no"],t["title"],"강세 맞히기",x["word"]," - ".join(s.upper() if i==x["stressed"] else s for i,s in enumerate(x["syllables"])),""])
sheet(wb.create_sheet("소리의 신전 1~5"),["수련","제목","활동","항목","내용","검토 의견"],rows,[6,18,12,30,70,24])
TY={"choice":"고르기","blank":"빈칸 쓰기","order":"단어 배열","fix":"틀린 곳 고치기","write":"영작"}
rows=[]
for u in p["grammar_units"]:
    for c in u["cards"]: rows.append([u["id"],u["title"],"설명 카드",c["title"]+": "+c["body"],c["example"],"",""])
    for q in u["quiz"]:
        extra=" / ".join(q.get("options") or q.get("tokens") or q.get("also_accept") or ([q["wrong_part"]] if "wrong_part" in q else []))
        rows.append([u["id"],u["title"],TY[q["type"]],q["prompt"],q["answer"],extra,q["explain"]])
sheet(wb.create_sheet("문법 A1~A5"),["단원","제목","유형","문제·설명","정답·예문","보기·단어·다른 정답","해설","검토 의견"][:7]+["검토 의견"],[r+[""] for r in rows],[6,22,12,50,34,30,26,24])
rows=[[u["id"],u["title"],b["sentence"],b["answer"]," / ".join(b["wrong"]),""] for u in p["grammar_units"] for b in u["battle"]]
sheet(wb.create_sheet("결투장 문법 문제"),["단원","제목","문장","정답","오답 보기","검토 의견"],rows,[6,22,40,14,24,24])
wb.save("/home/claude/basic-english/review/1차 내용 검토.xlsx"); print("saved")
