import { createContext, useContext, useState, useCallback, type ReactNode } from "react";

export interface MetadataFieldValue {
  configId: string;
  valueEn: string;
  valueAr: string;
  isActive: boolean;
}

export interface MetadataRecord {
  id: string;
  catalogueId: string;
  catalogueName: string;
  descriptionEn: string;
  descriptionAr: string;
  status: "Active" | "Inactive";
  fields: MetadataFieldValue[];
  createdAt: string;
  updatedAt: string;
}

const initialRecords: MetadataRecord[] = [
  {
    id: "meta-1",
    catalogueId: "1",
    catalogueName: "Road Network Service",
    descriptionEn: "Metadata record for Road Network WMS/WFS service covering Bahrain's transportation infrastructure.",
    descriptionAr: "سجل البيانات الوصفية لخدمة شبكة الطرق WMS/WFS التي تغطي البنية التحتية للنقل في البحرين.",
    status: "Active",
    fields: [
      { configId: "1", valueEn: "Road Network Service", valueAr: "خدمة شبكة الطرق", isActive: true },
      { configId: "2", valueEn: "WMS/WFS service for Bahrain road network with real-time traffic layers.", valueAr: "خدمة WMS/WFS لشبكة طرق البحرين.", isActive: true },
      { configId: "3", valueEn: "Completed", valueAr: "مكتمل", isActive: true },
      { configId: "4", valueEn: "Mohammed Al-Khalifa", valueAr: "محمد الخليفة", isActive: true },
      { configId: "5", valueEn: "m.alkhalifa@bsdi.bh", valueAr: "m.alkhalifa@bsdi.bh", isActive: true },
      { configId: "6", valueEn: "EPSG:4326", valueAr: "EPSG:4326", isActive: true },
      { configId: "7", valueEn: "50.3", valueAr: "50.3", isActive: true },
      { configId: "8", valueEn: "Monthly", valueAr: "شهري", isActive: true },
      { configId: "9", valueEn: "Ministry of Transportation", valueAr: "وزارة المواصلات", isActive: true },
      { configId: "11", valueEn: "Public", valueAr: "عام", isActive: true },
      { configId: "12", valueEn: "GeoJSON", valueAr: "GeoJSON", isActive: true },
    ],
    createdAt: "2025-01-15",
    updatedAt: "2026-03-20",
  },
  {
    id: "meta-2",
    catalogueId: "3",
    catalogueName: "Land Parcels Dataset",
    descriptionEn: "Metadata for cadastral land parcels with ownership and zoning classification.",
    descriptionAr: "البيانات الوصفية لقطع الأراضي المساحية مع تصنيف الملكية والتخطيط.",
    status: "Active",
    fields: [
      { configId: "1", valueEn: "Land Parcels Dataset", valueAr: "مجموعة بيانات قطع الأراضي", isActive: true },
      { configId: "2", valueEn: "Cadastral land parcels with ownership classification.", valueAr: "قطع الأراضي المساحية مع تصنيف الملكية.", isActive: true },
      { configId: "3", valueEn: "In Progress", valueAr: "قيد التنفيذ", isActive: true },
      { configId: "4", valueEn: "Fatima Al-Dosari", valueAr: "فاطمة الدوسري", isActive: true },
      { configId: "5", valueEn: "f.dosari@bsdi.bh", valueAr: "f.dosari@bsdi.bh", isActive: true },
      { configId: "6", valueEn: "EPSG:32639", valueAr: "EPSG:32639", isActive: true },
      { configId: "11", valueEn: "Restricted", valueAr: "مقيد", isActive: true },
      { configId: "12", valueEn: "Shapefile", valueAr: "Shapefile", isActive: true },
    ],
    createdAt: "2025-03-10",
    updatedAt: "2026-02-28",
  },
  {
    id: "meta-3",
    catalogueId: "6",
    catalogueName: "Building Footprints",
    descriptionEn: "3D building footprints metadata with height and usage attributes.",
    descriptionAr: "البيانات الوصفية لبصمات المباني ثلاثية الأبعاد مع سمات الارتفاع والاستخدام.",
    status: "Active",
    fields: [
      { configId: "1", valueEn: "Building Footprints", valueAr: "بصمات المباني", isActive: true },
      { configId: "2", valueEn: "3D building footprints with height attributes and usage type.", valueAr: "بصمات المباني ثلاثية الأبعاد.", isActive: true },
      { configId: "3", valueEn: "Completed", valueAr: "مكتمل", isActive: true },
      { configId: "4", valueEn: "Hassan Al-Bahrani", valueAr: "حسن البحراني", isActive: true },
      { configId: "5", valueEn: "h.bahrani@bsdi.bh", valueAr: "h.bahrani@bsdi.bh", isActive: true },
      { configId: "6", valueEn: "EPSG:4326", valueAr: "EPSG:4326", isActive: true },
      { configId: "8", valueEn: "Annually", valueAr: "سنوي", isActive: true },
      { configId: "11", valueEn: "Confidential", valueAr: "سري", isActive: true },
      { configId: "12", valueEn: "GDB", valueAr: "GDB", isActive: true },
    ],
    createdAt: "2025-06-01",
    updatedAt: "2026-03-15",
  },
];

interface MetadataRecordContextValue {
  records: MetadataRecord[];
  addRecord: (record: MetadataRecord) => void;
  updateRecord: (record: MetadataRecord) => void;
  deleteRecord: (id: string) => void;
  getRecord: (id: string) => MetadataRecord | undefined;
}

const MetadataRecordContext = createContext<MetadataRecordContextValue | null>(null);

export const MetadataRecordProvider = ({ children }: { children: ReactNode }) => {
  const [records, setRecords] = useState<MetadataRecord[]>(initialRecords);

  const addRecord = useCallback((record: MetadataRecord) => {
    setRecords((prev) => [...prev, record]);
  }, []);

  const updateRecord = useCallback((record: MetadataRecord) => {
    setRecords((prev) => prev.map((r) => (r.id === record.id ? record : r)));
  }, []);

  const deleteRecord = useCallback((id: string) => {
    setRecords((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const getRecord = useCallback(
    (id: string) => records.find((r) => r.id === id),
    [records]
  );

  return (
    <MetadataRecordContext.Provider value={{ records, addRecord, updateRecord, deleteRecord, getRecord }}>
      {children}
    </MetadataRecordContext.Provider>
  );
};

export const useMetadataRecords = () => {
  const ctx = useContext(MetadataRecordContext);
  if (!ctx) throw new Error("useMetadataRecords must be used within MetadataRecordProvider");
  return ctx;
};
