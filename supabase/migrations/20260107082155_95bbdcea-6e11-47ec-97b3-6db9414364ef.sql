-- Add location column to menu_items
ALTER TABLE public.menu_items 
ADD COLUMN location text DEFAULT 'Delhi NCR';

-- Create an index for faster location filtering
CREATE INDEX idx_menu_items_location ON public.menu_items(location);

-- Update some sample data with different locations (if data exists)
UPDATE public.menu_items SET location = 'Mumbai' WHERE id IN (
  SELECT id FROM public.menu_items ORDER BY created_at LIMIT 2
);

UPDATE public.menu_items SET location = 'Bangalore' WHERE id IN (
  SELECT id FROM public.menu_items ORDER BY created_at OFFSET 2 LIMIT 2
);

UPDATE public.menu_items SET location = 'Meerut' WHERE id IN (
  SELECT id FROM public.menu_items ORDER BY created_at OFFSET 4 LIMIT 2
);