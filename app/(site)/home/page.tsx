import { BannerSection } from "@/components/banner-section";
import { CoursesSection } from "@/components/courses-section";
import { PersonalizedAdviceCard } from "@/components/personalized-advice-card";
import {
  bannerSectionContent,
  coursesSectionContent,
  personalizedServiceContent,
} from "@/content/home";
import { getCourseBySlug, getFeaturedCourses } from "@/lib/server/catalog";

export default async function HomePage() {
  const featured = await getFeaturedCourses();
  const details = await Promise.all(
    featured.map((course) => getCourseBySlug(course.slug)),
  );
  const courses = details.filter((course) => course !== null);

  return (
    <div className="pb-10 lg:pb-20">
      <BannerSection {...bannerSectionContent} course={courses[0] ?? null} />
      <div className="max-w-screen-full mx-auto">
        <CoursesSection
          {...coursesSectionContent}
          courses={courses}
        />
        <div className="p-4 pt-6 lg:pt-10">
          <PersonalizedAdviceCard {...personalizedServiceContent} />
        </div>
      </div>
    </div>
  );
}
