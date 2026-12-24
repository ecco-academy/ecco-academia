import Link from "next/link";
import { Plus } from "lucide-react";
import { Empty, PageHeader } from "@/components/admin/page-parts";
import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";
import { listInstructors } from "@/lib/server/admin-content";

export const metadata = { title: "Instructores" };

export default async function InstructorsPage() {
  const instructors = await listInstructors();
  return (
    <div className="space-y-5">
      <PageHeader title="Instructores">
        <Button asChild size="sm">
          <Link href="/admin/instructores/nuevo">
            <Plus aria-hidden />
            Nuevo instructor
          </Link>
        </Button>
      </PageHeader>
      {instructors.length === 0 ? (
        <Empty>Todavía no hay instructores.</Empty>
      ) : (
        <ul className="grid gap-5 sm:grid-cols-[repeat(auto-fill,minmax(300px,380px))]">
          {instructors.map((i) => (
            <li
              key={i.id}
              className="relative flex items-center gap-4 rounded-md border bg-card p-4 text-sm transition-colors hover:border-neutral-400"
            >
              <Image
                src={i.avatar_url || "/profile.png"}
                alt=""
                width={56}
                height={56}
                className="size-10 rounded-full object-cover"
              />
              <div>
                <h2 className="font-medium text-heading">
                  <Link
                    href={`/admin/instructores/${i.id}`}
                    className="after:absolute after:inset-0"
                  >
                    {i.name}
                  </Link>
                </h2>
                {i.bio && <p className="text-gray-base">{i.bio}</p>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
