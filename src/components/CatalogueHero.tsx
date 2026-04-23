import { useMemo } from "react";

import heroRoads from "@/assets/hero-roads.jpg";
import heroUtilities from "@/assets/hero-utilities.jpg";
import heroLanduse from "@/assets/hero-landuse.jpg";
import heroEnvironment from "@/assets/hero-environment.jpg";
import heroBuildings from "@/assets/hero-buildings.jpg";
import heroMarine from "@/assets/hero-marine.jpg";
import heroTopography from "@/assets/hero-topography.jpg";
import heroDemographics from "@/assets/hero-demographics.jpg";
import heroDefault from "@/assets/hero-catalogue-default.jpg";

interface CategoryMeta {
  image: string;
  title: string;
  subtitle: string;
}

const categoryMap: Record<string, CategoryMeta> = {
  roads: {
    image: heroRoads,
    title: "Transportation Data Catalogue",
    subtitle: "Explore geospatial datasets for roads, traffic, and infrastructure",
  },
  transportation: {
    image: heroRoads,
    title: "Transportation Data Catalogue",
    subtitle: "Explore geospatial datasets for roads, traffic, and infrastructure",
  },
  utilities: {
    image: heroUtilities,
    title: "Utilities Data Catalogue",
    subtitle: "Power grids, water networks, and telecom infrastructure datasets",
  },
  landuse: {
    image: heroLanduse,
    title: "Land Use & Planning Catalogue",
    subtitle: "Zoning, cadastral parcels, and urban planning datasets",
  },
  planning: {
    image: heroLanduse,
    title: "Land Use & Planning Catalogue",
    subtitle: "Zoning, cadastral parcels, and urban planning datasets",
  },
  environment: {
    image: heroEnvironment,
    title: "Environment Data Catalogue",
    subtitle: "Protected areas, green zones, and environmental monitoring data",
  },
  buildings: {
    image: heroBuildings,
    title: "Buildings Data Catalogue",
    subtitle: "Building footprints, heights, and urban density datasets",
  },
  infrastructure: {
    image: heroBuildings,
    title: "Infrastructure Data Catalogue",
    subtitle: "Core infrastructure datasets for urban development",
  },
  marine: {
    image: heroMarine,
    title: "Marine & Coastal Catalogue",
    subtitle: "Maritime boundaries, coastal zones, and ocean data",
  },
  topography: {
    image: heroTopography,
    title: "Topography Data Catalogue",
    subtitle: "Elevation models, contour lines, and terrain analysis",
  },
  demographics: {
    image: heroDemographics,
    title: "Demographics Data Catalogue",
    subtitle: "Population statistics, density heatmaps, and census data",
  },
};

const defaultMeta: CategoryMeta = {
  image: heroDefault,
  title: "Data Catalogue",
  subtitle: "Browse and filter geospatial datasets across all domains",
};

interface Props {
  category?: string | null;
}

const CatalogueHero = ({ category }: Props) => {
  const meta = useMemo(() => {
    if (!category) return defaultMeta;
    return categoryMap[category.toLowerCase()] ?? defaultMeta;
  }, [category]);

  return (
    <section className="relative h-[280px] w-full overflow-hidden">
      <img
        src={meta.image}
        alt={meta.title}
        className="absolute inset-0 h-full w-full object-cover animate-fade-in"
        width={1920}
        height={640}
      />
      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-secondary/80 via-primary/70 to-primary/80" />

      {/* Content */}
      <div className="relative z-10 container flex h-full flex-col justify-center">
        <p className="text-sm font-medium text-white/70 mb-2">Home / Catalogue</p>
        <h1 className="text-3xl md:text-4xl font-bold text-white animate-fade-in">
          {meta.title}
        </h1>
        <p className="mt-2 max-w-xl text-base text-white/85 animate-fade-in">
          {meta.subtitle}
        </p>
      </div>
    </section>
  );
};

export default CatalogueHero;
