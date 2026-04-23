import { createContext, useContext, useState, useCallback, type ReactNode } from "react";

export interface MetadataFieldConfig {
  id: string;
  groupName: string;
  category: string;
  subCategory: string;
  attributeName: string;
  fieldType: "Text" | "Number" | "Date" | "Dropdown" | "Boolean";
  required: boolean;
  status: "Active" | "Inactive";
  description: string;
  remarks: string;
  defaultValue: string;
  placeholder: string;
  validationRules: string;
  displayOrder: number;
}

export const groupIconNames: Record<string, string> = {
  Resource: "Package",
  Contact: "UserCircle",
  "Spatial Reference": "MapPin",
  Maintenance: "Settings",
  Quality: "BarChart3",
  Constraints: "ShieldCheck",
  Technical: "Wrench",
};

export const getGroupIcon = (group: string) => groupIconNames[group] || "FileText";

const initialData: MetadataFieldConfig[] = [
  { id: "1", groupName: "Resource", category: "Identification", subCategory: "Title", attributeName: "Resource Title", fieldType: "Text", required: true, status: "Active", description: "The name of the dataset or resource", remarks: "", defaultValue: "", placeholder: "Enter resource title", validationRules: "min:3,max:200", displayOrder: 1 },
  { id: "2", groupName: "Resource", category: "Identification", subCategory: "Abstract", attributeName: "Abstract", fieldType: "Text", required: true, status: "Active", description: "Brief narrative summary of the resource", remarks: "", defaultValue: "", placeholder: "Enter abstract", validationRules: "min:10", displayOrder: 2 },
  { id: "3", groupName: "Resource", category: "Identification", subCategory: "Status", attributeName: "Resource Status", fieldType: "Dropdown", required: true, status: "Active", description: "Current status of the resource", remarks: "Options: Completed, In Progress, Planned", defaultValue: "Completed", placeholder: "Select status", validationRules: "", displayOrder: 3 },
  { id: "4", groupName: "Contact", category: "Responsible Party", subCategory: "Name", attributeName: "Contact Name", fieldType: "Text", required: true, status: "Active", description: "Name of the responsible contact person", remarks: "", defaultValue: "", placeholder: "Enter contact name", validationRules: "min:2", displayOrder: 1 },
  { id: "5", groupName: "Contact", category: "Responsible Party", subCategory: "Email", attributeName: "Contact Email", fieldType: "Text", required: true, status: "Active", description: "Email address of the contact", remarks: "", defaultValue: "", placeholder: "email@example.com", validationRules: "email", displayOrder: 2 },
  { id: "6", groupName: "Spatial Reference", category: "Coordinate System", subCategory: "Reference", attributeName: "Reference System", fieldType: "Text", required: true, status: "Active", description: "Coordinate reference system identifier", remarks: "E.g., EPSG:4326", defaultValue: "EPSG:4326", placeholder: "Enter EPSG code", validationRules: "", displayOrder: 1 },
  { id: "7", groupName: "Spatial Reference", category: "Extent", subCategory: "Bounding Box", attributeName: "West Longitude", fieldType: "Number", required: true, status: "Active", description: "Western boundary coordinate", remarks: "", defaultValue: "", placeholder: "-180 to 180", validationRules: "min:-180,max:180", displayOrder: 2 },
  { id: "8", groupName: "Maintenance", category: "Update", subCategory: "Frequency", attributeName: "Update Frequency", fieldType: "Dropdown", required: false, status: "Active", description: "How often the resource is updated", remarks: "Options: Daily, Weekly, Monthly, Annually", defaultValue: "Monthly", placeholder: "Select frequency", validationRules: "", displayOrder: 1 },
  { id: "9", groupName: "Quality", category: "Lineage", subCategory: "Source", attributeName: "Data Source", fieldType: "Text", required: false, status: "Active", description: "Origin or source of the data", remarks: "", defaultValue: "", placeholder: "Enter data source", validationRules: "", displayOrder: 1 },
  { id: "10", groupName: "Quality", category: "Accuracy", subCategory: "Positional", attributeName: "Positional Accuracy", fieldType: "Number", required: false, status: "Inactive", description: "Positional accuracy in meters", remarks: "", defaultValue: "", placeholder: "Enter accuracy (m)", validationRules: "min:0", displayOrder: 2 },
  { id: "11", groupName: "Constraints", category: "Access", subCategory: "Restriction", attributeName: "Access Level", fieldType: "Dropdown", required: true, status: "Active", description: "Access constraint classification", remarks: "Public, Restricted, Confidential", defaultValue: "Public", placeholder: "Select access level", validationRules: "", displayOrder: 1 },
  { id: "12", groupName: "Technical", category: "Distribution", subCategory: "Format", attributeName: "Distribution Format", fieldType: "Text", required: true, status: "Inactive", description: "Format of the distributed data", remarks: "E.g., Shapefile, GeoJSON, GDB", defaultValue: "", placeholder: "Enter format", validationRules: "", displayOrder: 1 },
];

interface MetadataConfigContextValue {
  configs: MetadataFieldConfig[];
  addConfig: (config: MetadataFieldConfig) => void;
  updateConfig: (config: MetadataFieldConfig) => void;
  deleteConfig: (id: string) => void;
  getConfig: (id: string) => MetadataFieldConfig | undefined;
}

const MetadataConfigContext = createContext<MetadataConfigContextValue | null>(null);

export const MetadataConfigProvider = ({ children }: { children: ReactNode }) => {
  const [configs, setConfigs] = useState<MetadataFieldConfig[]>(initialData);

  const addConfig = useCallback((config: MetadataFieldConfig) => {
    setConfigs((prev) => [...prev, config]);
  }, []);

  const updateConfig = useCallback((config: MetadataFieldConfig) => {
    setConfigs((prev) => prev.map((c) => (c.id === config.id ? config : c)));
  }, []);

  const deleteConfig = useCallback((id: string) => {
    setConfigs((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const getConfig = useCallback(
    (id: string) => configs.find((c) => c.id === id),
    [configs]
  );

  return (
    <MetadataConfigContext.Provider value={{ configs, addConfig, updateConfig, deleteConfig, getConfig }}>
      {children}
    </MetadataConfigContext.Provider>
  );
};

export const useMetadataConfig = () => {
  const ctx = useContext(MetadataConfigContext);
  if (!ctx) throw new Error("useMetadataConfig must be used within MetadataConfigProvider");
  return ctx;
};
