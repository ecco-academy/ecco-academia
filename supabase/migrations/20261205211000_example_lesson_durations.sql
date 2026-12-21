-- Duraciones de ejemplo para las clases del curso de ejemplo, para ver el
-- temario como quedará. Con Mux, duration_s lo rellenará el webhook al procesar el video.
update public.lessons as l
set duration_s = v.duration_s
from (values
  ('e0000000-0000-4000-8000-000000000102'::uuid, 245),
  ('e0000000-0000-4000-8000-000000000201'::uuid, 417),
  ('e0000000-0000-4000-8000-000000000202'::uuid, 538),
  ('e0000000-0000-4000-8000-000000000203'::uuid, 386),
  ('e0000000-0000-4000-8000-000000000301'::uuid, 612),
  ('e0000000-0000-4000-8000-000000000302'::uuid, 480),
  ('e0000000-0000-4000-8000-000000000303'::uuid, 355),
  ('e0000000-0000-4000-8000-000000000401'::uuid, 703),
  ('e0000000-0000-4000-8000-000000000402'::uuid, 451),
  ('e0000000-0000-4000-8000-000000000403'::uuid, 529)
) as v(id, duration_s)
where l.id = v.id;
