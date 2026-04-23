import heroBg from "@/assets/hero-bahrain.jpg";
import { useHeroSettings } from "@/hooks/useHeroSettings";
import { useLanguage } from "@/contexts/LanguageContext";

const HeroSection = () => {
  const { data } = useHeroSettings();
  const { tr, isRTL, language } = useLanguage();

  const bgImage = data?.background_image_url || heroBg;
  const overlay = data?.overlay_opacity ?? 0;

  const mainTitle = tr(data?.main_title ?? "BSDI", data?.main_title_ar);
  const sub1 = tr(data?.subtitle_line1 ?? "Geospatial", data?.subtitle_line1_ar);
  const sub2 = tr(data?.subtitle_line2 ?? "Metadata Platform", data?.subtitle_line2_ar);
  const desc = tr(
    data?.description ?? "Centralized access to standardized geospatial data and metadata",
    data?.description_ar
  );

  const arClass = language === "ar" ? "font-arabic" : "";

  return (
    <section className="relative flex min-h-[520px] items-center justify-center overflow-hidden md:min-h-[600px]">
      <img
        src={bgImage}
        alt="Bahrain GIS satellite visualization"
        width={1920}
        height={1080}
        className="absolute inset-0 h-full w-full object-cover animate-hero-zoom"
      />
      {overlay > 0 && (
        <div className="absolute inset-0" style={{ background: `rgba(0,0,0,${overlay})` }} />
      )}

      <div
        dir={isRTL ? "rtl" : "ltr"}
        lang={language}
        className={`relative z-10 mx-auto w-full max-w-7xl px-6 md:px-0 my-0 py-0 ${isRTL ? "text-right" : "text-left"} ${arClass}`}
      >
        <h1
          className="animate-fade-up text-7xl md:text-8xl lg:text-9xl font-extrabold leading-none tracking-tight"
          style={{
            background: "linear-gradient(180deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.15) 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
          }}
        >
          {mainTitle}
        </h1>

        <p className="animate-fade-up mt-1 text-4xl md:text-5xl lg:text-6xl font-extrabold text-white leading-tight tracking-tight">
          {sub1}
        </p>

        <p className="animate-fade-up mt-1 md:text-5xl lg:text-6xl font-extrabold text-white leading-tight tracking-tight text-5xl py-[12px]">
          {sub2}
        </p>

        <p className="animate-fade-up mt-4 text-base md:text-lg text-white/70 font-light tracking-wide max-w-xl py-0">
          {desc}
        </p>
      </div>
    </section>
  );
};

export default HeroSection;
