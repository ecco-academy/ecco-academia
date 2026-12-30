import { BannerSectionProps } from "@/components/banner-section";
import { CoursesSectionProps } from "@/components/courses-section";
import { PersonalizedAdviceCardProps } from "@/components/personalized-advice-card";

export const bannerSectionContent: Omit<BannerSectionProps, "course"> = {
  title: "Conviértete en masoterapeuta profesional",
  description: "Todo lo que necesitas en un solo lugar.",
  offer: (
    <>
      <strong>Formación</strong> y <strong>asesoría</strong> personalizada para
      crecer como profesional y hacer despegar tu negocio de masajes.
    </>
  ),
  desktopImageSrc: "/portada-plana.webp",
  mobileImageSrc: "/portada-chicas-movil.webp",
  imageAlt: "Imagen de estiramiento por Magui",
};

export const coursesSectionContent: Partial<CoursesSectionProps> = {
  title: "El único curso que necesitas",
};

/**
 * WhatsApp de Magui: código de país y número, solo cifras (ej. "34600000000").
 * PENDIENTE: vacío, WhatsApp se abre con el mensaje pero sin destinatario.
 */
const WHATSAPP_NUMBER = "";
const WHATSAPP_MESSAGE =
  "Hola Magui, quiero agendar una asesoría 1 a 1 de 45 minutos.";

export const personalizedServiceContent: PersonalizedAdviceCardProps = {
  sectionTitle: "Destaca entre los mejores",
  title: "Asesoría privada 1 a 1 con Magui",
  duration: "45 minutos",
  method: "Vía Zoom",
  description:
    "Una sesión privada para hablar de tu caso y resolver tus dudas sobre el negocio del masaje: cómo poner tus precios, conseguir más clientes, organizar tu agenda o dar el primer paso si estás empezando. Cuéntale a Magui en qué punto estás y define con ella qué hacer a continuación.",
  imageSrc: "/magui-suave.webp",
  imageAlt: "Magui sonriendo con los brazos cruzados",
  href: `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`,
};
