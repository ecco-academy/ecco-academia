import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { HoverShadow } from "@/components/hover-shadow";
import { Image } from "@/components/ui/image";
import clsx from "clsx";
import React, { ReactNode } from "react";

export interface PersonalizedAdviceCardProps {
  /** Título de la sección, encima de la card. */
  sectionTitle: ReactNode;
  title: ReactNode;
  duration: string;
  method: string;
  description: ReactNode;
  imageSrc: string;
  imageAlt: string;
  /** Enlace de WhatsApp para reservar. Sin él no se muestra el botón. */
  href?: string;
  className?: string;
}
export const PersonalizedAdviceCard: React.FC<PersonalizedAdviceCardProps> = ({
  description,
  duration,
  method,
  sectionTitle,
  title,
  imageSrc,
  imageAlt,
  href,
  className,
}) => {
  return (
    <section className={clsx("w-full", className)}>
      <h2 className="mb-3 lg:mb-4 font-medium text-heading text-[16px] lg:text-[20px]">
        {sectionTitle}
      </h2>
      <HoverShadow>
        <Card className="relative isolate w-full flex-col gap-0 overflow-hidden rounded-2xl border-0 p-0 text-heading shadow-none md:flex-row">
          {/* Madera en toda la card; el degradado la suaviza en la zona del texto. */}
          <Image
            src="/asesoria-madera-gris.webp"
            alt=""
            fill
            sizes="(min-width: 1080px) 1048px, 100vw"
            className="-z-10 object-cover object-right"
          />
          <div className="absolute inset-0 -z-10 bg-linear-to-b from-[#fbfafd]/70 from-45% to-transparent to-80% md:bg-linear-to-r md:from-55% md:to-85%" />
          <div className="flex flex-1 flex-col justify-start px-6 py-7 md:py-9 md:pr-4 md:pl-8 lg:pl-12">
            <h3 className="text-[22px] leading-tight font-semibold text-heading lg:text-[28px]">
              {title}
            </h3>
            <p className="mt-4 w-fit rounded-full border border-heading/20 px-3 py-1 text-sm font-semibold text-gray-dark">
              {duration} · {method}
            </p>
            <p className="mt-3 text-base leading-normal text-pretty lg:text-lg">{description}</p>
            {href && (
              <Button variant="outline" size="lg" className="mt-6 w-full bg-card sm:w-fit" asChild>
                <a href={href} target="_blank" rel="noopener noreferrer">
                  <WhatsAppIcon />
                  Agendar por WhatsApp
                </a>
              </Button>
            )}
          </div>
          {/* Recorte sin fondo, apoyado en el borde inferior de la card. */}
          <div className="relative mx-auto h-[300px] w-[240px] shrink-0 md:mx-6 md:mt-4 md:h-auto md:w-[205px] lg:mx-14 lg:w-[235px]">
            <Image
              src={imageSrc}
              alt={imageAlt}
              fill
              sizes="490px"
              className="object-cover object-top"
            />
          </div>
        </Card>
      </HoverShadow>
    </section>
  );
};

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}
