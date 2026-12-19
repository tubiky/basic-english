# 소리의 신전: 발음기호 수련 1~5
# cards: 설명 카드 (제목, 내용)
# runes: 룬 카드 (기호, 소리 설명, 예시 단어들)
# pairs: 최소대립쌍 (단어A, 단어B) - 발음기호는 빌드할 때 사전에서 채운다
# homophones: 같은 소리 다른 철자 (단어A, 단어B, 헷갈리게 할 보기들) - 소리로 구별할 수 없으므로 "같은 소리 찾기"로 낸다
# decode: 룬 해독 - 발음기호만 보고 고를 단어들 (정답 후보는 같은 목록에서 뽑는다)
# stress: 강세 맞히기 - (단어, 음절 나눔, 센 음절 번호 0부터)
TRIALS = [
  {
    "no": 1, "title": "발음기호란?", "rune_title": "첫 번째 룬: 소리를 담은 문자",
    "cards": [
      ("철자와 소리는 따로 논다", "영어는 철자만 보고 소리를 알기 어렵다. 같은 a가 cat에서는 [æ], name에서는 [ei], car에서는 [ɑː]로 소리 난다."),
      ("[ ] 안은 소리다", "사전에서 단어 옆의 [ ] 안에 쓰인 기호가 발음기호다. 한 기호는 언제나 한 소리만 낸다. 그래서 발음기호를 읽을 수 있으면 처음 보는 단어도 소리 낼 수 있다."),
      ("알파벳과 모양이 같은 기호", "[b] [d] [f] [g] [h] [k] [l] [m] [n] [p] [s] [t] [v] [w] [z] 는 알파벳 소리 그대로 읽으면 된다. [j]는 '이' 소리로, yes [jés]의 y 소리다."),
      ("처음 보는 모양의 기호", "[θ] [ð] [ʃ] [ʒ] [ŋ] [æ] [ə] [ʌ] [ɔ] 처럼 알파벳에 없는 기호도 있다. 하나씩 수련에서 배운다."),
    ],
    "runes": [
      ("[j]", "혀를 '이' 자리에 두고 바로 다음 모음으로 넘어가는 소리", ["yes", "year", "yesterday"]),
      ("[k]", "c, k, ck 철자가 모두 [k]로 소리 날 수 있다", ["cook", "class", "kitchen"]),
      ("[s]", "c와 s가 모두 [s]로 소리 날 수 있다", ["city", "nice", "sister"]),
    ],
    "pairs": [],
    "decode": ["cat", "name", "car", "city", "cook", "yes", "bus", "map", "pen", "sun", "desk", "milk"],
    "stress": [],
  },
  {
    "no": 2, "title": "강세 표시 읽기", "rune_title": "두 번째 룬: 힘의 표식",
    "cards": [
      ("센 소리, 약한 소리", "영어 단어는 음절마다 힘이 다르다. 가장 세고 길고 높게 읽는 음절에 강세가 있다."),
      ("강세는 모음 위의 ´ 표시", "교과서식 표기에서는 강세 받는 모음 위에 ´ 를 찍는다. weather [wéðər] 는 앞의 e 를 세게, banana [bənǽnə] 는 가운데 æ 를 세게 읽는다."),
      ("두 번째 강세 `", "긴 단어에는 조금 약한 강세 ` 가 더 붙기도 한다. understand [ʌ̀ndərstǽnd] 는 stand 가 가장 세고 un 이 그다음이다."),
      ("강세가 틀리면 안 들린다", "철자를 알아도 강세를 틀리게 기억하면 원어민 발음을 들었을 때 같은 단어인 줄 모른다. 단어를 외울 때 강세 위치를 꼭 함께 외우자."),
    ],
    "runes": [
      ("´", "가장 센 강세", ["weather", "banana", "hospital"]),
      ("`", "두 번째 강세", ["understand", "afternoon", "weekend"]),
    ],
    "pairs": [],
    "decode": ["banana", "hospital", "computer", "tomorrow", "afternoon", "umbrella", "family", "library"],
    "stress": [
      ("weather", ["wea", "ther"], 0), ("season", ["sea", "son"], 0), ("today", ["to", "day"], 1),
      ("banana", ["ba", "na", "na"], 1), ("hospital", ["hos", "pi", "tal"], 0), ("tomorrow", ["to", "mor", "row"], 1),
      ("umbrella", ["um", "brel", "la"], 1), ("family", ["fa", "mi", "ly"], 0), ("afternoon", ["af", "ter", "noon"], 2),
      ("restaurant", ["res", "tau", "rant"], 0), ("hotel", ["ho", "tel"], 1), ("computer", ["com", "pu", "ter"], 1),
    ],
  },
  {
    "no": 3, "title": "철자와 소리가 다른 이유", "rune_title": "세 번째 룬: 숨은 글자",
    "cards": [
      ("소리 나지 않는 글자", "know [nóu] 의 k, hour [áuər] 의 h, eight [éit] 의 gh, autumn [ɔ́ːtəm] 의 n 처럼 쓰지만 읽지 않는 글자가 있다."),
      ("같은 철자, 다른 소리", "ea 는 sea [síː] 에서는 [iː], head [héd] 에서는 [e] 로 소리 난다. ou 는 house [háus] 와 country [kʌ́ntri] 에서 다르다."),
      ("다른 철자, 같은 소리", "two, too, to 는 모두 [tuː] 로 소리 날 수 있고, see 와 sea 는 둘 다 [síː] 이다."),
      ("그래서 발음기호", "철자 규칙에는 예외가 많다. 헷갈릴 때는 발음기호를 보는 것이 가장 정확하다."),
    ],
    "runes": [
      ("묵음 k", "kn 으로 시작하면 k 는 읽지 않는다", ["know", "knife", "knee"]),
      ("묵음 gh", "igh, eigh 의 gh 는 읽지 않는다", ["high", "light", "eight"]),
      ("묵음 w", "wr 로 시작하면 w 는 읽지 않는다", ["write", "wrong", "two"]),
    ],
    "pairs": [],
    "homophones": [("see", "sea", ["say", "she"]), ("right", "write", ["light", "white"]), ("hour", "our", ["here", "or"]),
                   ("know", "no", ["now", "new"]), ("two", "too", ["tree", "toe"]), ("son", "sun", ["soon", "sing"])],
    "decode": ["know", "hour", "eight", "autumn", "write", "high", "head", "sea", "country", "house", "two", "light"],
    "stress": [],
  },
  {
    "no": 4, "title": "[i] 와 [iː]", "rune_title": "네 번째 룬: 짧은 이, 긴 이",
    "cards": [
      ("[i] 는 짧고 힘을 뺀 '이'", "sit [sít], ship [ʃíp] 의 [i] 는 짧게, 입에 힘을 빼고 '이'와 '에' 사이 느낌으로 낸다."),
      ("[iː] 는 길고 팽팽한 '이-'", "seat [síːt], sheep [ʃíːp] 의 [iː] 는 입꼬리를 옆으로 당겨 길게 '이-' 하고 낸다. ː 표시는 길게 읽으라는 뜻이다."),
      ("길이만이 아니다", "두 소리는 길이뿐 아니라 입 모양도 다르다. 짧은 [i] 는 입이 조금 더 열린다."),
      ("철자 힌트", "ee, ea 는 대개 [iː] (see, sea), i 하나는 대개 [i] (sit, big) 이다. 예외도 있으니 발음기호로 확인하자."),
    ],
    "runes": [
      ("[i]", "짧고 힘 뺀 '이'", ["sit", "big", "finger"]),
      ("[iː]", "길고 팽팽한 '이-'", ["see", "eat", "sleep"]),
    ],
    "pairs": [("ship", "sheep"), ("sit", "seat"), ("live", "leave"), ("fill", "feel"), ("hit", "heat"),
              ("bit", "beat"), ("chip", "cheap"), ("still", "steal"), ("fit", "feet"), ("slip", "sleep")],
    "decode": ["ship", "sheep", "sit", "seat", "live", "leave", "fill", "feel", "big", "eat", "milk", "tree"],
    "stress": [],
  },
  {
    "no": 5, "title": "[e] 와 [æ]", "rune_title": "다섯 번째 룬: 에와 애",
    "cards": [
      ("[e] 는 입을 조금 연 '에'", "bed [béd], pen [pén] 의 [e] 는 우리말 '에'와 비슷하다."),
      ("[æ] 는 입을 크게 벌린 '애'", "bad [bǽd], man [mǽn] 의 [æ] 는 턱을 아래로 크게 내리고 '애'와 '아' 사이로 낸다. 우리말 '애'보다 입이 훨씬 크게 벌어진다."),
      ("구별이 안 되면 뜻이 바뀐다", "men(남자들) 과 man(남자), said(말했다) 와 sad(슬픈) 처럼 이 두 소리로 뜻이 갈린다."),
      ("철자 힌트", "a 하나에 자음이 붙으면 (cat, map, bag) 대개 [æ], e 하나에 자음이 붙으면 (bed, pen) 대개 [e] 이다."),
    ],
    "runes": [
      ("[e]", "입을 조금 연 '에'", ["bed", "pen", "ten"]),
      ("[æ]", "입을 크게 벌린 '애'", ["cat", "bag", "hand"]),
    ],
    "pairs": [("bed", "bad"), ("pen", "pan"), ("men", "man"), ("said", "sad"), ("set", "sat"),
              ("head", "had"), ("met", "mat"), ("beg", "bag"), ("ten", "tan"), ("left", "laughed")],
    "decode": ["bed", "bad", "pen", "pan", "men", "man", "head", "had", "cat", "desk", "apple", "ten"],
    "stress": [],
  },
]
