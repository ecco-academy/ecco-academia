import { Avatar, AvatarImage } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { formatDuration } from "@/lib/format";
import type { CourseDetail } from "@/types/course";
import React from "react";
import clsx from "clsx";
import { BookOpen, Clock, GraduationCap, Layers } from "lucide-react";
import Link from "next/link";

export interface CourseCardProps {
  course: CourseDetail;
  className?: string;
}

export const CourseCard: React.FC<CourseCardProps> = ({
  course,
  className,
}) => {
  const href = `/courses/${course.slug}/details`;

  return (
    <Card
      className={clsx(
        "relative flex flex-col md:flex-row justify-start w-full overflow-hidden gap-0 p-0 h-full transition-shadow duration-300 hover:shadow-[0_10px_24px_-8px_rgb(40_40_60/0.18)] has-focus-visible:ring-2 has-focus-visible:ring-primary-dark",
        className
      )}
    >
      <div className="px-6 py-6 md:px-8 md:py-8 flex flex-col justify-between w-full">
        <div>
          <h2 className="text-[22px] leading-tight font-semibold text-heading md:text-balance lg:text-[28px] mb-4">
            {/* El enlace cubre toda la tarjeta (after:absolute). */}
            <Link href={href} className="outline-none after:absolute after:inset-0">
              <GraduationCap
                className="me-2 inline-block size-[1.2em] align-[-0.22em] text-primary-deep"
                aria-hidden="true"
              />
              Curso: {course.title}
            </Link>
          </h2>
          <ul className="mb-3 flex flex-wrap items-center gap-2 text-sm font-semibold text-gray-dark">
            <li className="flex items-center gap-1.5 rounded-full border px-3 py-1">
              <Layers className="size-4 text-gray-base" aria-hidden />
              {course.modules.length}{" "}
              {course.modules.length === 1 ? "módulo" : "módulos"}
            </li>
            <li className="flex items-center gap-1.5 rounded-full border px-3 py-1">
              <BookOpen className="size-4 text-gray-base" aria-hidden />
              {course.lessonsCount} {course.lessonsCount === 1 ? "clase" : "clases"}
            </li>
            {course.totalDurationS !== null && (
              <li className="flex items-center gap-1.5 rounded-full border px-3 py-1">
                <Clock className="size-4 text-gray-base" aria-hidden />
                <span className="sr-only">Duración:</span>
                {formatDuration(course.totalDurationS)}
              </li>
            )}
          </ul>
          <p className="text-gray-base text-base text-pretty md:w-3/4">
            {course.shortDescription ?? course.description}
          </p>
        </div>
        {course.instructor && (
          <div className="mt-5 flex items-center">
            <Avatar className="me-2 mt-1">
              <AvatarImage
                src={course.instructor.avatarUrl || "/profile.png"}
                alt={course.instructor.name}
              />
            </Avatar>
            <div>
              <span className="text-sm text-gray-500 font-semibold">
                Por {course.instructor.name}
              </span>
              <span className="block text-xs text-gray-500 leading-3">
                {course.instructor.bio}
              </span>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
};
