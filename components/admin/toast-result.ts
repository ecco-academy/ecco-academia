import { toast } from "sonner";
import type { ActionResult } from "@/types/admin";

/** Avisa de cómo ha ido una acción del panel. */
export function toastResult(result: ActionResult) {
  // Los errores duran más: suelen decir qué hay que corregir.
  if (!result.ok) toast.error(result.error, { duration: 8000 });
  else if (result.message) toast.success(result.message);
}
