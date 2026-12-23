-- RF-CAT-13: caracteristicas_de, columna generada de productos y vista caracteristicas_productos.
begin;
select plan(47);
-- preámbulo común (se copia en cada test)
create function pg_temp.como(p_uid uuid) returns void language sql as $$
  select set_config('role', 'authenticated', true),
         set_config('request.jwt.claims', json_build_object('sub', p_uid, 'role', 'authenticated')::text, true)
$$;
create function pg_temp.crear_usuario(p_id uuid, p_nombre text) returns void language sql as $$
  insert into auth.users (id, email, raw_user_meta_data)
  values (p_id, p_nombre || '@test.local', jsonb_build_object('nombre', p_nombre))
$$;

-- Variantes reales de los nombres.
select is(public.caracteristicas_de(nombre), esperado::jsonb, nombre)
from (values
  ('tv 32'' smart', '{"pulgadas": 32}'),
  ('TV 32¨ SMART', '{"pulgadas": 32}'),
  ('tv 32" smart', '{"pulgadas": 32}'),
  ('tv 55 pulg', '{"pulgadas": 55}'),
  ('termo 12 lts', '{"litros": 12}'),
  ('olla 2,5 litros', '{"litros": 2.5}'),
  ('horno 15 ltrs', '{"litros": 15}'),
  ('jarra 500 ml', '{"ml": 500}'),
  ('lavadora 8.5 kg', '{"kg": 8.5}'),
  ('licuadora 450 w', '{"watts": 450}'),
  ('cocina 4 hornillas', '{"hornillas": 4}'),
  ('cocina 4 ornillas', '{"hornillas": 4}'),
  ('batidora 6 velocidades', '{"velocidades": 6}'),
  ('juego de ollas 12 pzas', '{"piezas": 12}'),
  ('sartén 30 cm', '{"cm": 30}'),
  ('batidora 4+1 velocidades', '{}'),
  ('jarra 2.5 hs', '{}'),
  ('arroz ５ kg', '{}'),
  ('leche 1/2 litro', '{}'),
  ('caño 3/4"', '{}'),
  ('bandeja 20x30 cm', '{}'),
  ('bandeja 20 x 30 cm', '{}'),
  ('bandeja 20 × 30 cm', '{}'),
  ('sartén inox 30 cm', '{"cm": 30}'),
  ('tv 32’ smart', '{"pulgadas": 32}'),
  ('tv 32‘ smart', '{"pulgadas": 32}'),
  ('tv 32″ smart', '{"pulgadas": 32}'),
  ('tv 32′ smart', '{"pulgadas": 32}'),
  ('torta 12 velas', '{}'),
  ('batidora 5 veloc', '{"velocidades": 5}'),
  ('plancha 1.200 w', '{"watts": 1200}'),
  ('plancha 1,200w', '{"watts": 1200}'),
  ('foco 1,5 w', '{"watts": 1.5}'),
  ('bidón 1.200 l', '{"litros": 1.2}'),
  ('regla 30 cms', '{"cm": 30}'),
  ('arroz 1 kilogramo', '{"kg": 1}'),
  ('azúcar 5 kilogramos', '{"kg": 5}'),
  ('Funda sin medida', '{}'),
  ('lavadora 8,50 kg 450w', '{"kg": 8.5, "watts": 450}')
) as v (nombre, esperado);

select is(public.caracteristicas_de('olla 2.50 l')::text, '{"litros": 2.5}', '2.50 se guarda como 2.5');

-- T y L. d: dueño de T · x: dueño de L
select pg_temp.crear_usuario(('99999999-7200-0000-0000-00000000000' || n)::uuid, nombre)
  from (values ('1', 'd'), ('2', 'x')) u (n, nombre);
insert into public.negocios (id, nombre, tipo) values
  ('aaaaaaaa-7200-0000-0000-000000000001', 'T', 'tienda'),
  ('aaaaaaaa-7200-0000-0000-000000000002', 'L', 'tienda');
insert into public.usuario_negocio (usuario_id, negocio_id, rol) values
  ('99999999-7200-0000-0000-000000000001', 'aaaaaaaa-7200-0000-0000-000000000001', 'dueno'),
  ('99999999-7200-0000-0000-000000000002', 'aaaaaaaa-7200-0000-0000-000000000002', 'dueno');

-- El importador inserta en productos con service_role: la columna generada tiene que poder ejecutar la función.
set local role service_role;
select lives_ok(
  $$insert into public.productos (negocio_id, codigo, nombre, tipo) values
    ('aaaaaaaa-7200-0000-0000-000000000001', 'A1', 'tv 32'' a', 'producto'),
    ('aaaaaaaa-7200-0000-0000-000000000001', 'A2', 'tv 32" b', 'producto'),
    ('aaaaaaaa-7200-0000-0000-000000000001', 'A3', 'tv 43" c', 'producto'),
    ('aaaaaaaa-7200-0000-0000-000000000002', 'B1', 'olla 7 litros', 'producto')$$,
  'service_role crea productos con la columna generada'
);
reset role;

update public.productos set nombre = 'tv 50" a' where negocio_id = 'aaaaaaaa-7200-0000-0000-000000000001' and codigo = 'A1';
select is(
  (select caracteristicas from public.productos where negocio_id = 'aaaaaaaa-7200-0000-0000-000000000001' and codigo = 'A1'),
  '{"pulgadas": 50}'::jsonb, 'renombrar recalcula la columna'
);

-- Lo que no se puede elegir en el panel no se ofrece: inactivos y servicios.
insert into public.productos (negocio_id, codigo, nombre, tipo, activo) values
  ('aaaaaaaa-7200-0000-0000-000000000001', 'A4', 'tv 60" d', 'producto', false),
  ('aaaaaaaa-7200-0000-0000-000000000001', 'A5', 'alquiler tv 70"', 'servicio', true);

select pg_temp.como('99999999-7200-0000-0000-000000000001');
-- Un dígito que no es 0-9 no rompe el alta.
select lives_ok(
  $$select public.guardar_producto('aaaaaaaa-7200-0000-0000-000000000001', '{"codigo":"A6","nombre":"arroz ５ kg","tipo":"producto"}')$$,
  'guardar_producto acepta un nombre con dígitos de ancho completo'
);
select is(
  (select array_agg(clave || '=' || valor order by valor) from public.caracteristicas_productos),
  array['pulgadas=32', 'pulgadas=43', 'pulgadas=50'], 'T: sus valores, sin repetir ni los de inactivos o servicios'
);

select pg_temp.como('99999999-7200-0000-0000-000000000002');
select is(
  (select array_agg(clave || '=' || valor) from public.caracteristicas_productos),
  array['litros=7'], 'L solo ve lo suyo'
);

reset role;
select is(has_table_privilege('anon', 'public.caracteristicas_productos', 'SELECT'), false, 'anon no lee la vista');
select is(
  has_function_privilege('authenticated', 'public.caracteristicas_de(text)', 'EXECUTE'), false,
  'authenticated no ejecuta la función'
);

select * from finish();
rollback;
