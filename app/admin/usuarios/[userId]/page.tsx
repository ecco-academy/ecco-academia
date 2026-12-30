import { notFound } from "next/navigation";
import { ActionButton } from "@/components/admin/action-button";
import { AdminForm } from "@/components/admin/admin-form";
import { SelectField, TextField } from "@/components/admin/fields";
import {
  Status,
  Empty,
  OrderStatusText,
  PageHeader,
  Panel,
  Table,
} from "@/components/admin/page-parts";
import { formatDate, formatPrice } from "@/lib/format";
import { listAdminCourses } from "@/lib/server/admin-content";
import {
  getUserDetail,
  isCurrent,
  type AdminAccess,
} from "@/lib/server/admin-people";
import { grantAccess, revokeAccess } from "../actions";

export const metadata = { title: "Usuario" };

function AccessState({ access }: { access: AdminAccess }) {
  if (access.revoked_at) return <Status tone="muted">Retirado</Status>;
  if (isCurrent(access)) return <Status tone="neutral">Vigente</Status>;
  return <Status tone="muted">Caducado</Status>;
}

export default async function UserPage({
  params,
}: PageProps<"/admin/usuarios/[userId]">) {
  const { userId } = await params;
  const [user, courses] = await Promise.all([
    getUserDetail(userId),
    listAdminCourses(),
  ]);
  if (!user) notFound();

  const current = new Set(
    user.access.filter(isCurrent).map((a) => a.product_id),
  );
  const grantable = courses.filter((c) => !current.has(c.productId));

  const facts = [
    ["Correo", user.email],
    ["Alta", formatDate(user.createdAt)],
    [
      "Última entrada",
      user.lastSignInAt ? formatDate(user.lastSignInAt) : "Nunca",
    ],
    [
      "Última clase vista",
      user.lastActivityAt ? formatDate(user.lastActivityAt) : "Ninguna",
    ],
  ];

  return (
    <div className="space-y-3">
      <PageHeader
        title={user.fullName || user.email}
        description={
          user.role === "admin" && <Status tone="muted">Administrador</Status>
        }
        back={{ href: "/admin/usuarios", label: "Usuarios" }}
      />

      <Panel>
        <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt className="text-sm text-gray-base">{label}</dt>
              <dd className="mt-1 font-medium break-words text-gray-dark">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </Panel>

      <section className="space-y-3">
        {user.role === "admin" && (
          <p className="text-sm text-gray-base">
            Los administradores ven todos los cursos sin necesitar acceso.
          </p>
        )}
        {user.access.length === 0 ? (
          <Empty title="Accesos">No tiene acceso a ningún curso.</Empty>
        ) : (
          <Table
            title="Accesos"
            head={["Curso", "Estado", "Origen", "Vigencia", "Progreso", ""]}
          >
            {user.access.map((a) => {
              const progress = user.progress.find(
                (p) => p.courseId === a.products.courses?.id,
              );
              return (
                <tr key={a.id}>
                  <td className="font-medium text-gray-dark">
                    {a.products.title}
                    {a.note && (
                      <span className="block font-normal text-gray-base">
                        {a.note}
                      </span>
                    )}
                  </td>
                  <td>
                    <AccessState access={a} />
                  </td>
                  <td>{a.source === "order" ? "Compra" : "Manual"}</td>
                  <td className="whitespace-nowrap">
                    {formatDate(a.starts_at)} –{" "}
                    {a.ends_at ? formatDate(a.ends_at) : "sin fin"}
                  </td>
                  <td className="whitespace-nowrap tabular-nums">
                    {progress && !a.revoked_at
                      ? `${progress.percent} % (${progress.completed} de ${progress.total})`
                      : "—"}
                  </td>
                  <td>
                    {isCurrent(a) && (
                      <ActionButton
                        action={revokeAccess.bind(null, a.id)}
                        confirm={{
                          title: "¿Retirar el acceso a este curso?",
                          description:
                            a.source === "order"
                              ? "Este usuario pagó el curso: retirarlo no le devuelve el dinero."
                              : "Dejará de ver las clases de pago.",
                          label: "Retirar acceso",
                        }}
                        className="text-destructive"
                      >
                        Retirar
                      </ActionButton>
                    )}
                  </td>
                </tr>
              );
            })}
          </Table>
        )}
      </section>

      {user.role !== "admin" && grantable.length > 0 && (
        <Panel
          title="Dar acceso"
          description="Para cortesías o pagos hechos por otra vía. No cuenta como venta."
        >
          <AdminForm
            action={grantAccess.bind(null, user.id)}
            submitLabel="Dar acceso"
            resetOnSuccess
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <SelectField
                label="Curso"
                name="product_id"
                options={grantable.map((c) => ({
                  value: c.productId,
                  label:
                    c.status === "published"
                      ? c.title
                      : `${c.title} (no publicado)`,
                }))}
              />
              <TextField
                label="Hasta (opcional)"
                name="ends_on"
                type="date"
                hint="Vacío: de por vida."
              />
            </div>
            <TextField
              label="Nota (opcional)"
              name="note"
              maxLength={300}
              placeholder="Motivo; solo la ve el administrador"
            />
          </AdminForm>
        </Panel>
      )}

      <section className="space-y-3">
        {user.orders.length === 0 ? (
          <Empty title="Pedidos">No ha hecho ningún pedido.</Empty>
        ) : (
          <Table title="Pedidos" head={["Fecha", "Curso", "Importe", "Estado"]}>
            {user.orders.map((o) => (
              <tr key={o.id}>
                <td className="whitespace-nowrap">{formatDate(o.date)}</td>
                <td>{o.product}</td>
                <td className="whitespace-nowrap tabular-nums">
                  {formatPrice(o.amountCents, o.currency)}
                </td>
                <td>
                  <OrderStatusText status={o.status} />
                </td>
              </tr>
            ))}
          </Table>
        )}
      </section>
    </div>
  );
}
