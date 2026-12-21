-- Curso de ejemplo: «Qué vas a aprender» con menos puntos y más cortos.
update public.courses
set learning_outcomes = array[
  'Definir tu oferta de masajes',
  'Fijar precios rentables',
  'Conseguir y fidelizar clientes',
  'Organizar tu semana'
]
where id = 'e0000000-0000-4000-8000-0000000000c1';
