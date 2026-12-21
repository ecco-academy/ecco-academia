-- «Qué vas a aprender en este curso»: lista de frases cortas de la ficha.
alter table public.courses
  add column learning_outcomes text[] not null default '{}';

comment on column public.courses.learning_outcomes is
  'Lo que el alumno aprende, una frase por elemento y en orden. Vacío: la ficha no muestra la sección.';

-- Curso de ejemplo.
update public.courses
set learning_outcomes = array[
  'Definir qué masajes ofrecer, a quién y con qué propuesta de valor.',
  'Calcular cuánto te cuesta cada sesión y fijar precios con confianza.',
  'Conseguir tus primeros diez clientes sin gastar en publicidad.',
  'Aprovechar tu ficha de Google, tus redes y las reseñas.',
  'Lograr que tus clientes vuelvan y te recomienden.',
  'Organizar tu agenda sin descuidar tu cuerpo ni tu energía.'
]
where id = 'e0000000-0000-4000-8000-0000000000c1';
