import Link from "next/link";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";
import type { CourseSummary } from "@/types/course";

type BuyableCourse = Pick<CourseSummary, "slug" | "price">;

/** Botón de compra a todo el ancho, en dos líneas; lleva a la página de pago. */
export function BuyCourseButton({ course }: { course: BuyableCourse }) {
  return (
    <Button
      asChild
      className="h-16 w-full flex-col gap-0.5 rounded-lg text-white md:h-16"
    >
      <Link href={`/courses/${course.slug}/payment`}>
        <span className="text-[16px] leading-6 font-bold">
          {course.price
            ? `Comprar por ${formatPrice(course.price.amountCents, course.price.currency)}`
            : "Comprar curso"}
        </span>
        <span className="text-[13px] leading-4 font-semibold">
          Acceso de por vida
        </span>
      </Link>
    </Button>
  );
}

/** Barra de compra fija abajo en móvil y tablet; en PC el botón va en la cabecera. */
export function BuyCourseBar({ course }: { course: BuyableCourse }) {
  return (
    <div
      data-buy-bar
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-background px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden"
    >
      <BuyCourseButton course={course} />
    </div>
  );
}
