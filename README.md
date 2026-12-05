# Ecco Academia

Academia online de Ecco: una sola app Next.js (App Router) sobre Supabase.
Los pagos (Stripe) y el video (Mux) se integran en las fases 2 y 3; ya no se usa Hotmart ni la API NestJS.

## Requisitos

- Node.js 20.9 o superior (CI usa 22)
- Docker, solo para levantar Supabase en local

## Puesta en marcha

```bash
npm install
cp .env.example .env.local     # rellenar las variables
npm run db:start               # Supabase local; imprime la URL y la publishable key
npm run dev                    # http://localhost:3000
```

## Entornos

| Entorno     | Supabase                                   | Dónde están las variables |
|-------------|--------------------------------------------|---------------------------|
| Desarrollo  | Local (`npm run db:start`, Docker)         | `.env.local`              |
| Producción  | Proyecto remoto                            | Variables de Vercel       |

El esquema de la base de datos vive en `supabase/migrations`; no se cambia a mano en el panel de Supabase.

```bash
npm run db:new nombre_del_cambio    # crea una migración vacía
npm run db:reset                    # recrea la BD local con migraciones + seed.sql
npm run db:types                    # regenera types/database.ts desde la BD local
npx supabase link --project-ref <ref>   # una vez, para enlazar el proyecto remoto
npm run db:push                     # aplica las migraciones pendientes en el remoto
```

## Scripts

| Script              | Qué hace                                     |
|---------------------|----------------------------------------------|
| `npm run dev`       | Servidor de desarrollo                       |
| `npm run lint`      | ESLint (config de Next, flat config)         |
| `npm run typecheck` | `tsc --noEmit`                               |
| `npm run build`     | Build de producción                          |
| `npm run check`     | Las tres anteriores, igual que en CI         |

## Estructura

- `app/(academy)` páginas públicas y del alumno; `app/auth` login y registro.
- `proxy.ts` refresca la sesión y protege `/cuenta`, `/aprender`, `/admin` y el pago (antes `middleware.ts`).
- `lib/supabase` clientes de Supabase: `client.ts` (navegador), `server.ts` (servidor) y `proxy.ts` (lógica del proxy).
- `components/ui` componentes shadcn/ui.
- `supabase/` configuración local, migraciones y seed.
