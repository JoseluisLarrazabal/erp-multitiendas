-- RF-CAT-13: filtrar por características (pulgadas, litros, kg...). No hay campos propios: están escritas en el nombre
-- ("tv 32' smart") y solo esta función las lee.
-- Si cambian los patrones: `create or replace` de la función y luego
-- `alter table public.productos alter column caracteristicas set expression as (public.caracteristicas_de(nombre))`,
-- que recalcula lo guardado sin soltar las vistas.

-- No esperar detrás del backup: un ALTER TABLE en cola frenaría también las lecturas.
set lock_timeout = '5s';

create function public.caracteristicas_de(p_nombre text)
returns jsonb
language sql
immutable
parallel safe
set search_path = ''
as $$
  -- Primera coincidencia de cada clave. La coma decimal se lee como punto. [0-9] y no \d: con ICU, \d acepta dígitos
  -- que ::numeric rechaza y el producto no se podría guardar. "4+1", "1/2" y 3/4" no dan nada.
  select coalesce(jsonb_object_agg(p.clave, trim_scale(
      -- Solo en watts un separador con 3 cifras detrás es de miles (1.200 w); en las demás claves es decimal.
      case when p.clave = 'watts' then regexp_replace(m.v[1], '\.([0-9]{3})$', '\1') else m.v[1] end::numeric
    )) filter (where m.v is not null), '{}'::jsonb)
  from (values
    ('pulgadas',    '(?<![0-9.+/])([0-9]{1,3}(?:\.[0-9]+)?)\s*(?:["”“´`¨''’‘″′]|pulg)'),
    ('litros',      '(?<![0-9.+/])([0-9]{1,4}(?:\.[0-9]+)?)\s*(?:litros?|ltrs?|lts?|l)\M'),
    ('ml',          '(?<![0-9.+/])([0-9]{1,4})\s*(?:mls?|cc)\M'),
    ('kg',          '(?<![0-9.+/])([0-9]{1,4}(?:\.[0-9]+)?)\s*(?:kilogramos?|kilos?|kgs?)\M'),
    ('watts',       '(?<![0-9.+/])([0-9]{1,5}(?:\.[0-9]+)?)\s*(?:watts?|wats?|w)\M'),
    ('hornillas',   '(?<![0-9.+/])([0-9]{1,2})\s*h?orn(?:illas?|allas?)'),
    -- vel(?!a): "12 velas" no son velocidades; las erratas sí cuentan.
    ('velocidades', '(?<![0-9.+/])([0-9]{1,2})\s*vel(?!a)'),
    ('piezas',      '(?<![0-9.+/])([0-9]{1,3})\s*(?:piezas?|pzas?|pzs?|pcs)\M'),
    -- En "20x30 cm" el 30 es la segunda medida de un tamaño, no los cm. La x pegada a una palabra ("inox") no cuenta.
    ('cm',          '(?<![0-9.+/])(?<!(^|[^[:alpha:]])[x×]\s*)([0-9]{1,3}(?:\.[0-9]+)?)\s*(?:cms?|cent[ií]metros?)\M')
  ) as p (clave, patron)
  cross join lateral (select regexp_match(translate(lower(p_nombre), ',', '.'), p.patron) as v) m
$$;

-- El importador (service_role) inserta en productos directo y la columna generada ejecuta la función.
revoke all on function public.caracteristicas_de(text) from public, anon, authenticated;
grant execute on function public.caracteristicas_de(text) to service_role;

alter table public.productos
  add column caracteristicas jsonb not null generated always as (public.caracteristicas_de(nombre)) stored;

-- En un trigger BEFORE la columna generada de `new` aún es null: sin quitarla, guardar sin cambios movería updated_at
-- (y dejaría fila en auditoría). Sale del nombre, así que no hace falta compararla.
create or replace function public.tocar_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  -- Guardar sin cambios no mueve updated_at (ni la versión, ni deja fila en auditoría).
  if to_jsonb(new) - 'updated_at' - 'caracteristicas' is distinct from to_jsonb(old) - 'updated_at' - 'caracteristicas' then
    new.updated_at := now();
  else
    new.updated_at := old.updated_at;
  end if;
  return new;
end;
$$;

-- Mismas vistas con las columnas nuevas al final (create or replace no permite reordenar).
create or replace view public.productos_lista
with (security_invoker = true)
as
select
  p.id, p.negocio_id, p.codigo, p.codigo_barras, p.nombre, p.marca, p.modelo,
  p.categoria_id, c.nombre as categoria_nombre, p.tipo, p.unidad, p.activo, p.foto_path,
  exists (select 1 from public.producto_precios pp where pp.producto_id = p.id) as con_precio,
  pr.moneda as moneda_principal,
  pr.monto as monto_principal,
  pr.monto_bs as principal_bs,
  p.peso_paquete_kg,
  p.caracteristicas
from public.productos p
left join public.categorias c on c.negocio_id = p.negocio_id and c.id = p.categoria_id
left join lateral (
  select b.moneda, b.monto, b.monto_bs
  from public.producto_precios_bs b
  where b.producto_id = p.id and b.lista in ('contado', 'normal')
  limit 1
) pr on true;

create or replace view public.inventario_lista
with (security_invoker = true)
as
select
  p.id, p.negocio_id, p.codigo, p.codigo_barras, p.nombre, p.marca, p.unidad, p.controla_serie, p.activo,
  p.stock_minimo,
  coalesce(s.total, 0) as stock_total,
  (p.activo and p.stock_minimo is not null and coalesce(s.total, 0) < p.stock_minimo) as stock_bajo,
  coalesce(s.negativo, false) as stock_negativo,
  p.categoria_id,
  p.caracteristicas
from public.productos p
left join lateral (
  select sum(st.cantidad) as total, bool_or(st.cantidad < 0) as negativo
  from public.stock st where st.producto_id = p.id
) s on true
where p.tipo <> 'servicio';

-- Valores distintos por categoría para los selects del panel (mismo patrón que marcas_productos). Solo activos y sin
-- servicios: una medida que solo tengan los demás daría una lista vacía.
create view public.caracteristicas_productos
with (security_invoker = true)
as
select distinct p.negocio_id, p.categoria_id, c.key as clave, (c.value)::numeric as valor
from public.productos p
cross join lateral jsonb_each(p.caracteristicas) c
where p.activo and p.tipo <> 'servicio';

revoke all on public.caracteristicas_productos from anon, authenticated, public;
grant select on public.caracteristicas_productos to authenticated;
