

# Plan: Make All Feature Class Metadata Editable via Admin

## Overview
Currently, the feature class detail page displays ~40 metadata fields (ISO 19115), but most are hardcoded. The admin edit page only allows editing 4 fields. This plan adds all metadata fields to the database and makes them editable through the admin "Update Metadata" page.

## Step 1: Add metadata columns to `feature_classes` table

Run a migration to add new columns for all editable metadata fields:

| Column | Type | Default |
|--------|------|---------|
| metadata_language | text | 'English' |
| character_set | text | 'UTF-8' |
| hierarchy_level | text | 'dataset' |
| metadata_standard | text | 'ISO 19115:2003 / ISO 19139' |
| metadata_standard_version | text | '1.0' |
| resource_status | text | 'Completed' |
| creation_date | text | null |
| publication_date | text | null |
| maintenance_frequency | text | 'As Needed' |
| abstract | text | null |
| purpose | text | null |
| topic_categories | text | null |
| contact_organization | text | 'Survey & Land Registration Bureau (SLRB)' |
| contact_role | text | 'Point of Contact' |
| contact_email | text | 'info@slrb.gov.bh' |
| contact_phone | text | '+973 1753 0000' |
| contact_address | text | null |
| extent_description | text | 'Kingdom of Bahrain' |
| west_bound | text | '50.3000' |
| east_bound | text | '50.8000' |
| south_bound | text | '25.8000' |
| north_bound | text | '26.3000' |
| temporal_start | text | null |
| crs_authority | text | 'EPSG' |
| crs_code | text | '32639' |
| crs_description | text | 'WGS 84 / UTM zone 39N' |
| representation_type | text | 'Vector' |
| topology_level | text | 'geometry only' |
| distribution_format | text | 'ESRI File Geodatabase' |
| format_version | text | '10.0' |
| transfer_protocol | text | 'OGC:WFS, HTTPS' |
| distributor | text | null |
| access_constraints | text | 'Public' |
| use_constraints | text | 'Copyright' |
| classification | text | 'Unclassified' |
| other_constraints | text | null |
| completeness | text | '95%' |
| positional_accuracy | text | '±0.5 metres' |
| lineage_statement | text | null |
| update_frequency | text | 'As Needed' |
| processing_environment | text | null |

## Step 2: Expand the Admin Edit Page (`AdminDataStoreEditPage.tsx`)

Reorganize the edit form into collapsible sections matching the 10 ISO 19115 groups shown on the detail page:

1. **Basic Info** — feature_dataset, feature_class_name, geometry_type, description
2. **Metadata Information** — metadata_language, character_set, hierarchy_level, metadata_standard, metadata_standard_version
3. **Resource Identification** — resource_status, creation_date, publication_date, maintenance_frequency, abstract, purpose, topic_categories
4. **Contact Information** — contact_organization, contact_role, contact_email, contact_phone, contact_address
5. **Geographic Extent** — extent_description, west/east/south/north bounds, temporal_start
6. **Reference System** — crs_authority, crs_code, crs_description
7. **Spatial Representation** — representation_type, topology_level
8. **Distribution** — distribution_format, format_version, transfer_protocol, distributor
9. **Constraints & Security** — access_constraints, use_constraints, classification, other_constraints
10. **Data Quality & Maintenance** — completeness, positional_accuracy, lineage_statement, update_frequency, processing_environment

Each section uses a collapsible card with clean form layout. The save mutation sends all fields to the database.

## Step 3: Update the Detail Page (`FeatureClassDetailPage.tsx`)

Replace all hardcoded values with data from the `fc` object (database columns). Fall back to sensible defaults when a field is null.

## Step 4: Update TypeScript types

The `types.ts` is auto-generated, so after the migration the new columns will appear automatically. The hooks (`useFeatureClassById`, etc.) already use `select("*")` so they'll pick up new columns.

## Files Changed
- **Migration**: New SQL migration adding ~35 columns to `feature_classes`
- **`src/pages/AdminDataStoreEditPage.tsx`**: Expanded form with 10 collapsible sections
- **`src/pages/FeatureClassDetailPage.tsx`**: Read from DB fields instead of hardcoded values
- **`src/hooks/useThemes.ts`**: Update `FeatureClassRow` type if needed for the expanded fields

