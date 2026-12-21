-- Curso de ejemplo: «Qué vas a aprender» con frases algo más largas.
update public.courses
set learning_outcomes = array[
  'Definir una oferta de masajes clara y atractiva',
  'Fijar precios rentables y defenderlos con confianza',
  'Conseguir clientes sin gastar en publicidad y lograr que vuelvan',
  'Organizar tu semana sin agotarte'
]
where id = 'e0000000-0000-4000-8000-0000000000c1';
