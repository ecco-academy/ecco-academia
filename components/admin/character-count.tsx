import { cn } from "@/lib/utils/utils";

const number = new Intl.NumberFormat("es-ES");

/** «120 / 300» debajo de un campo, a la derecha; en rojo si se pasa. */
export function CharacterCount({
  id,
  length,
  max,
}: {
  id: string;
  length: number;
  max: number;
}) {
  const over = length > max;
  return (
    <p
      id={id}
      className={cn(
        "ml-auto shrink-0 text-xs leading-5 tabular-nums",
        over ? "font-semibold text-destructive" : "text-gray-base",
      )}
    >
      <span className="sr-only">Caracteres: </span>
      {number.format(length)} / {number.format(max)}
    </p>
  );
}
