import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Image } from "@/components/ui/image";
import type { CourseSummary } from "@/types/course";
import React from "react";
import clsx from "clsx";
import Link from "next/link";
import { Avatar, AvatarImage } from "@/components/ui/avatar";

export interface CourseCardProps {
  course: CourseSummary;
  className?: string;
}

export const CourseCard: React.FC<CourseCardProps> = ({ course, className }) => {
  const href = `/courses/${course.slug}/details`;

  return (
    <Card
      className={clsx(
        "relative flex flex-col md:flex-row justify-start w-full overflow-hidden gap-0 p-0 h-full min-h-[250px]",
        className
      )}
    >
      {course.coverUrl && (
        <Image
          src={course.coverUrl}
          alt={course.title}
          width={300}
          height={300}
          className="w-auto h-auto max-w-[450px] object-cover shrink-0"
        />
      )}

      <div className="p-4 md:p-6 px-6 md:px-8 pb-6 flex flex-col justify-between w-full">
        <div>
          <h2 className="text-xl font-bold text-gray-dark lg:text-2xl mb-2">
            {/* El enlace cubre toda la tarjeta (after:absolute). */}
            <Link href={href} className="after:absolute after:inset-0">
              {course.title}
            </Link>
          </h2>
          <p className="text-gray-base mb-6 text-base">
            {course.shortDescription ?? course.description}
          </p>
        </div>
        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center max-w-50 w-full md:max-w-none">
            <Avatar className="me-2 mt-1">
              <AvatarImage
                src={course.instructor?.avatarUrl || "/profile.png"}
                alt={course.instructor?.name || ""}
              />
            </Avatar>
            <div>
              {course.instructor?.name && (
                <span className="text-sm text-gray-500 font-semibold">
                  Por <span>{course.instructor.name}</span>
                </span>
              )}
              <span className="block text-xs text-gray-400 leading-3">
                {course.instructor?.bio}
              </span>
            </div>
          </div>
          <Button variant="outline" asChild className="relative z-10">
            <Link href={href}>Ver detalles</Link>
          </Button>
        </div>
      </div>
    </Card>
  );
};
