-- Assign stable LP numbers in the database, including simultaneous admin creates.
create sequence if not exists public.property_reference_seq;
select setval(
  'public.property_reference_seq',
  greatest(1, (select coalesce(max(substring(reference from '^LP-([0-9]+)$')::bigint), 0) + 1 from public.properties)),
  false
);
grant usage on sequence public.property_reference_seq to authenticated;
alter table public.properties alter column reference set default
  ('LP-' || lpad(nextval('public.property_reference_seq')::text, 6, '0'));
