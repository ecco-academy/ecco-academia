import Form from "next/form";
import Link from "next/link";
import {
  Status,
  Empty,
  PageHeader,
  Pagination,
  readPage,
  Table,
} from "@/components/admin/page-parts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatDate } from "@/lib/format";
import { listUsers, PAGE_SIZE } from "@/lib/server/admin-people";

export const metadata = { title: "Usuarios" };

export default async function UsersPage({
  searchParams,
}: PageProps<"/admin/usuarios">) {
  const params = await searchParams;
  const search = typeof params.q === "string" ? params.q : "";
  const page = readPage(params.pagina);
  const { users, total } = await listUsers(search, page);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Usuarios"
        description={total === 1 ? "1 usuario" : `${total} usuarios`}
      />
      <Form action="/admin/usuarios" className="flex max-w-lg gap-2">
        <Input
          key={search}
          type="search"
          name="q"
          defaultValue={search}
          placeholder="Nombre o correo"
          aria-label="Buscar por nombre o correo"
          className="bg-white"
        />
        <Button type="submit" variant="outline">
          Buscar
        </Button>
      </Form>

      {users.length === 0 ? (
        <Empty>
          {search ? `Nadie coincide con «${search}».` : "No hay usuarios aquí."}
        </Empty>
      ) : (
        <Table
          head={["Usuario", "Acceso", "Progreso", "Alta", "Última entrada"]}
        >
          {users.map((u) => (
            <tr key={u.id}>
              <td>
                <Link
                  href={`/admin/usuarios/${u.id}`}
                  className="font-medium text-gray-dark hover:underline"
                >
                  {u.fullName || u.email}
                </Link>
                <span className="block text-gray-base">{u.email}</span>
              </td>
              <td>
                {u.role === "admin" ? (
                  <Status tone="muted">Admin</Status>
                ) : u.hasAccess ? (
                  <Status tone="neutral">Con acceso</Status>
                ) : (
                  <span className="text-gray-base">Sin acceso</span>
                )}
              </td>
              <td className="tabular-nums">
                {u.hasAccess ? `${u.progressPercent} %` : "—"}
              </td>
              <td className="whitespace-nowrap">{formatDate(u.createdAt)}</td>
              <td className="whitespace-nowrap">
                {u.lastSignInAt ? formatDate(u.lastSignInAt) : "Nunca"}
              </td>
            </tr>
          ))}
        </Table>
      )}
      <Pagination
        page={page}
        pageSize={PAGE_SIZE}
        total={total}
        href={(p) =>
          `/admin/usuarios?${new URLSearchParams({ ...(search && { q: search }), pagina: String(p) })}`
        }
      />
    </div>
  );
}
