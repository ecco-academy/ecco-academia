-- Curso de ejemplo: dos puntos más en «Qué vas a aprender».
update public.courses
set learning_outcomes = array[
  'Definir una oferta de masajes clara',
  'Fijar precios rentables con confianza',
  'Conseguir clientes sin publicidad',
  'Pedir reseñas con naturalidad',
  'Crear un programa de recomendaciones',
  'Organizar tu semana'
]
where id = 'e0000000-0000-4000-8000-0000000000c1';
