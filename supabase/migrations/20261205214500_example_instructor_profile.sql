-- Perfil de ejemplo más realista para la instructora del curso de ejemplo.
-- Texto provisional: sustituir por sus datos reales antes del lanzamiento.
update public.instructors
set bio = 'Masajista terapéutica y mentora de negocio',
    description = 'Lleva más de diez años dedicada al masaje terapéutico y deportivo, '
               || 'primero en centros de bienestar y después en su propio espacio. '
               || 'Hoy acompaña a masajistas que quieren trabajar por su cuenta: definir '
               || 'sus servicios, poner precios que salgan a cuenta y llenar la agenda '
               || 'con clientes que vuelven.'
where id = 'e0000000-0000-4000-8000-0000000000a1';
