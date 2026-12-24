import Link from "next/link";
import { Play } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Botón a todo el ancho que abre el aula. Sin haber comprado, el aula empieza
 * por la primera clase gratis.
 */
export function StartCourseButton({ slug }: { slug: string }) {
  return (
    <Button
      asChild
      className="h-12 w-full text-[16px] font-bold text-white md:h-12"
    >
      <Link href={`/aprender/${slug}`}>
        <Play className="fill-current" aria-hidden />
        Iniciar
      </Link>
    </Button>
  );
}

/** Barra fija abajo en móvil y tablet; en PC el botón va en la tarjeta lateral. */
export function StartCourseBar({ slug }: { slug: string }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t bg-background px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
      <StartCourseButton slug={slug} />
    </div>
  );
}
