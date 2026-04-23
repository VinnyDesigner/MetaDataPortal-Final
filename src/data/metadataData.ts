export interface MetadataRecord {
  id: string;
  title: string;
  abstract: string;
  format: string;
  coordinateSystem: string;
  location: string;
  tags: string[];
  thumbnailUrl?: string;

  metadata: {
    language: string;
    characterSet: string;
    lastUpdate: string;
    standard: string;
    version: string;
    scope: string;
    hierarchyLevel: string;
    fileIdentifier: string;
    dateStamp: string;
  };

  contact: {
    name: string;
    organization: string;
    role: string;
    email: string;
    phone: string;
    fax?: string;
    address: {
      deliveryPoint: string;
      city: string;
      administrativeArea: string;
      postalCode: string;
      country: string;
    };
    onlineResource?: string;
  };

  resource: {
    title: string;
    creationDate: string;
    publicationDate: string;
    revisionDate?: string;
    responsibleParty: string;
    responsibleOrg: string;
    responsibleRole: string;
    purpose: string;
    status: string;
    maintenanceFrequency: string;
    spatialResolution?: string;
    topicCategory: string[];
    extent: {
      description: string;
      westLon: number;
      eastLon: number;
      southLat: number;
      northLat: number;
      temporalStart?: string;
      temporalEnd?: string;
    };
    keywords: string[];
  };

  constraints: {
    accessConstraints: string;
    useConstraints: string;
    classification: string;
    otherConstraints?: string;
    useLimitation?: string;
  };

  technical: {
    spatialRepresentationType: string;
    processingEnvironment: string;
    distributionFormat: string;
    distributionFormatVersion: string;
    transferOptions?: string;
    referenceSystem: string;
    referenceSystemAuthority: string;
  };
}

export const sampleMetadata: MetadataRecord[] = [
  {
    id: "basemap-001",
    title: "Bahrain Basemap",
    abstract: "Comprehensive basemap dataset for the Kingdom of Bahrain, including administrative boundaries, road networks, water features, and points of interest. This dataset serves as the foundational layer for all GIS applications within the national spatial data infrastructure.",
    format: "ESRI Geodatabase",
    coordinateSystem: "WGS 84 / UTM Zone 39N",
    location: "Kingdom of Bahrain",
    tags: ["Basemap", "Infrastructure", "Administrative", "Foundation"],
    metadata: {
      language: "English",
      characterSet: "UTF-8",
      lastUpdate: "2026-03-15",
      standard: "ISO 19115:2003/19139",
      version: "1.0",
      scope: "Dataset",
      hierarchyLevel: "dataset",
      fileIdentifier: "BH-BSDI-BASEMAP-001",
      dateStamp: "2026-03-15T08:30:00Z",
    },
    contact: {
      name: "Ahmed Al-Khalifa",
      organization: "Survey & Land Registration Bureau (SLRB)",
      role: "Point of Contact",
      email: "ahmed.alkhalifa@slrb.gov.bh",
      phone: "+973 1753 0000",
      fax: "+973 1753 0001",
      address: {
        deliveryPoint: "Building 1234, Road 4567",
        city: "Manama",
        administrativeArea: "Capital Governorate",
        postalCode: "316",
        country: "Bahrain",
      },
      onlineResource: "https://www.slrb.gov.bh",
    },
    resource: {
      title: "Bahrain Basemap",
      creationDate: "2024-01-15",
      publicationDate: "2024-06-01",
      revisionDate: "2026-03-15",
      responsibleParty: "Ahmed Al-Khalifa",
      responsibleOrg: "Survey & Land Registration Bureau (SLRB)",
      responsibleRole: "Custodian",
      purpose: "To provide a unified, authoritative basemap layer for all government agencies and approved stakeholders within the Kingdom of Bahrain.",
      status: "Completed",
      maintenanceFrequency: "As Needed",
      spatialResolution: "1:5000",
      topicCategory: ["planningCadastre", "transportation", "structure"],
      extent: {
        description: "Kingdom of Bahrain – all four governorates",
        westLon: 50.3,
        eastLon: 50.8,
        southLat: 25.8,
        northLat: 26.3,
        temporalStart: "2024-01-01",
        temporalEnd: "2026-12-31",
      },
      keywords: ["Basemap", "Bahrain", "GIS", "SLRB", "Administrative Boundaries", "Road Network", "Infrastructure"],
    },
    constraints: {
      accessConstraints: "Restricted",
      useConstraints: "License",
      classification: "Unclassified",
      otherConstraints: "Data usage is restricted to authorized government agencies and approved third-party contractors under NDA.",
      useLimitation: "Not for commercial redistribution without prior written consent from SLRB.",
    },
    technical: {
      spatialRepresentationType: "Vector",
      processingEnvironment: "ArcGIS Pro 3.2, ESRI Geodatabase 10.x",
      distributionFormat: "ESRI File Geodatabase",
      distributionFormatVersion: "10.0",
      transferOptions: "Online download via BSDI Portal, DVD upon request",
      referenceSystem: "EPSG:32639",
      referenceSystemAuthority: "European Petroleum Survey Group (EPSG)",
    },
  },
  {
    id: "roads-network-002",
    title: "National Road Network",
    abstract: "Detailed road network dataset covering all classified roads in Bahrain including highways, primary, secondary, and local roads with attributes for road class, surface type, number of lanes, and speed limits.",
    format: "ESRI Feature Class",
    coordinateSystem: "WGS 84 / UTM Zone 39N",
    location: "Kingdom of Bahrain",
    tags: ["Transportation", "Roads", "Infrastructure", "Network"],
    metadata: {
      language: "English",
      characterSet: "UTF-8",
      lastUpdate: "2026-03-28",
      standard: "ISO 19115:2003/19139",
      version: "2.1",
      scope: "Dataset",
      hierarchyLevel: "dataset",
      fileIdentifier: "BH-BSDI-ROADS-002",
      dateStamp: "2026-03-28T10:15:00Z",
    },
    contact: {
      name: "Fatima Al-Doseri",
      organization: "Ministry of Transportation and Telecommunications",
      role: "Point of Contact",
      email: "fatima.aldoseri@mtt.gov.bh",
      phone: "+973 1753 4000",
      address: {
        deliveryPoint: "Ministry Complex, Building 15",
        city: "Manama",
        administrativeArea: "Capital Governorate",
        postalCode: "317",
        country: "Bahrain",
      },
    },
    resource: {
      title: "National Road Network",
      creationDate: "2023-06-01",
      publicationDate: "2024-01-15",
      revisionDate: "2026-03-28",
      responsibleParty: "Fatima Al-Doseri",
      responsibleOrg: "Ministry of Transportation and Telecommunications",
      responsibleRole: "Custodian",
      purpose: "To maintain an authoritative and up-to-date road network dataset for transportation planning, navigation, and emergency routing.",
      status: "On Going",
      maintenanceFrequency: "Monthly",
      spatialResolution: "1:2500",
      topicCategory: ["transportation"],
      extent: {
        description: "Kingdom of Bahrain – complete road network",
        westLon: 50.3,
        eastLon: 50.8,
        southLat: 25.8,
        northLat: 26.3,
      },
      keywords: ["Roads", "Highway", "Transportation", "Bahrain", "Traffic", "Lanes", "Speed Limit"],
    },
    constraints: {
      accessConstraints: "Public",
      useConstraints: "Copyright",
      classification: "Unclassified",
      otherConstraints: "Attribution to Ministry of Transportation required for any published use.",
      useLimitation: "Free for government use. Third-party commercial use requires licensing agreement.",
    },
    technical: {
      spatialRepresentationType: "Vector",
      processingEnvironment: "ArcGIS Pro 3.2, FME 2024",
      distributionFormat: "ESRI Shapefile / GeoJSON",
      distributionFormatVersion: "1.0",
      transferOptions: "BSDI Portal API, WFS Service",
      referenceSystem: "EPSG:32639",
      referenceSystemAuthority: "European Petroleum Survey Group (EPSG)",
    },
  },
];
