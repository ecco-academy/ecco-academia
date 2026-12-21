-- Curso de ejemplo: descripciones de módulo más largas (se muestran en el temario).
update public.modules as m
set description = v.description
from (values
  ('e0000000-0000-4000-8000-0000000000d1'::uuid,
   'Empieza con buen pie: conoce la plataforma, define en qué punto está hoy tu práctica de masajes y decide qué quieres conseguir. Verás también cómo organizarte para avanzar a tu ritmo y llevar cada clase a tu día a día.'),
  ('e0000000-0000-4000-8000-0000000000d2'::uuid,
   'Define qué masajes vas a ofrecer, a quién van dirigidos y qué te diferencia de los demás. Aprenderás a presentar una carta de servicios clara y a valorar si te conviene trabajar en cabina, a domicilio o en empresas.'),
  ('e0000000-0000-4000-8000-0000000000d3'::uuid,
   'Calcula cuánto te cuesta realmente cada sesión y fija precios que puedas defender con confianza. Encontrarás tu punto de equilibrio y repasarás lo básico sobre cobros, facturas e impuestos para saber si de verdad ganas dinero.'),
  ('e0000000-0000-4000-8000-0000000000d4'::uuid,
   'Descubre dónde están tus clientes y cómo llegar a ellos sin gastar en publicidad. Trabajarás en conseguir los diez primeros, en cuidar tu ficha de Google y tus redes, en crear alianzas con negocios cercanos y en pedir reseñas con naturalidad.'),
  ('e0000000-0000-4000-8000-0000000000d5'::uuid,
   'Convierte una primera sesión en un cliente que vuelve y te trae a otros. Repasarás la experiencia completa que ofreces, el seguimiento después de cada visita y cómo poner en marcha un programa de recomendaciones sencillo.'),
  ('e0000000-0000-4000-8000-0000000000d6'::uuid,
   'Ordena tu agenda, tus reservas y tus descansos para que el negocio no te desgaste. Aprenderás a usar recordatorios, a cuidar tu cuerpo y tu energía, y terminarás con un plan concreto para los próximos 90 días.')
) as v (id, description)
where m.id = v.id;
