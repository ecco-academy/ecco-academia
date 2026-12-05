import { Card, CardContent } from "@/components/ui/card";
import type { CourseLevel } from "@/types/course";
import React from "react";
import { Timer } from "lucide-react";
import clsx from "clsx";
import { Book } from "lucide-react";
import { ChartNoAxesColumnIncreasing } from "lucide-react";

const mapLevelToText: Record<CourseLevel, string> = {
  beginner: "Principiante",
  intermediate: "Intermedio",
  advanced: "Avanzado",
};

export interface CourseDetailsCardProps {
  className?: string;
  duration?: string;
  lessonsCount: number;
  level?: CourseLevel | null;
  children?: React.ReactNode;
}
export const CourseDetailsCard: React.FC<CourseDetailsCardProps> = ({
  className,
  duration,
  lessonsCount,
  level,
  children,
}) => {
  return (
    <Card className={clsx("pt-4", className)}>
      <CardContent className="flex flex-col justify-center h-full">
        <div className="w-full flex justify-between text-gray-base">
          <span className="flex items-center gap-1">
            <Timer className="text-gray-dark" size={18} />
            Duración:
          </span>
          <span className="text-gray-dark">{duration ?? "Por definir"}</span>
        </div>
        <ul className="mt-4 w-full relative rounded-md border  flex justify-between overflow-hidden text-gray-dark">
          <li className="w-full">
            <header className="flex justify-center items-center w-full gap-[5px]  bg-gray-200 text-xs py-2">
              <Book className="mt-[1px]" size={10} />{" "}
              <span className="leading-none">Lecciones</span>
            </header>
            <p className="flex justify-center w-full bg-gray-100 py-2 font-medium">
              {lessonsCount} {lessonsCount === 1 ? "clase" : "clases"}
            </p>
          </li>
          <li>
            <div className="h-full bg-gray-200 w-[1px]"></div>
          </li>
          <li className="w-full">
            <header className="flex justify-center items-center w-full gap-[5px]  bg-gray-200 text-xs py-2">
              <ChartNoAxesColumnIncreasing className="mt-[1px]" size={11} />{" "}
              <span className="leading-none">Nivel</span>
            </header>
            <p className="flex justify-center w-full bg-gray-100 py-2 font-medium">
              {level ? (
                <span className="capitalize">{mapLevelToText[level]}</span>
              ) : (
                "Todos"
              )}
            </p>
          </li>
        </ul>
        {children}
      </CardContent>
    </Card>
  );
};
