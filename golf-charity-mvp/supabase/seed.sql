insert into charities (name, active) values
('Junior Golf Foundation', true),
('Cancer Care Trust', true),
('Education for All', true)
on conflict do nothing;
