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
    PostgrestVersion: '17.1'
  }
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      catalog_submissions: {
        Row: {
          created_at: string
          id: string
          product_id: string | null
          review_notes: string | null
          reviewed_at: string | null
          status: string
          submitted_data: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          product_id?: string | null
          review_notes?: string | null
          reviewed_at?: string | null
          status?: string
          submitted_data: NonNullable<Json>
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          product_id?: string | null
          review_notes?: string | null
          reviewed_at?: string | null
          status?: string
          submitted_data?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'catalog_submissions_product_id_fkey'
            columns: ['product_id']
            isOneToOne: false
            referencedRelation: 'products'
            referencedColumns: ['id']
          },
        ]
      }
      product_fibers: {
        Row: {
          fiber_name: string
          id: string
          percentage: number | null
          product_id: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          fiber_name: string
          id?: string
          percentage?: number | null
          product_id: string
          sort_order?: number
        }
        Update: {
          fiber_name?: string
          id?: string
          percentage?: number | null
          product_id?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: 'product_fibers_product_id_fkey'
            columns: ['product_id']
            isOneToOne: false
            referencedRelation: 'products'
            referencedColumns: ['id']
          },
        ]
      }
      product_variants: {
        Row: {
          barcode: string | null
          color: string
          color_family: string
          color_number: string | null
          created_at: string
          id: string
          product_id: string
        }
        ComputedFields: never
        Insert: {
          barcode?: string | null
          color: string
          color_family?: string
          color_number?: string | null
          created_at?: string
          id?: string
          product_id: string
        }
        Update: {
          barcode?: string | null
          color?: string
          color_family?: string
          color_number?: string | null
          created_at?: string
          id?: string
          product_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'product_variants_product_id_fkey'
            columns: ['product_id']
            isOneToOne: false
            referencedRelation: 'products'
            referencedColumns: ['id']
          },
        ]
      }
      products: {
        Row: {
          brand: string | null
          category: string
          created_at: string
          id: string
          length_unit: string | null
          length_value: number | null
          product_name: string
          updated_at: string
          weight_size: string | null
          weight_unit: string | null
          yarn_weight: string | null
          recommended_hook_size: string | null
          recommended_needle_size: string | null
        }
        ComputedFields: never
        Insert: {
          brand?: string | null
          category: string
          created_at?: string
          id?: string
          length_unit?: string | null
          length_value?: number | null
          product_name: string
          updated_at?: string
          weight_size?: string | null
          weight_unit?: string | null
          yarn_weight?: string | null
          recommended_hook_size?: string | null
          recommended_needle_size?: string | null
        }
        Update: {
          brand?: string | null
          category?: string
          created_at?: string
          id?: string
          length_unit?: string | null
          length_value?: number | null
          product_name?: string
          updated_at?: string
          weight_size?: string | null
          weight_unit?: string | null
          yarn_weight?: string | null
          recommended_hook_size?: string | null
          recommended_needle_size?: string | null
        }
        Relationships: []
      }
      project_stash_entries: {
        Row: {
          created_at: string
          id: string
          notes: string | null
          project_id: string
          quantity_unit: string | null
          quantity_used: number | null
          stash_entry_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          notes?: string | null
          project_id: string
          quantity_unit?: string | null
          quantity_used?: number | null
          stash_entry_id: string
        }
        Update: {
          created_at?: string
          id?: string
          notes?: string | null
          project_id?: string
          quantity_unit?: string | null
          quantity_used?: number | null
          stash_entry_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'project_stash_entries_project_id_fkey'
            columns: ['project_id']
            isOneToOne: false
            referencedRelation: 'projects'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'project_stash_entries_stash_entry_id_fkey'
            columns: ['stash_entry_id']
            isOneToOne: false
            referencedRelation: 'stash_entries'
            referencedColumns: ['id']
          },
        ]
      }
      projects: {
        Row: {
          created_at: string
          description: string | null
          id: string
          project_name: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          project_name: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          project_name?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      stash_entries: {
        Row: {
          barcode: string | null
          brand: string | null
          category: string
          color: string
          color_family: string
          color_number: string | null
          created_at: string
          dye_lot: string | null
          id: string
          length_unit: string | null
          length_value: number | null
          notes: string | null
          product_group_id: string | null
          product_name: string
          product_variant_id: string | null
          quantity: number
          quantity_unit: string
          storage_location: string | null
          updated_at: string
          user_id: string
          weight_size: string | null
          weight_unit: string | null
          yarn_weight: string | null
          recommended_hook_size: string | null
          recommended_needle_size: string | null
        }
        ComputedFields: never
        Insert: {
          barcode?: string | null
          brand?: string | null
          category: string
          color: string
          color_family?: string
          color_number?: string | null
          created_at?: string
          dye_lot?: string | null
          id?: string
          length_unit?: string | null
          length_value?: number | null
          notes?: string | null
          product_group_id?: string | null
          product_name: string
          product_variant_id?: string | null
          quantity?: number
          quantity_unit: string
          storage_location?: string | null
          updated_at?: string
          user_id: string
          weight_size?: string | null
          weight_unit?: string | null
          yarn_weight?: string | null
          recommended_hook_size?: string | null
          recommended_needle_size?: string | null
        }
        Update: {
          barcode?: string | null
          brand?: string | null
          category?: string
          color?: string
          color_family?: string
          color_number?: string | null
          created_at?: string
          dye_lot?: string | null
          id?: string
          length_unit?: string | null
          length_value?: number | null
          notes?: string | null
          product_group_id?: string | null
          product_name?: string
          product_variant_id?: string | null
          quantity?: number
          quantity_unit?: string
          storage_location?: string | null
          updated_at?: string
          user_id?: string
          weight_size?: string | null
          weight_unit?: string | null
          yarn_weight?: string | null
          recommended_hook_size?: string | null
          recommended_needle_size?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'stash_entries_product_group_user_fk'
            columns: ['product_group_id', 'user_id']
            isOneToOne: false
            referencedRelation: 'user_products'
            referencedColumns: ['id', 'user_id']
          },
          {
            foreignKeyName: 'stash_entries_product_variant_id_fkey'
            columns: ['product_variant_id']
            isOneToOne: false
            referencedRelation: 'product_variants'
            referencedColumns: ['id']
          },
        ]
      }
      stash_entry_fibers: {
        Row: {
          fiber_name: string
          id: string
          percentage: number | null
          sort_order: number
          stash_entry_id: string
        }
        ComputedFields: never
        Insert: {
          fiber_name: string
          id?: string
          percentage?: number | null
          sort_order?: number
          stash_entry_id: string
        }
        Update: {
          fiber_name?: string
          id?: string
          percentage?: number | null
          sort_order?: number
          stash_entry_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'stash_entry_fibers_stash_entry_id_fkey'
            columns: ['stash_entry_id']
            isOneToOne: false
            referencedRelation: 'stash_entries'
            referencedColumns: ['id']
          },
        ]
      }
      stash_entry_photos: {
        Row: {
          created_at: string
          id: string
          sort_order: number
          stash_entry_id: string
          storage_path: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          sort_order: number
          stash_entry_id: string
          storage_path: string
        }
        Update: {
          created_at?: string
          id?: string
          sort_order?: number
          stash_entry_id?: string
          storage_path?: string
        }
        Relationships: [
          {
            foreignKeyName: 'stash_entry_photos_stash_entry_id_fkey'
            columns: ['stash_entry_id']
            isOneToOne: false
            referencedRelation: 'stash_entries'
            referencedColumns: ['id']
          },
        ]
      }
      user_preferences: {
        Row: {
          created_at: string
          default_sort: string
          default_stash_sort: string
          default_stash_view: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          default_sort?: string
          default_stash_sort?: string
          default_stash_view?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          default_sort?: string
          default_stash_sort?: string
          default_stash_view?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_products: {
        Row: {
          brand: string | null
          category: string
          color: string
          color_number: string | null
          created_at: string
          id: string
          product_name: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          brand?: string | null
          category: string
          color: string
          color_number?: string | null
          created_at?: string
          id?: string
          product_name: string
          updated_at?: string
          user_id: string
        }
        Update: {
          brand?: string | null
          category?: string
          color?: string
          color_number?: string | null
          created_at?: string
          id?: string
          product_name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_stash_categories: {
        Row: {
          category: string
          created_at: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          category?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_review_catalog_submission: {
        Args: {
          p_submission_id: string
          p_decision: string
          p_review_notes?: string | null
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, 'public'>]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] &
        DefaultSchema['Views'])
    ? (DefaultSchema['Tables'] &
        DefaultSchema['Views'])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema['Enums'] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums']
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums'][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums']
    ? DefaultSchema['Enums'][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema['CompositeTypes']
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes']
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes'][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema['CompositeTypes']
    ? DefaultSchema['CompositeTypes'][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {},
  },
} as const
