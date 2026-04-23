export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      catalogues: {
        Row: {
          catalogue_url: string | null
          created_at: string
          description_ar: string | null
          description_en: string | null
          id: string
          image_url: string | null
          name_ar: string | null
          name_en: string
          status: Database["public"]["Enums"]["catalogue_status"]
          type: Database["public"]["Enums"]["catalogue_type"]
          updated_at: string
        }
        Insert: {
          catalogue_url?: string | null
          created_at?: string
          description_ar?: string | null
          description_en?: string | null
          id?: string
          image_url?: string | null
          name_ar?: string | null
          name_en: string
          status?: Database["public"]["Enums"]["catalogue_status"]
          type?: Database["public"]["Enums"]["catalogue_type"]
          updated_at?: string
        }
        Update: {
          catalogue_url?: string | null
          created_at?: string
          description_ar?: string | null
          description_en?: string | null
          id?: string
          image_url?: string | null
          name_ar?: string | null
          name_en?: string
          status?: Database["public"]["Enums"]["catalogue_status"]
          type?: Database["public"]["Enums"]["catalogue_type"]
          updated_at?: string
        }
        Relationships: []
      }
      feature_classes: {
        Row: {
          abstract: string | null
          abstract_ar: string | null
          access_constraints: string | null
          access_constraints_ar: string | null
          character_set: string | null
          character_set_ar: string | null
          classification: string | null
          classification_ar: string | null
          completeness: string | null
          completeness_ar: string | null
          contact_address: string | null
          contact_address_ar: string | null
          contact_email: string | null
          contact_organization: string | null
          contact_organization_ar: string | null
          contact_phone: string | null
          contact_role: string | null
          contact_role_ar: string | null
          created_at: string
          creation_date: string | null
          crs_authority: string | null
          crs_code: string | null
          crs_description: string | null
          crs_description_ar: string | null
          description: string | null
          description_ar: string | null
          distribution_format: string | null
          distribution_format_ar: string | null
          distributor: string | null
          distributor_ar: string | null
          east_bound: string | null
          extent_description: string | null
          extent_description_ar: string | null
          extent_description_ar2: string | null
          feature_class_name: string
          feature_class_name_ar: string | null
          feature_dataset: string
          feature_dataset_ar: string | null
          format_version: string | null
          format_version_ar: string | null
          geometry_type: string | null
          hierarchy_level: string | null
          hierarchy_level_ar: string | null
          id: string
          lineage_statement: string | null
          lineage_statement_ar: string | null
          maintenance_frequency: string | null
          maintenance_frequency_ar: string | null
          metadata_language: string | null
          metadata_language_ar: string | null
          metadata_standard: string | null
          metadata_standard_ar: string | null
          metadata_standard_version: string | null
          north_bound: string | null
          other_constraints: string | null
          other_constraints_ar: string | null
          positional_accuracy: string | null
          positional_accuracy_ar: string | null
          processing_environment: string | null
          processing_environment_ar: string | null
          publication_date: string | null
          purpose: string | null
          purpose_ar: string | null
          representation_type: string | null
          representation_type_ar: string | null
          resource_status: string | null
          resource_status_ar: string | null
          service_type: string | null
          service_type_ar: string | null
          south_bound: string | null
          tags: string | null
          tags_ar: string | null
          temporal_start: string | null
          theme_id: string
          topic_categories: string | null
          topic_categories_ar: string | null
          topology_level: string | null
          topology_level_ar: string | null
          transfer_protocol: string | null
          transfer_protocol_ar: string | null
          update_frequency: string | null
          update_frequency_ar: string | null
          updated_at: string
          use_constraints: string | null
          use_constraints_ar: string | null
          west_bound: string | null
        }
        Insert: {
          abstract?: string | null
          abstract_ar?: string | null
          access_constraints?: string | null
          access_constraints_ar?: string | null
          character_set?: string | null
          character_set_ar?: string | null
          classification?: string | null
          classification_ar?: string | null
          completeness?: string | null
          completeness_ar?: string | null
          contact_address?: string | null
          contact_address_ar?: string | null
          contact_email?: string | null
          contact_organization?: string | null
          contact_organization_ar?: string | null
          contact_phone?: string | null
          contact_role?: string | null
          contact_role_ar?: string | null
          created_at?: string
          creation_date?: string | null
          crs_authority?: string | null
          crs_code?: string | null
          crs_description?: string | null
          crs_description_ar?: string | null
          description?: string | null
          description_ar?: string | null
          distribution_format?: string | null
          distribution_format_ar?: string | null
          distributor?: string | null
          distributor_ar?: string | null
          east_bound?: string | null
          extent_description?: string | null
          extent_description_ar?: string | null
          extent_description_ar2?: string | null
          feature_class_name: string
          feature_class_name_ar?: string | null
          feature_dataset: string
          feature_dataset_ar?: string | null
          format_version?: string | null
          format_version_ar?: string | null
          geometry_type?: string | null
          hierarchy_level?: string | null
          hierarchy_level_ar?: string | null
          id?: string
          lineage_statement?: string | null
          lineage_statement_ar?: string | null
          maintenance_frequency?: string | null
          maintenance_frequency_ar?: string | null
          metadata_language?: string | null
          metadata_language_ar?: string | null
          metadata_standard?: string | null
          metadata_standard_ar?: string | null
          metadata_standard_version?: string | null
          north_bound?: string | null
          other_constraints?: string | null
          other_constraints_ar?: string | null
          positional_accuracy?: string | null
          positional_accuracy_ar?: string | null
          processing_environment?: string | null
          processing_environment_ar?: string | null
          publication_date?: string | null
          purpose?: string | null
          purpose_ar?: string | null
          representation_type?: string | null
          representation_type_ar?: string | null
          resource_status?: string | null
          resource_status_ar?: string | null
          service_type?: string | null
          service_type_ar?: string | null
          south_bound?: string | null
          tags?: string | null
          tags_ar?: string | null
          temporal_start?: string | null
          theme_id: string
          topic_categories?: string | null
          topic_categories_ar?: string | null
          topology_level?: string | null
          topology_level_ar?: string | null
          transfer_protocol?: string | null
          transfer_protocol_ar?: string | null
          update_frequency?: string | null
          update_frequency_ar?: string | null
          updated_at?: string
          use_constraints?: string | null
          use_constraints_ar?: string | null
          west_bound?: string | null
        }
        Update: {
          abstract?: string | null
          abstract_ar?: string | null
          access_constraints?: string | null
          access_constraints_ar?: string | null
          character_set?: string | null
          character_set_ar?: string | null
          classification?: string | null
          classification_ar?: string | null
          completeness?: string | null
          completeness_ar?: string | null
          contact_address?: string | null
          contact_address_ar?: string | null
          contact_email?: string | null
          contact_organization?: string | null
          contact_organization_ar?: string | null
          contact_phone?: string | null
          contact_role?: string | null
          contact_role_ar?: string | null
          created_at?: string
          creation_date?: string | null
          crs_authority?: string | null
          crs_code?: string | null
          crs_description?: string | null
          crs_description_ar?: string | null
          description?: string | null
          description_ar?: string | null
          distribution_format?: string | null
          distribution_format_ar?: string | null
          distributor?: string | null
          distributor_ar?: string | null
          east_bound?: string | null
          extent_description?: string | null
          extent_description_ar?: string | null
          extent_description_ar2?: string | null
          feature_class_name?: string
          feature_class_name_ar?: string | null
          feature_dataset?: string
          feature_dataset_ar?: string | null
          format_version?: string | null
          format_version_ar?: string | null
          geometry_type?: string | null
          hierarchy_level?: string | null
          hierarchy_level_ar?: string | null
          id?: string
          lineage_statement?: string | null
          lineage_statement_ar?: string | null
          maintenance_frequency?: string | null
          maintenance_frequency_ar?: string | null
          metadata_language?: string | null
          metadata_language_ar?: string | null
          metadata_standard?: string | null
          metadata_standard_ar?: string | null
          metadata_standard_version?: string | null
          north_bound?: string | null
          other_constraints?: string | null
          other_constraints_ar?: string | null
          positional_accuracy?: string | null
          positional_accuracy_ar?: string | null
          processing_environment?: string | null
          processing_environment_ar?: string | null
          publication_date?: string | null
          purpose?: string | null
          purpose_ar?: string | null
          representation_type?: string | null
          representation_type_ar?: string | null
          resource_status?: string | null
          resource_status_ar?: string | null
          service_type?: string | null
          service_type_ar?: string | null
          south_bound?: string | null
          tags?: string | null
          tags_ar?: string | null
          temporal_start?: string | null
          theme_id?: string
          topic_categories?: string | null
          topic_categories_ar?: string | null
          topology_level?: string | null
          topology_level_ar?: string | null
          transfer_protocol?: string | null
          transfer_protocol_ar?: string | null
          update_frequency?: string | null
          update_frequency_ar?: string | null
          updated_at?: string
          use_constraints?: string | null
          use_constraints_ar?: string | null
          west_bound?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "feature_classes_theme_id_fkey"
            columns: ["theme_id"]
            isOneToOne: false
            referencedRelation: "themes"
            referencedColumns: ["id"]
          },
        ]
      }
      hero_settings: {
        Row: {
          background_image_url: string | null
          created_at: string
          description: string
          description_ar: string | null
          id: string
          main_title: string
          main_title_ar: string | null
          overlay_opacity: number
          subtitle_line1: string
          subtitle_line1_ar: string | null
          subtitle_line2: string
          subtitle_line2_ar: string | null
          updated_at: string
        }
        Insert: {
          background_image_url?: string | null
          created_at?: string
          description?: string
          description_ar?: string | null
          id?: string
          main_title?: string
          main_title_ar?: string | null
          overlay_opacity?: number
          subtitle_line1?: string
          subtitle_line1_ar?: string | null
          subtitle_line2?: string
          subtitle_line2_ar?: string | null
          updated_at?: string
        }
        Update: {
          background_image_url?: string | null
          created_at?: string
          description?: string
          description_ar?: string | null
          id?: string
          main_title?: string
          main_title_ar?: string | null
          overlay_opacity?: number
          subtitle_line1?: string
          subtitle_line1_ar?: string | null
          subtitle_line2?: string
          subtitle_line2_ar?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      metadata_fields: {
        Row: {
          copyable: boolean
          created_at: string
          default_value: string | null
          display_order: number
          field_key: string
          field_type: string
          id: string
          label: string
          label_ar: string | null
          placeholder: string | null
          placeholder_ar: string | null
          required: boolean
          section_id: string
          updated_at: string
        }
        Insert: {
          copyable?: boolean
          created_at?: string
          default_value?: string | null
          display_order?: number
          field_key: string
          field_type?: string
          id?: string
          label: string
          label_ar?: string | null
          placeholder?: string | null
          placeholder_ar?: string | null
          required?: boolean
          section_id: string
          updated_at?: string
        }
        Update: {
          copyable?: boolean
          created_at?: string
          default_value?: string | null
          display_order?: number
          field_key?: string
          field_type?: string
          id?: string
          label?: string
          label_ar?: string | null
          placeholder?: string | null
          placeholder_ar?: string | null
          required?: boolean
          section_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "metadata_fields_section_id_fkey"
            columns: ["section_id"]
            isOneToOne: false
            referencedRelation: "metadata_sections"
            referencedColumns: ["id"]
          },
        ]
      }
      metadata_sections: {
        Row: {
          created_at: string
          display_order: number
          icon: string | null
          id: string
          title: string
          title_ar: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          display_order?: number
          icon?: string | null
          id?: string
          title: string
          title_ar?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          display_order?: number
          icon?: string | null
          id?: string
          title?: string
          title_ar?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      metadata_values: {
        Row: {
          created_at: string
          feature_class_id: string
          field_id: string
          id: string
          updated_at: string
          value: string | null
          value_ar: string | null
        }
        Insert: {
          created_at?: string
          feature_class_id: string
          field_id: string
          id?: string
          updated_at?: string
          value?: string | null
          value_ar?: string | null
        }
        Update: {
          created_at?: string
          feature_class_id?: string
          field_id?: string
          id?: string
          updated_at?: string
          value?: string | null
          value_ar?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "metadata_values_feature_class_id_fkey"
            columns: ["feature_class_id"]
            isOneToOne: false
            referencedRelation: "feature_classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "metadata_values_field_id_fkey"
            columns: ["field_id"]
            isOneToOne: false
            referencedRelation: "metadata_fields"
            referencedColumns: ["id"]
          },
        ]
      }
      themes: {
        Row: {
          created_at: string
          description: string | null
          description_ar: string | null
          feature_class_count: number | null
          feature_dataset_count: number | null
          id: string
          image_url: string | null
          name: string
          name_ar: string | null
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          description_ar?: string | null
          feature_class_count?: number | null
          feature_dataset_count?: number | null
          id?: string
          image_url?: string | null
          name: string
          name_ar?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          description_ar?: string | null
          feature_class_count?: number | null
          feature_dataset_count?: number | null
          id?: string
          image_url?: string | null
          name?: string
          name_ar?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      catalogue_status: "Active" | "Inactive"
      catalogue_type: "Service" | "Feature Class" | "Feature Dataset" | "Table"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      catalogue_status: ["Active", "Inactive"],
      catalogue_type: ["Service", "Feature Class", "Feature Dataset", "Table"],
    },
  },
} as const
