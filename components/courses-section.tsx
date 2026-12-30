import type { CourseDetail } from "@/types/course";
import React, { ReactNode } from "react";
import { CourseCard } from "./course-card";
import clsx from "clsx";

export interface CoursesSectionProps {
  courses: CourseDetail[];
  title?: ReactNode;
  className?: string;
}

export const CoursesSection: React.FC<CoursesSectionProps> = ({
  courses,
  title,
  className,
}) => {
  return (
    <section
      className={clsx(
        "flex flex-col items-center justify-center p-4 w-full mx-auto lg:pt-10",
        className
      )}
    >
      <div className="flex items-end justify-between w-full mb-3 lg:mb-4">
        <h1 className="font-medium text-heading text-[16px] lg:text-[20px]">
          {title}
        </h1>
      </div>
      <div className="flex justify-center w-full">
        {courses.length > 0 ? (
          courses.map((course) => (
            <CourseCard
              key={course.courseId}
              course={course}
            />
          ))
        ) : (
          <p className="text-gray-base">Pronto publicaremos nuestro curso.</p>
        )}
      </div>
    </section>
  );
};
