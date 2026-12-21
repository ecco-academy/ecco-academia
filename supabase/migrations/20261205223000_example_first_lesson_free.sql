-- La primera clase del curso de ejemplo («Cómo usar la plataforma») es gratis:
-- visible sin comprar y marcada como «Gratis» en el temario.
update public.lessons
set is_preview = true
where id = 'e0000000-0000-4000-8000-000000000102';
