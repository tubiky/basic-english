# 소리의 신전 · 파닉스
# kind "letters": 글자(철자)와 소리 익히기 → 듣고 글자 고르기
# kind "contrast": 비슷한 두 소리 비교 → 소리 구별(최소대립쌍) + 녹음 연습
# sounds: (철자, 발음기호 기호, 소리 내는 법, 예시 단어들)
# pairs: 최소대립쌍 (두 단어의 발음기호가 달라야 한다 - 검사기가 확인)
PHONICS = [
  {
    "no": 1, "kind": "letters", "title": "자음 글자 1 (b ~ k)", "quiz_label": "들리는 단어의 첫 글자는?",
    "cards": [
      ("글자에는 이름과 소리가 있다", "b 의 이름은 '비'지만, 단어 안에서 내는 소리는 [b] 하나다. 파닉스는 글자의 '소리'를 익히는 공부다."),
      ("소리만 짧게", "[b] 를 '브'처럼 길게 '으'를 붙이지 말고, 입술만 붙였다 떼며 짧게 낸다. 단어 끝 소리도 마찬가지다: bag 은 '배그'가 아니라 [bǽg]."),
    ],
    "sounds": [
      ("b", "[b]", "두 입술을 붙였다가 떼면서 목을 울린다", ["bag", "bed", "bus"]),
      ("c", "[k]", "혀 뒤쪽을 입천장에 붙였다 뗀다. c 뒤에 e, i, y 가 오면 [s] 소리 (city)", ["cat", "cup", "cake"]),
      ("d", "[d]", "혀끝을 윗잇몸에 붙였다 떼면서 목을 울린다", ["dog", "desk", "door"]),
      ("f", "[f]", "윗니를 아랫입술에 살짝 대고 바람을 내보낸다 (ㅍ 이 아니다)", ["fish", "five", "face"]),
      ("g", "[g]", "혀 뒤쪽을 입천장에 붙였다 떼면서 목을 울린다", ["game", "girl", "gold"]),
      ("h", "[h]", "입을 벌리고 목에서 바람만 '하' 하고 내보낸다", ["hat", "home", "head"]),
      ("j", "[dʒ]", "입술을 조금 내밀고 '쥐' 처럼 낸다", ["jam", "job", "jump"]),
      ("k", "[k]", "c 와 같은 소리. 혀 뒤쪽을 입천장에 붙였다 뗀다", ["kid", "key", "king"]),
    ],
    "pairs": [],
  },
  {
    "no": 2, "kind": "letters", "title": "자음 글자 2 (l ~ z)", "quiz_label": "들리는 단어의 첫 글자는?",
    "cards": [
      ("헷갈리는 짝은 따로 연습", "l 과 r, f 와 p, v 와 b, s 와 z 처럼 우리말에 없는 소리는 뒤의 '소리 비교' 수련에서 녹음하며 연습한다."),
      ("두 소리가 합쳐진 글자", "q 는 거의 언제나 u 와 함께 [kw] (queen), x 는 단어 끝에서 [ks] (box) 소리가 난다."),
    ],
    "sounds": [
      ("l", "[l]", "혀끝을 윗니 뒤 잇몸에 붙인 채 소리 낸다", ["leg", "lion", "look"]),
      ("m", "[m]", "입술을 다물고 콧소리를 낸다", ["man", "milk", "moon"]),
      ("n", "[n]", "혀끝을 윗잇몸에 대고 콧소리를 낸다", ["nose", "nine", "name"]),
      ("p", "[p]", "두 입술을 붙였다가 바람과 함께 터뜨린다 (목은 울리지 않음)", ["pen", "pig", "park"]),
      ("qu", "[kw]", "[k] 와 [w] 를 빠르게 이어서", ["queen", "quick", "quiet"]),
      ("r", "[r]", "혀끝을 뒤로 살짝 말고 어디에도 닿지 않게, 입술은 조금 오므린다", ["red", "run", "rain"]),
      ("s", "[s]", "혀끝을 윗잇몸 가까이 두고 바람을 '스-' 하고 낸다", ["sun", "sit", "sock"]),
      ("t", "[t]", "혀끝을 윗잇몸에 붙였다가 바람과 함께 뗀다 (목은 울리지 않음)", ["ten", "top", "tiger"]),
      ("v", "[v]", "윗니를 아랫입술에 대고 목을 울린다 (ㅂ 이 아니다)", ["van", "very", "vest"]),
      ("w", "[w]", "입술을 동그랗게 오므렸다가 펴면서 '우' 로 시작", ["win", "water", "week"]),
      ("x", "[ks]", "단어 끝에서 [k] 와 [s] 를 이어서", ["box", "six", "fox"]),
      ("y", "[j]", "혀를 '이' 자리에 두고 다음 모음으로 넘어간다", ["yes", "yellow", "young"]),
      ("z", "[z]", "s 와 같은 자리에서 목을 울리며 '즈-' (벌 소리 zzz)", ["zoo", "zero", "zebra"]),
    ],
    "pairs": [],
  },
  {
    "no": 3, "kind": "letters", "title": "짧은 모음 (a e i o u)", "quiz_label": "들리는 단어의 모음 글자는?",
    "cards": [
      ("자음 사이의 모음 하나", "cat, bed, sit, hot, cup 처럼 자음 사이에 모음 글자가 하나만 있으면 대개 '짧은 모음' 소리가 난다."),
      ("다섯 가지 짧은 소리", "a [æ] 입을 크게 벌린 '애', e [e] '에', i [i] 짧고 힘 뺀 '이', o [ɑ] 입을 크게 벌린 '아', u [ʌ] 짧고 힘 뺀 '어'"),
    ],
    "sounds": [
      ("a", "[æ]", "턱을 아래로 크게 내리고 '애'", ["cat", "bag", "map"]),
      ("e", "[e]", "입을 조금 열고 '에'", ["bed", "pen", "ten"]),
      ("i", "[i]", "짧고 힘을 뺀 '이'", ["sit", "pig", "milk"]),
      ("o", "[ɑ]", "입을 크게 벌리고 '아'", ["hot", "box", "top"]),
      ("u", "[ʌ]", "입을 조금 벌리고 짧게 '어'", ["cup", "bus", "sun"]),
    ],
    "pairs": [],
  },
  {
    "no": 4, "kind": "letters", "title": "긴 모음과 마법의 e", "quiz_label": "들리는 모음 소리의 철자는?",
    "cards": [
      ("마법의 e", "단어 끝의 e 는 소리가 나지 않지만, 앞 모음을 '자기 이름 소리'로 바꾼다. cap [kǽp] → cape [kéip], kit [kít] → kite [káit]"),
      ("모음 두 개가 나란히", "ee, ea 는 대개 길게 [iː]. see, tree, eat, sea"),
    ],
    "sounds": [
      ("a_e", "[ei]", "'에이'", ["cake", "name", "game"]),
      ("i_e", "[ai]", "'아이'", ["five", "bike", "time"]),
      ("o_e", "[ou]", "'오우'", ["home", "nose", "rope"]),
      ("u_e", "[juː]", "'유-'", ["cute", "huge", "cube"]),
      ("ee", "[iː]", "길게 '이-'", ["see", "tree", "sleep"]),
    ],
    "pairs": [("cap", "cape"), ("kit", "kite"), ("hop", "hope"), ("cut", "cute"), ("not", "note"), ("pin", "pine")],
  },
  {
    "no": 5, "kind": "letters", "title": "두 글자가 내는 한 소리", "quiz_label": "들리는 소리의 철자는?",
    "cards": [
      ("두 글자, 한 소리", "sh, ch, th, ph, ck, ng, wh 는 두 글자가 합쳐 새로운 소리 하나를 낸다."),
      ("th 는 두 가지 소리", "think 의 th [θ] 는 목이 울리지 않고, this 의 th [ð] 는 목이 울린다. 혀끝을 윗니와 아랫니 사이에 살짝 내민다."),
    ],
    "sounds": [
      ("sh", "[ʃ]", "입술을 내밀고 '쉬-' (조용히 하라는 소리)", ["ship", "fish", "shop"]),
      ("ch", "[tʃ]", "입술을 내밀고 '취'", ["chair", "lunch", "cheese"]),
      ("th (무성)", "[θ]", "혀끝을 이 사이에 내밀고 바람만 (목 울림 없음)", ["think", "three", "bath"]),
      ("th (유성)", "[ð]", "혀끝을 이 사이에 내밀고 목을 울린다", ["this", "that", "mother"]),
      ("ph", "[f]", "f 와 같은 소리", ["phone", "photo", "graph"]),
      ("ng", "[ŋ]", "혀 뒤쪽을 입천장에 대고 콧소리 '응' (g 를 따로 터뜨리지 않음)", ["sing", "ring", "long"]),
      ("wh", "[w]", "w 와 같은 소리", ["what", "when", "white"]),
    ],
    "pairs": [],
  },
  {
    "no": 6, "kind": "contrast", "title": "[l] 과 [r]", "quiz_label": "들리는 단어는?",
    "cards": [
      ("[l]: 혀끝이 닿는다", "혀끝을 윗니 뒤 잇몸에 꼭 붙인 채 소리 낸다. 우리말 '을라' 의 'ㄹㄹ' 느낌. 혀가 닿아 있는 것을 느껴 보자."),
      ("[r]: 혀끝이 어디에도 닿지 않는다", "혀끝을 뒤로 살짝 말고 공중에 띄운 채, 입술을 조금 오므려 '우' 로 시작하듯 낸다. right 는 '롸잇'에 가깝다."),
      ("연습 방법", "light 와 right 를 번갈아 말해 보자. 혀가 닿으면 [l], 닿지 않으면 [r]. 녹음해서 원어민 소리와 비교해 보자."),
    ],
    "sounds": [
      ("l", "[l]", "혀끝을 윗잇몸에 붙인다", ["light", "long", "glass"]),
      ("r", "[r]", "혀끝을 말고 띄운다, 입술은 오므림", ["right", "wrong", "grass"]),
    ],
    "pairs": [("light", "right"), ("long", "wrong"), ("lane", "rain"), ("lock", "rock"), ("glass", "grass"),
              ("fly", "fry"), ("play", "pray"), ("collect", "correct"), ("law", "raw"), ("lamp", "ramp")],
  },
  {
    "no": 7, "kind": "contrast", "title": "[f] 와 [p]", "quiz_label": "들리는 단어는?",
    "cards": [
      ("[f]: 윗니 + 아랫입술", "윗니를 아랫입술 안쪽에 살짝 대고 그 틈으로 바람을 '프-' 하고 길게 내보낸다. 입술끼리는 붙지 않는다."),
      ("[p]: 두 입술", "두 입술을 꼭 붙였다가 바람과 함께 '퍼' 하고 터뜨린다. 소리를 길게 늘일 수 없다."),
      ("우리말 ㅍ 주의", "coffee 를 '커피' 로, fan 을 '팬' 으로 읽으면 [p] 소리가 된다. [f] 는 소리를 길게 늘일 수 있는지로 확인하자."),
    ],
    "sounds": [
      ("f", "[f]", "윗니를 아랫입술에, 바람을 길게", ["fan", "fine", "coffee"]),
      ("p", "[p]", "두 입술을 붙였다 터뜨림", ["pan", "pine", "copy"]),
    ],
    "pairs": [("fan", "pan"), ("fast", "past"), ("fine", "pine"), ("fork", "pork"), ("feel", "peel"),
              ("fool", "pool"), ("fair", "pair"), ("full", "pull"), ("wife", "wipe"), ("leaf", "leap")],
  },
  {
    "no": 8, "kind": "contrast", "title": "[f] 와 [v]", "quiz_label": "들리는 단어는?",
    "cards": [
      ("입 모양은 같다", "[f] 와 [v] 모두 윗니를 아랫입술에 대고 낸다."),
      ("차이는 목의 떨림", "목에 손을 대 보자. [f] 는 바람만 나오고 떨리지 않는다. [v] 는 '브-' 하고 목이 떨린다."),
      ("단어 끝에서도", "safe [séif] 와 save [séiv], leaf 와 leave 처럼 끝소리에서도 뜻이 바뀐다. [v] 앞의 모음은 조금 더 길게 들린다."),
    ],
    "sounds": [
      ("f", "[f]", "떨림 없음", ["fan", "safe", "few"]),
      ("v", "[v]", "목이 떨림", ["van", "save", "view"]),
    ],
    "pairs": [("fan", "van"), ("fine", "vine"), ("few", "view"), ("fast", "vast"), ("safe", "save"),
              ("leaf", "leave"), ("half", "have"), ("fail", "veil"), ("ferry", "very")],
  },
  {
    "no": 9, "kind": "contrast", "title": "[b] 와 [v]", "quiz_label": "들리는 단어는?",
    "cards": [
      ("[b]: 두 입술", "두 입술을 붙였다가 떼며 목을 울린다. 우리말 ㅂ 과 비슷하다."),
      ("[v]: 윗니 + 아랫입술", "입술끼리 붙이지 않는다. 윗니를 아랫입술에 대고 목을 울리며 '브-' 하고 길게 낸다."),
      ("very 는 '베리'가 아니다", "very, voice, love 의 v 를 ㅂ 으로 읽으면 berry(산딸기) 처럼 들린다."),
    ],
    "sounds": [
      ("b", "[b]", "두 입술을 붙였다 뗌", ["best", "boat", "berry"]),
      ("v", "[v]", "윗니를 아랫입술에, 길게", ["vest", "vote", "very"]),
    ],
    "pairs": [("best", "vest"), ("ban", "van"), ("boat", "vote"), ("berry", "very"), ("bet", "vet"),
              ("base", "vase"), ("curb", "curve"), ("bent", "vent")],
  },
  {
    "no": 10, "kind": "contrast", "title": "[s] 와 [z]", "quiz_label": "들리는 단어는?",
    "cards": [
      ("입 모양은 같다", "혀끝을 윗잇몸 가까이 두고 좁은 틈으로 바람을 낸다."),
      ("[s] 는 바람, [z] 는 벌 소리", "[s] 는 '스-' 하고 바람만 나온다. [z] 는 같은 자리에서 목을 울려 '즈-' (벌이 날아가는 zzz 소리). 우리말 ㅈ 이 아니다."),
      ("단어 끝 -s 소리", "bus [bʌ́s] 와 buzz [bʌ́z], ice [áis] 와 eyes [áiz] 처럼 끝소리도 구별하자."),
    ],
    "sounds": [
      ("s", "[s]", "바람만, 떨림 없음", ["sip", "bus", "price"]),
      ("z", "[z]", "목이 떨림 (zzz)", ["zip", "buzz", "prize"]),
    ],
    "pairs": [("sip", "zip"), ("sue", "zoo"), ("bus", "buzz"), ("ice", "eyes"), ("race", "raise"),
              ("price", "prize"), ("place", "plays"), ("rice", "rise"), ("peace", "peas"), ("loose", "lose")],
  },
  {
    "no": 11, "kind": "contrast", "title": "th 의 두 소리 [θ] [ð]", "quiz_label": "들리는 단어는?",
    "cards": [
      ("혀끝을 이 사이로", "th 는 혀끝을 윗니와 아랫니 사이에 살짝 내밀고 낸다. 혀를 내밀지 않으면 [s] 나 [d] 로 들린다."),
      ("[θ]: 목이 울리지 않는다", "think, three, mouth 의 th. 혀를 내민 채 바람만 '쓰-'. think 를 '씽크' 로 읽으면 sink(싱크대) 가 된다."),
      ("[ð]: 목이 울린다", "this, they, mother 의 th. 혀를 내민 채 목을 울려 '드-'. they 를 '데이' 로 읽으면 day 가 된다."),
      ("같은 철자, 다른 소리", "bath [bǽθ] 목욕 / bathe [béið] 목욕하다, cloth [klɔ́ːθ] 천 / clothe [klóuð] 옷을 입히다"),
    ],
    "sounds": [
      ("th (무성)", "[θ]", "혀를 이 사이에, 바람만", ["think", "three", "mouth"]),
      ("th (유성)", "[ð]", "혀를 이 사이에, 목이 떨림", ["this", "they", "mother"]),
      ("s", "[s]", "혀를 내밀지 않음 (비교용)", ["sink", "sick", "mouse"]),
      ("d", "[d]", "혀끝을 잇몸에 (비교용)", ["day", "dare", "den"]),
    ],
    "pairs": [("think", "sink"), ("thank", "sank"), ("thick", "sick"), ("mouth", "mouse"), ("path", "pass"),
              ("they", "day"), ("then", "den"), ("those", "doze"), ("there", "dare"), ("bath", "bathe"), ("cloth", "clothe")],
  },
  {
    "no": 12, "kind": "contrast", "title": "[d] 와 [t]", "quiz_label": "들리는 단어는?",
    "cards": [
      ("같은 자리, 다른 떨림", "둘 다 혀끝을 윗잇몸에 붙였다 뗀다. [d] 는 목이 울리고, [t] 는 목이 울리지 않고 바람이 '트' 하고 나온다."),
      ("단어 끝이 더 어렵다", "bed 와 bet, card 와 cart 는 끝소리만 다르다. [d] 로 끝나면 앞 모음이 조금 길고 부드럽게, [t] 로 끝나면 짧게 끊긴다."),
      ("'으' 를 붙이지 않기", "bed 를 '베드', bet 을 '베트' 처럼 '으' 를 붙이면 영어답게 들리지 않는다. 혀만 닿고 끝낸다."),
    ],
    "sounds": [
      ("d", "[d]", "목이 울림", ["down", "dry", "bed"]),
      ("t", "[t]", "목 울림 없이 바람", ["town", "try", "bet"]),
    ],
    "pairs": [("dime", "time"), ("down", "town"), ("dry", "try"), ("bed", "bet"), ("card", "cart"),
              ("sad", "sat"), ("ride", "write"), ("wide", "white"), ("need", "neat"), ("dent", "tent")],
  },
]
