-- Allow public updates on feature_classes (demo app uses fake auth)
DROP POLICY IF EXISTS "Auth users can update feature_classes" ON public.feature_classes;
CREATE POLICY "Anyone can update feature_classes"
ON public.feature_classes
FOR UPDATE
TO public
USING (true)
WITH CHECK (true);

-- Also fix themes update policy for same reason
DROP POLICY IF EXISTS "Auth users can update themes" ON public.themes;
CREATE POLICY "Anyone can update themes"
ON public.themes
FOR UPDATE
TO public
USING (true)
WITH CHECK (true);

-- Fix insert policies too
DROP POLICY IF EXISTS "Auth users can insert feature_classes" ON public.feature_classes;
CREATE POLICY "Anyone can insert feature_classes"
ON public.feature_classes
FOR INSERT
TO public
WITH CHECK (true);

DROP POLICY IF EXISTS "Auth users can insert themes" ON public.themes;
CREATE POLICY "Anyone can insert themes"
ON public.themes
FOR INSERT
TO public
WITH CHECK (true);

-- Fix delete policies
DROP POLICY IF EXISTS "Auth users can delete feature_classes" ON public.feature_classes;
CREATE POLICY "Anyone can delete feature_classes"
ON public.feature_classes
FOR DELETE
TO public
USING (true);

DROP POLICY IF EXISTS "Auth users can delete themes" ON public.themes;
CREATE POLICY "Anyone can delete themes"
ON public.themes
FOR DELETE
TO public
USING (true);