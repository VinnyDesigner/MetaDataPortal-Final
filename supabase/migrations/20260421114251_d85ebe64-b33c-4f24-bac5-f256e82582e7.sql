-- Themes (catalogues used on landing)
ALTER TABLE public.themes
  ADD COLUMN IF NOT EXISTS name_ar text DEFAULT '',
  ADD COLUMN IF NOT EXISTS description_ar text DEFAULT '';

-- Catalogues (alternate table)
ALTER TABLE public.catalogues
  ADD COLUMN IF NOT EXISTS name_ar text DEFAULT '',
  ADD COLUMN IF NOT EXISTS description_ar text DEFAULT '';

-- Feature classes (services)
ALTER TABLE public.feature_classes
  ADD COLUMN IF NOT EXISTS feature_class_name_ar text DEFAULT '',
  ADD COLUMN IF NOT EXISTS feature_dataset_ar text DEFAULT '',
  ADD COLUMN IF NOT EXISTS description_ar text DEFAULT '',
  ADD COLUMN IF NOT EXISTS abstract_ar text DEFAULT '',
  ADD COLUMN IF NOT EXISTS purpose_ar text DEFAULT '',
  ADD COLUMN IF NOT EXISTS tags_ar text DEFAULT '',
  ADD COLUMN IF NOT EXISTS contact_organization_ar text DEFAULT '',
  ADD COLUMN IF NOT EXISTS contact_address_ar text DEFAULT '',
  ADD COLUMN IF NOT EXISTS contact_role_ar text DEFAULT '',
  ADD COLUMN IF NOT EXISTS extent_description_ar text DEFAULT '',
  ADD COLUMN IF NOT EXISTS topic_categories_ar text DEFAULT '',
  ADD COLUMN IF NOT EXISTS lineage_statement_ar text DEFAULT '',
  ADD COLUMN IF NOT EXISTS other_constraints_ar text DEFAULT '',
  ADD COLUMN IF NOT EXISTS access_constraints_ar text DEFAULT '',
  ADD COLUMN IF NOT EXISTS use_constraints_ar text DEFAULT '',
  ADD COLUMN IF NOT EXISTS classification_ar text DEFAULT '',
  ADD COLUMN IF NOT EXISTS distributor_ar text DEFAULT '',
  ADD COLUMN IF NOT EXISTS distribution_format_ar text DEFAULT '',
  ADD COLUMN IF NOT EXISTS processing_environment_ar text DEFAULT '',
  ADD COLUMN IF NOT EXISTS crs_description_ar text DEFAULT '',
  ADD COLUMN IF NOT EXISTS resource_status_ar text DEFAULT '',
  ADD COLUMN IF NOT EXISTS maintenance_frequency_ar text DEFAULT '',
  ADD COLUMN IF NOT EXISTS update_frequency_ar text DEFAULT '',
  ADD COLUMN IF NOT EXISTS metadata_language_ar text DEFAULT '',
  ADD COLUMN IF NOT EXISTS metadata_standard_ar text DEFAULT '',
  ADD COLUMN IF NOT EXISTS hierarchy_level_ar text DEFAULT '',
  ADD COLUMN IF NOT EXISTS character_set_ar text DEFAULT '',
  ADD COLUMN IF NOT EXISTS representation_type_ar text DEFAULT '',
  ADD COLUMN IF NOT EXISTS topology_level_ar text DEFAULT '',
  ADD COLUMN IF NOT EXISTS service_type_ar text DEFAULT '',
  ADD COLUMN IF NOT EXISTS positional_accuracy_ar text DEFAULT '',
  ADD COLUMN IF NOT EXISTS completeness_ar text DEFAULT '',
  ADD COLUMN IF NOT EXISTS transfer_protocol_ar text DEFAULT '',
  ADD COLUMN IF NOT EXISTS format_version_ar text DEFAULT '',
  ADD COLUMN IF NOT EXISTS extent_description_ar2 text DEFAULT '';

-- Metadata config
ALTER TABLE public.metadata_sections
  ADD COLUMN IF NOT EXISTS title_ar text DEFAULT '';

ALTER TABLE public.metadata_fields
  ADD COLUMN IF NOT EXISTS label_ar text DEFAULT '',
  ADD COLUMN IF NOT EXISTS placeholder_ar text DEFAULT '';

ALTER TABLE public.metadata_values
  ADD COLUMN IF NOT EXISTS value_ar text DEFAULT '';