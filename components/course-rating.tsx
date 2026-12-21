import { Star } from "lucide-react";

function Stars({ className }: { className: string }) {
  return (
    <span className="flex w-max gap-0.5">
      {[0, 1, 2, 3, 4].map((i) => (
        <Star key={i} className={`size-4 shrink-0 fill-current ${className}`} />
      ))}
    </span>
  );
}

/** Estrellas y nota media (de 0 a 5). */
export function CourseRating({ average }: { average: number }) {
  const label = new Intl.NumberFormat("es", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(average);

  return (
    <div className="mb-4 flex items-center gap-2 text-gray-dark">
      {/* Las estrellas llenas se recortan a la nota: 4,8 llena el 96 %. */}
      <span
        role="img"
        aria-label={`${label} de 5 estrellas`}
        className="relative"
      >
        <Stars className="text-gray-300" />
        <span
          className="absolute inset-y-0 left-0 overflow-hidden"
          style={{ width: `${(average / 5) * 100}%` }}
        >
          <Stars className="text-amber-400" />
        </span>
      </span>
      <span aria-hidden>{label}</span>
    </div>
  );
}
