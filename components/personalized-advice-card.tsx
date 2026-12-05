import { Button } from "@/components/ui/button";
import clsx from "clsx";
import Link from "next/link";
import React, { ReactNode } from "react";

export interface PersonalizedAdviceCardProps {
  title: ReactNode;
  duration: string;
  method: string;
  description: ReactNode;
  /** Enlace de reserva. Sin él no se muestra el botón (antes era un botón sin acción). */
  href?: string;
  className?: string;
}
export const PersonalizedAdviceCard: React.FC<PersonalizedAdviceCardProps> = ({
  description,
  duration,
  method,
  title,
  href,
  className,
}) => {
  return (
    <div
      className={clsx(
        "rounded-xl px-7 py-5 h-fit bg-gradient-to-br from-primary/10 to-primary/15 shadow-xs w-full",
        className
      )}
    >
      <h2 className="text-xl font-bold text-gray-600 lg:text-2xl">{title}</h2>
      <span className="text-primary-dark font-semibold mb-4 block">
        {duration} <span className="text-xs font-medium ms-2">{method}</span>
      </span>
      <p className="text-gray-500 mb-6">{description}</p>
      {href && (
        <div className="w-full flex items-center justify-end">
          <Button className="px-8" size={"lg"} asChild>
            <Link href={href}>Agenda tu cita</Link>
          </Button>
        </div>
      )}
    </div>
  );
};
