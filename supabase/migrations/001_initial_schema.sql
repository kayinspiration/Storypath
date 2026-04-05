-- Storypath MVP Schema

-- Stories
create table stories (
  id uuid primary key default gen_random_uuid(),
  title text not null default '제목 없는 스토리',
  description text,
  thumbnail_url text,
  slug text unique not null,
  is_published boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Scenes
create table scenes (
  id uuid primary key default gen_random_uuid(),
  story_id uuid not null references stories(id) on delete cascade,
  title text,
  content text,
  media_type text check (media_type in ('image', 'gif', 'youtube')),
  media_url text,
  viewer_layout text default 'card'
    check (viewer_layout in ('swipe', 'card', 'chat', 'fullscreen')),
  is_start boolean default false,
  is_ending boolean default false,
  position_x float default 0,
  position_y float default 0,
  created_at timestamptz default now()
);

-- Variables (조건부 분기용 스토리 변수)
create table variables (
  id uuid primary key default gen_random_uuid(),
  story_id uuid not null references stories(id) on delete cascade,
  name text not null,
  var_type text default 'boolean'
    check (var_type in ('boolean', 'number', 'string')),
  default_value text default 'false'
);

-- Choices
create table choices (
  id uuid primary key default gen_random_uuid(),
  scene_id uuid not null references scenes(id) on delete cascade,
  text text not null,
  next_scene_id uuid references scenes(id) on delete set null,
  sort_order int default 0
);

-- Conditions (조건부 분기 로직)
create table conditions (
  id uuid primary key default gen_random_uuid(),
  choice_id uuid not null references choices(id) on delete cascade,
  variable_id uuid not null references variables(id) on delete cascade,
  operator text not null check (operator in ('eq', 'neq', 'gt', 'lt', 'gte', 'lte')),
  value text not null
);

-- Variable Actions (선택 시 변수 변경)
create table variable_actions (
  id uuid primary key default gen_random_uuid(),
  choice_id uuid not null references choices(id) on delete cascade,
  variable_id uuid not null references variables(id) on delete cascade,
  action text not null check (action in ('set', 'increment', 'decrement')),
  value text not null
);

-- Indexes
create index idx_scenes_story_id on scenes(story_id);
create index idx_choices_scene_id on choices(scene_id);
create index idx_conditions_choice_id on conditions(choice_id);
create index idx_variable_actions_choice_id on variable_actions(choice_id);
create index idx_stories_slug on stories(slug);

-- updated_at 자동 갱신 트리거
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger stories_updated_at
  before update on stories
  for each row execute function update_updated_at();

-- RLS: MVP에서는 public access (로그인 없음)
alter table stories enable row level security;
alter table scenes enable row level security;
alter table choices enable row level security;
alter table variables enable row level security;
alter table conditions enable row level security;
alter table variable_actions enable row level security;

create policy "Public read stories" on stories for select using (true);
create policy "Public insert stories" on stories for insert with check (true);
create policy "Public update stories" on stories for update using (true);
create policy "Public delete stories" on stories for delete using (true);

create policy "Public read scenes" on scenes for select using (true);
create policy "Public insert scenes" on scenes for insert with check (true);
create policy "Public update scenes" on scenes for update using (true);
create policy "Public delete scenes" on scenes for delete using (true);

create policy "Public read choices" on choices for select using (true);
create policy "Public insert choices" on choices for insert with check (true);
create policy "Public update choices" on choices for update using (true);
create policy "Public delete choices" on choices for delete using (true);

create policy "Public read variables" on variables for select using (true);
create policy "Public insert variables" on variables for insert with check (true);
create policy "Public update variables" on variables for update using (true);
create policy "Public delete variables" on variables for delete using (true);

create policy "Public read conditions" on conditions for select using (true);
create policy "Public insert conditions" on conditions for insert with check (true);
create policy "Public update conditions" on conditions for update using (true);
create policy "Public delete conditions" on conditions for delete using (true);

create policy "Public read variable_actions" on variable_actions for select using (true);
create policy "Public insert variable_actions" on variable_actions for insert with check (true);
create policy "Public update variable_actions" on variable_actions for update using (true);
create policy "Public delete variable_actions" on variable_actions for delete using (true);
