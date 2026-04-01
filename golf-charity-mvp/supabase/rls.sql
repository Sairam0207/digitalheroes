alter table profiles enable row level security;
alter table scores enable row level security;
alter table charities enable row level security;
alter table user_charity enable row level security;
alter table draws enable row level security;
alter table draw_results enable row level security;

-- MVP note: add strict auth-based policies later.
