# 연구용 발음·듣기 검사 (사전·사후·지연 사후에 똑같이 실시)
# 산출(녹음): 목표 음소 12개 × 단어 4개 = 48개. 단어마다 연습한 단어(T) 2개 + 앱에서 연습하지 않는 단어(U) 2개
#   → 연습하지 않은 단어 점수로 '일반화'를 본다. 검사 중에는 원어민 소리를 들려주지 않는다 (따라 하기 방지).
# 지각(듣기): 대립 8쌍 × 단어쌍 3개 × 두 단어 = 48시행 (2지선다). 연습 음성(af_heart)과 다른 화자(am_michael)로 녹음.
PRODUCTION = {
    "l":  (["light", "long"], ["lake", "lemon"]),
    "r":  (["right", "rain"], ["road", "rich"]),
    "b":  (["boat", "best"], ["bowl", "belt"]),
    "v":  (["very", "vote"], ["voice", "visit"]),
    "s":  (["sink", "sick"], ["soap", "sand"]),
    "z":  (["zip", "zoo"], ["zone", "jazz"]),
    "θ":  (["think", "three"], ["thumb", "thin"]),
    "ð":  (["they", "then"], ["these", "though"]),
    "d":  (["down", "dry"], ["duck", "deep"]),
    "f":  (["fan", "fine"], ["foot", "fog"]),
    "p":  (["pan", "pool"], ["pink", "pot"]),
    "t":  (["town", "try"], ["tall", "toy"]),
}
# 대립 이름: (첫 음소, 둘째 음소, [(단어A, 단어B, 연습여부 T/U), ...])
PERCEPTION = {
    "l-r":  ("l", "r", [("light", "right", "T"), ("late", "rate", "U"), ("lid", "rid", "U")]),
    "b-v":  ("b", "v", [("berry", "very", "T"), ("bat", "vat", "U"), ("bolt", "volt", "U")]),
    "s-z":  ("s", "z", [("sip", "zip", "T"), ("seal", "zeal", "U"), ("fussy", "fuzzy", "U")]),
    "θ-s":  ("θ", "s", [("think", "sink", "T"), ("thumb", "sum", "U"), ("theme", "seem", "U")]),
    "ð-d":  ("ð", "d", [("they", "day", "T"), ("though", "dough", "U"), ("breathe", "breed", "U")]),
    "f-p":  ("f", "p", [("fan", "pan", "T"), ("fact", "pact", "U"), ("fat", "pat", "U")]),
    "f-v":  ("f", "v", [("fan", "van", "T"), ("fault", "vault", "U"), ("proof", "prove", "U")]),
    "d-t":  ("d", "t", [("dime", "time", "T"), ("dart", "tart", "U"), ("code", "coat", "U")]),
}
