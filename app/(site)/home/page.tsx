import { BannerSection } from "@/components/banner-section";
import { CoursesSection } from "@/components/courses-section";
import { PersonalizedAdviceCard } from "@/components/personalized-advice-card";
import {
  bannerSectionContent,
  coursesSectionContent,
  personalizedServiceContent,
} from "@/content/home";
import { getFeaturedCourses } from "@/lib/server/catalog";

export default async function HomePage() {
  const courses = await getFeaturedCourses();

  return (
    <div className="pb-10 lg:pb-20">
      <BannerSection {...bannerSectionContent} />
      <div className="max-w-screen-full mx-auto">
        <CoursesSection {...coursesSectionContent} courses={courses} />
        <div className="p-4 pt-2">
          <PersonalizedAdviceCard {...personalizedServiceContent} />
        </div>
      </div>
    </div>
  );
}
