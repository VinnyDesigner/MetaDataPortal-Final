ALTER TABLE public.hero_settings
  ADD COLUMN IF NOT EXISTS main_title_ar text DEFAULT '',
  ADD COLUMN IF NOT EXISTS subtitle_line1_ar text DEFAULT '',
  ADD COLUMN IF NOT EXISTS subtitle_line2_ar text DEFAULT '',
  ADD COLUMN IF NOT EXISTS description_ar text DEFAULT '';