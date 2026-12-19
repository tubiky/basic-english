# 프로젝트 구조 (0단계 뼈대)

src/content/      콘텐츠 팩 (데이터). packs/*.json 을 index.ts 목록에 추가하면 앱에 들어온다.
  types.ts        팩 형식
  validate.ts     콘텐츠 검사기 (테스트에서 자동 실행)
src/engine/       게임과 무관한 공통 엔진
  card.ts         문제 카드 형식 + 채점
  generators.ts   콘텐츠 → 문제 카드 (새 게임·문제 유형은 여기 추가)
  attempt.ts      풀이 기록
  srs.ts          몬스터 복습 (라이트너 상자)
  xp.ts           XP·레벨·별
  session.ts      학습 한 판: 채점 → 기록 → 복습 → XP
src/config/       settings.ts (규칙과 숫자), flags.ts (기능 스위치)
src/store/        저장소 어댑터: 게스트=IndexedDB, 2단계 회원=서버로 교체
tests/            vitest

콘텐츠 원본은 ../content (Python). `python3 build_pack.py` 후 packs/core-1.json 을 src/content/packs 로 복사.

AI 음성: public/audio (w/ 단어, s/ 예문), 목록은 src/content/audio-index.json.
만들기: content/gen_audio.py <팩.json> app/public/audio app/src/content/audio-index.json
(Kokoro 모델 kokoro-v1.0.onnx, voices-v1.0.bin 이 현재 폴더에 있어야 함. 목소리 af_heart. 이미 있는 파일은 건너뜀)
음성 파일이 없는 문장은 브라우저 음성 합성으로 읽는다.
