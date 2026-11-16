-- FR2 (docs/product/requirements.md): a check-in rates cognitive and physical energy on
-- 1–7, several times a day; Karolinska (1–9) is asked only on pilot-study
-- measurement days; sleep quality is no longer collected (not in the
-- requirements). Existing rows keep their values. NOT YET APPLIED to the
-- Supabase project: run it in the SQL editor, then re-run the RLS test.

alter table public.check_ins
	add column if not exists cognitive_energy smallint check (cognitive_energy between 1 and 7),
	add column if not exists physical_energy  smallint check (physical_energy between 1 and 7),
	add column if not exists source           text check (source in ('notification', 'manual'));

alter table public.check_ins alter column kss drop not null;
alter table public.check_ins alter column sleep_quality drop not null;
