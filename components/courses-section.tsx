import type { CourseSummary } from "@/types/course";
import React, { ReactNode } from "react";
import { CourseCard } from "./course-card";
import clsx from "clsx";

export interface CoursesSectionProps {
  courses: CourseSummary[];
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
        "flex flex-col items-center justify-center p-4 w-full mx-auto lg:pt-18",
        className
      )}
    >
      <div className="flex items-end justify-between w-full mb-4 lg:mb-5">
        <h1 className="font-semibold text-gray-base text-[22px] lg:text-2xl">
          {title}
        </h1>
      </div>
      <div className="flex justify-center w-full">
        {courses.length > 0 ? (
          courses.map((course) => <CourseCard key={course.courseId} course={course} />)
        ) : (
          <p className="text-gray-base">Pronto publicaremos nuestro curso.</p>
        )}
      </div>
    </section>
  );
};
