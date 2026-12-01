create table responses (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (char_length(name)   between 1 and 80),
  answer     text not null check (char_length(answer) between 1 and 1000),
  created_at timestamptz not null default now()
);
alter table responses enable row level security;
-- no policies: the anon key can read and write nothing

create function block_changes() returns trigger as $$
begin
  raise exception 'responses are immutable';
end $$ language plpgsql;

create trigger responses_no_update_delete
before update or delete on responses
for each row execute function block_changes();
