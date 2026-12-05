import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import React from "react";

export interface CourseBreadcrumbProps {
  courseTitle: string;
  courseHref?: string;
  /** Último paso, p. ej. "Pago". Sin él, el curso es la página actual. */
  current?: string;
  className?: string;
}

export const CourseBreadcrumb: React.FC<CourseBreadcrumbProps> = ({
  courseTitle,
  courseHref,
  current,
  className,
}) => (
  <Breadcrumb className={className}>
    <BreadcrumbList>
      <BreadcrumbItem>
        <BreadcrumbLink href="/home">Inicio</BreadcrumbLink>
      </BreadcrumbItem>
      <BreadcrumbSeparator />
      <BreadcrumbItem>
        <BreadcrumbPage>Cursos</BreadcrumbPage>
      </BreadcrumbItem>
      <BreadcrumbSeparator />
      <BreadcrumbItem>
        {current && courseHref ? (
          <BreadcrumbLink href={courseHref}>{courseTitle}</BreadcrumbLink>
        ) : (
          <BreadcrumbPage>{courseTitle}</BreadcrumbPage>
        )}
      </BreadcrumbItem>
      {current && (
        <>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{current}</BreadcrumbPage>
          </BreadcrumbItem>
        </>
      )}
    </BreadcrumbList>
  </Breadcrumb>
);
