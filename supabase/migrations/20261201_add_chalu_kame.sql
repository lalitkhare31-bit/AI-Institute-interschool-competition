-- Allow 'chaluKame' (Ongoing Works / चालू कामे) section in mla_initiatives
ALTER TABLE public.mla_initiatives
  DROP CONSTRAINT IF EXISTS mla_initiatives_section_check;

ALTER TABLE public.mla_initiatives
  ADD CONSTRAINT mla_initiatives_section_check
  CHECK (section IN ('vikasKame', 'chaluKame', 'yojana', 'newProjects'));

NOTIFY pgrst, 'reload schema';
