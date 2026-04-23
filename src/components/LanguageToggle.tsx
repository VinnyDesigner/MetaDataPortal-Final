import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { Languages } from "lucide-react";

interface LanguageToggleProps {
  variant?: "default" | "ghost" | "outline";
  className?: string;
}

const LanguageToggle = ({ variant = "outline", className }: LanguageToggleProps) => {
  const { language, toggleLanguage } = useLanguage();
  return (
    <Button
      type="button"
      variant={variant}
      size="sm"
      onClick={toggleLanguage}
      className={`rounded-full gap-2 px-4 ${className ?? ""}`}
      aria-label="Toggle language"
    >
      <Languages className="h-4 w-4" />
      <span className="font-semibold text-xs">
        {language === "en" ? "العربية" : "English"}
      </span>
    </Button>
  );
};

export default LanguageToggle;
