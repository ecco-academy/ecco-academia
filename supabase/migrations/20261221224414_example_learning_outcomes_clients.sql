-- Curso de ejemplo: acorta la frase sobre conseguir clientes.
update public.courses
set learning_outcomes = array_replace(
  learning_outcomes,
  'Conseguir clientes sin publicidad y lograr que vuelvan',
  'Conseguir clientes sin publicidad'
)
where id = 'e0000000-0000-4000-8000-0000000000c1';
