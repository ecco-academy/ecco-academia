-- Curso de ejemplo: «Qué vas a aprender» con dos palabras menos por frase.
update public.courses
set learning_outcomes = array[
  'Definir una oferta de masajes clara',
  'Fijar precios rentables con confianza',
  'Conseguir clientes sin publicidad y lograr que vuelvan',
  'Organizar tu semana'
]
where id = 'e0000000-0000-4000-8000-0000000000c1';
