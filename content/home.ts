import { BannerSectionProps } from "@/components/banner-section";
import { CoursesSectionProps } from "@/components/courses-section";
import { PersonalizedAdviceCardProps } from "@/components/personalized-advice-card";

export const bannerSectionContent: BannerSectionProps = {
  title: "Bienvenido a Ecco",
  description: "Te mostramos el mapa hacia un negocio de masajes exitoso.",
  desktopImageSrc: "/bannerDesktop.png",
  desktopImageAlt: "Imagen de estiramiento por Magui",
  mobileImageSrc: "/bannerMobile.png",
  mobileImageAlt: "Imagen de estiramiento por Magui",
};

export const coursesSectionContent: Partial<CoursesSectionProps> = {
  title: "Cursos destacados",
};

export const personalizedServiceContent: PersonalizedAdviceCardProps = {
  title: "Asesoría 1 a 1 con Magui",
  duration: "45 minutos",
  method: "Vía Zoom",
  description:
    "Obtén una consejería personalizada. Resuelve tus dudas sobre el negocio del masaje.",
};
