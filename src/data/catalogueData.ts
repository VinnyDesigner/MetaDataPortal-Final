import type { DataCardItem } from "@/components/DataCard";

import relSatellite from "@/assets/rel-satellite.jpg";
import relFlood from "@/assets/rel-flood.jpg";
import relTransport from "@/assets/rel-transport.jpg";
import relSoil from "@/assets/rel-soil.jpg";

export const catalogueData: DataCardItem[] = [
  { id: "1", title: "Road Network Service", type: "Service", description: "WMS/WFS service for Bahrain road network with real-time traffic layers.", tags: ["Transportation", "Infrastructure"], updatedDate: "2026-03-28", access: "Public" },
  { id: "2", title: "Electrical Grid Features", type: "Feature Class", description: "High and low voltage transmission lines and substations.", tags: ["Utilities", "Infrastructure"], updatedDate: "2026-03-25", access: "Restricted" },
  { id: "3", title: "Land Parcels Dataset", type: "Feature Dataset", description: "Cadastral land parcels with ownership classification and zoning.", tags: ["Environment", "Infrastructure"], updatedDate: "2026-03-20", access: "Public" },
  { id: "4", title: "Census Statistics", type: "Table", description: "Population statistics by governorate with demographic breakdowns.", tags: ["Infrastructure"], updatedDate: "2026-02-15", access: "Public" },
  { id: "5", title: "Marine Boundary Service", type: "Service", description: "Maritime boundaries, exclusive economic zones, and port areas.", tags: ["Environment"], updatedDate: "2026-03-18", access: "Public" },
  { id: "6", title: "Building Footprints", type: "Feature Class", description: "3D building footprints with height attributes and usage type.", tags: ["Infrastructure"], updatedDate: "2026-03-27", access: "Restricted" },
  { id: "7", title: "Environmental Zones Dataset", type: "Feature Dataset", description: "Protected natural areas, wildlife reserves, and green corridors.", tags: ["Environment"], updatedDate: "2026-01-10", access: "Private" },
  { id: "8", title: "Water Supply Network", type: "Feature Class", description: "Water distribution pipes, pumping stations, and reservoirs.", tags: ["Utilities", "Infrastructure"], updatedDate: "2026-03-22", access: "Restricted" },
  { id: "9", title: "Address Lookup Service", type: "Service", description: "Geocoding and reverse geocoding for Bahrain addresses.", tags: ["Transportation", "Infrastructure"], updatedDate: "2026-03-29", access: "Public" },
  { id: "10", title: "Contour Lines Dataset", type: "Feature Dataset", description: "Elevation contour lines at 1m intervals across Bahrain.", tags: ["Environment"], updatedDate: "2026-02-28", access: "Public" },
  { id: "11", title: "Telecommunications Table", type: "Table", description: "Telecom tower locations, coverage zones, and capacity data.", tags: ["Utilities"], updatedDate: "2026-03-15", access: "Private" },
  { id: "12", title: "Highway Interchange Features", type: "Feature Class", description: "Detailed interchange geometry with ramp connections.", tags: ["Transportation"], updatedDate: "2026-03-10", access: "Public" },
];

export const relatedCatalogues: DataCardItem[] = [
  { id: "r1", title: "Satellite Imagery Archive", type: "Service", description: "Historical and current satellite imagery for Bahrain.", tags: ["Environment"], updatedDate: "2026-03-26", access: "Restricted", image: relSatellite },
  { id: "r2", title: "Flood Risk Zones", type: "Feature Dataset", description: "Flood probability maps and risk assessment layers.", tags: ["Environment"], updatedDate: "2026-03-01", access: "Public", image: relFlood },
  { id: "r3", title: "Public Transport Routes", type: "Feature Class", description: "Bus routes, metro lines, and transit stop locations.", tags: ["Transportation"], updatedDate: "2026-03-24", access: "Public", image: relTransport },
  { id: "r4", title: "Soil Classification", type: "Feature Dataset", description: "Soil types, permeability, and agricultural suitability.", tags: ["Environment"], updatedDate: "2026-02-20", access: "Public", image: relSoil },
];
