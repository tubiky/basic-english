-- 하루 한 걸음 기초 영어 — 데이터베이스 구조 (PostgreSQL / Supabase)
-- Supabase SQL Editor 에 그대로 붙여 넣어 실행한다.
-- 웹사이트 서버만 DB 에 접근하므로 모든 표에 RLS 를 켜고 공개 정책은 두지 않는다.
create extension if not exists pgcrypto;

-- 교사 (첫 계정은 /setup 에서 만들고 총괄 관리자가 된다)
create table if not exists teachers (
  id             uuid primary key default gen_random_uuid(),
  email          text not null unique,
  name           text not null,
  password_hash  text not null,
  role           text not null default 'teacher' check (role in ('teacher','super')),
  created_at     timestamptz not null default now()
);

-- 반 (학생이 반 코드로 들어온다)
create table if not exists classes (
  id          uuid primary key default gen_random_uuid(),
  teacher_id  uuid not null references teachers(id),
  name        text not null,
  code        text not null unique,
  created_at  timestamptz not null default now()
);

-- 학생 (아이디·별명·비밀번호만. 실명·연락처는 받지 않는다)
create table if not exists students (
  id             uuid primary key default gen_random_uuid(),
  login_id       text not null unique,
  nickname       text not null,
  password_hash  text not null,
  class_id       uuid references classes(id) on delete set null,
  created_at     timestamptz not null default now(),
  last_seen      timestamptz
);

-- 학습 상태 (여러 기기에서 이어 하기)
create table if not exists student_state (
  student_id  uuid primary key references students(id) on delete cascade,
  profile     jsonb not null,
  updated_at  timestamptz not null default now()
);
create table if not exists srs (
  student_id  uuid not null references students(id) on delete cascade,
  item_id     text not null,
  box         int  not null,
  due         timestamptz not null,
  lapses      int  not null default 0,
  primary key (student_id, item_id)
);

-- 풀이 기록 (한 문제 = 한 줄)
create table if not exists attempts (
  id          text primary key,
  student_id  uuid not null references students(id) on delete cascade,
  card_id     text not null,
  item_id     text not null,
  skill       text not null,
  mode        text not null,
  correct     boolean not null,
  ms          int not null,
  at          timestamptz not null,
  response    text
);
create index if not exists attempts_student_at on attempts(student_id, at);

-- 학습 시간 (화면별로 머문 시간)
create table if not exists study_sessions (
  id          uuid primary key default gen_random_uuid(),
  student_id  uuid not null references students(id) on delete cascade,
  area        text not null,           -- phonics, temple, stage, dungeon, review
  unit_id     text,
  started_at  timestamptz not null,
  ms          int not null check (ms >= 0)
);
create index if not exists study_sessions_student on study_sessions(student_id, started_at);

-- 연습 중 AI 발음 점수 (녹음은 저장하지 않음)
create table if not exists practice_scores (
  id            uuid primary key default gen_random_uuid(),
  student_id    uuid not null references students(id) on delete cascade,
  word          text not null,
  target        text,
  accuracy      real not null,
  target_score  real,
  phonemes      jsonb not null,
  at            timestamptz not null default now()
);
create index if not exists practice_scores_student on practice_scores(student_id, at);

-- ===== 연구 =====
-- 연구 설정 (한 줄)
create table if not exists research_settings (
  id            int primary key default 1 check (id = 1),
  study_active  boolean not null default false,  -- 켜져 있으면 통제집단은 발음 훈련이 잠김
  open_phase    text check (open_phase in ('pre','post','delayed')),
  updated_at    timestamptz not null default now()
);
insert into research_settings (id) values (1) on conflict do nothing;

-- 연구 참여자 (학생 동의 → 연구용 번호 발급, 보호자 동의는 교사가 서류 확인 후 표시)
create table if not exists participants (
  student_id         uuid primary key references students(id) on delete cascade,
  code               text not null unique,               -- P001 …
  study_group        text check (study_group in ('experimental','control')),
  consent_student    boolean not null default false,
  consent_guardian   boolean not null default false,
  consented_at       timestamptz,
  guardian_checked_at timestamptz,
  withdrawn_at       timestamptz,
  created_at         timestamptz not null default now()
);

-- 검사 회차 (사전·사후·지연 사후)
create table if not exists probe_sessions (
  id             uuid primary key default gen_random_uuid(),
  student_id     uuid not null references students(id) on delete cascade,
  phase          text not null check (phase in ('pre','post','delayed')),
  probe_version  int  not null,
  started_at     timestamptz not null default now(),
  finished_at    timestamptz,
  user_agent     text,
  unique (student_id, phase)
);

-- 산출(녹음) 결과
create table if not exists probe_production (
  session_id    uuid not null references probe_sessions(id) on delete cascade,
  item_id       text not null,
  word          text not null,
  target        text not null,
  trained       boolean not null,
  accuracy      real,
  target_score  real,
  phonemes      jsonb,
  raw           jsonb,
  audio_path    text,
  recorded_at   timestamptz not null default now(),
  primary key (session_id, item_id)
);

-- 지각(듣기) 결과
create table if not exists probe_perception (
  session_id  uuid not null references probe_sessions(id) on delete cascade,
  item_id     text not null,
  contrast    text not null,
  target      text not null,
  trained     boolean not null,
  answer      text not null,
  response    text not null,
  correct     boolean not null,
  rt_ms       int not null,
  replays     int not null default 0,
  at          timestamptz not null default now(),
  primary key (session_id, item_id)
);

alter table teachers enable row level security;
alter table classes enable row level security;
alter table students enable row level security;
alter table student_state enable row level security;
alter table srs enable row level security;
alter table attempts enable row level security;
alter table study_sessions enable row level security;
alter table practice_scores enable row level security;
alter table research_settings enable row level security;
alter table participants enable row level security;
alter table probe_sessions enable row level security;
alter table probe_production enable row level security;
alter table probe_perception enable row level security;
