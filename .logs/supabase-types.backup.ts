
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "categories": {
                  Row: {
                    "created_at": string,"description": string | null,"id": string,"name": string,"position": number,"slug": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"description"?: string | null,"id"?: string,"name": string,"position"?: number,"slug": string,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"description"?: string | null,"id"?: string,"name"?: string,"position"?: number,"slug"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"collections": {
                  Row: {
                    "cover_image_url": string | null,"created_at": string,"description": string | null,"id": string,"is_featured": boolean,"name": string,"position": number,"slug": string,"status": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "cover_image_url"?: string | null,"created_at"?: string,"description"?: string | null,"id"?: string,"is_featured"?: boolean,"name": string,"position"?: number,"slug": string,"status"?: string,"updated_at"?: string
                  }
                  Update: {
                    "cover_image_url"?: string | null,"created_at"?: string,"description"?: string | null,"id"?: string,"is_featured"?: boolean,"name"?: string,"position"?: number,"slug"?: string,"status"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"contact_messages": {
                  Row: {
                    "created_at": string,"email": string | null,"full_name": string,"handled": boolean,"id": string,"message": string,"phone": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"email"?: string | null,"full_name": string,"handled"?: boolean,"id"?: string,"message": string,"phone"?: string | null
                  }
                  Update: {
                    "created_at"?: string,"email"?: string | null,"full_name"?: string,"handled"?: boolean,"id"?: string,"message"?: string,"phone"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"customers": {
                  Row: {
                    "address": string | null,"city": string | null,"created_at": string,"email": string | null,"full_name": string,"id": string,"neighborhood": string | null,"phone": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "address"?: string | null,"city"?: string | null,"created_at"?: string,"email"?: string | null,"full_name": string,"id"?: string,"neighborhood"?: string | null,"phone": string,"updated_at"?: string
                  }
                  Update: {
                    "address"?: string | null,"city"?: string | null,"created_at"?: string,"email"?: string | null,"full_name"?: string,"id"?: string,"neighborhood"?: string | null,"phone"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"delivery_zones": {
                  Row: {
                    "active": boolean,"created_at": string,"description": string | null,"estimated_days": string,"fee_xaf": number,"id": string,"name": string,"position": number,"slug": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "active"?: boolean,"created_at"?: string,"description"?: string | null,"estimated_days": string,"fee_xaf"?: number,"id"?: string,"name": string,"position"?: number,"slug": string,"updated_at"?: string
                  }
                  Update: {
                    "active"?: boolean,"created_at"?: string,"description"?: string | null,"estimated_days"?: string,"fee_xaf"?: number,"id"?: string,"name"?: string,"position"?: number,"slug"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"inventory": {
                  Row: {
                    "low_stock_threshold": number,"quantity_on_hand": number,"quantity_reserved": number,"updated_at": string,"variant_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "low_stock_threshold"?: number,"quantity_on_hand"?: number,"quantity_reserved"?: number,"updated_at"?: string,"variant_id": string
                  }
                  Update: {
                    "low_stock_threshold"?: number,"quantity_on_hand"?: number,"quantity_reserved"?: number,"updated_at"?: string,"variant_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "inventory_variant_id_fkey"
      columns: ["variant_id"]
isOneToOne: true
      referencedRelation: "product_variants"
      referencedColumns: ["id"]
    }
                  ]
                },"newsletter_subscribers": {
                  Row: {
                    "active": boolean,"created_at": string,"email": string,"id": string,"source": string
                  }
                  ComputedFields: never
                  Insert: {
                    "active"?: boolean,"created_at"?: string,"email": string,"id"?: string,"source"?: string
                  }
                  Update: {
                    "active"?: boolean,"created_at"?: string,"email"?: string,"id"?: string,"source"?: string
                  }
                  Relationships: [
                    
                  ]
                },"order_items": {
                  Row: {
                    "id": string,"line_total_xaf": number,"order_id": string,"product_id": string | null,"product_image": string | null,"product_name": string,"product_slug": string,"quantity": number,"sku": string,"unit_price_xaf": number,"variant_color": string,"variant_id": string | null,"variant_size": string
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: string,"line_total_xaf": number,"order_id": string,"product_id"?: string | null,"product_image"?: string | null,"product_name": string,"product_slug": string,"quantity": number,"sku": string,"unit_price_xaf": number,"variant_color": string,"variant_id"?: string | null,"variant_size": string
                  }
                  Update: {
                    "id"?: string,"line_total_xaf"?: number,"order_id"?: string,"product_id"?: string | null,"product_image"?: string | null,"product_name"?: string,"product_slug"?: string,"quantity"?: number,"sku"?: string,"unit_price_xaf"?: number,"variant_color"?: string,"variant_id"?: string | null,"variant_size"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "order_items_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "order_items_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "products"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "order_items_variant_id_fkey"
      columns: ["variant_id"]
isOneToOne: false
      referencedRelation: "product_variants"
      referencedColumns: ["id"]
    }
                  ]
                },"orders": {
                  Row: {
                    "address": string,"admin_note": string | null,"cancelled_at": string | null,"cancelled_reason": string | null,"city": string,"confirmed_at": string | null,"created_at": string,"customer_id": string,"delivered_at": string | null,"delivery_fee_xaf": number,"delivery_instructions": string | null,"delivery_zone_id": string | null,"email": string | null,"id": string,"neighborhood": string,"payment_method": string,"payment_status": string,"phone": string,"reference": string,"shipped_at": string | null,"status": string,"subtotal_xaf": number,"total_xaf": number,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "address": string,"admin_note"?: string | null,"cancelled_at"?: string | null,"cancelled_reason"?: string | null,"city": string,"confirmed_at"?: string | null,"created_at"?: string,"customer_id": string,"delivered_at"?: string | null,"delivery_fee_xaf"?: number,"delivery_instructions"?: string | null,"delivery_zone_id"?: string | null,"email"?: string | null,"id"?: string,"neighborhood": string,"payment_method"?: string,"payment_status"?: string,"phone": string,"reference": string,"shipped_at"?: string | null,"status"?: string,"subtotal_xaf": number,"total_xaf": number,"updated_at"?: string
                  }
                  Update: {
                    "address"?: string,"admin_note"?: string | null,"cancelled_at"?: string | null,"cancelled_reason"?: string | null,"city"?: string,"confirmed_at"?: string | null,"created_at"?: string,"customer_id"?: string,"delivered_at"?: string | null,"delivery_fee_xaf"?: number,"delivery_instructions"?: string | null,"delivery_zone_id"?: string | null,"email"?: string | null,"id"?: string,"neighborhood"?: string,"payment_method"?: string,"payment_status"?: string,"phone"?: string,"reference"?: string,"shipped_at"?: string | null,"status"?: string,"subtotal_xaf"?: number,"total_xaf"?: number,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "orders_customer_id_fkey"
      columns: ["customer_id"]
isOneToOne: false
      referencedRelation: "customers"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "orders_delivery_zone_id_fkey"
      columns: ["delivery_zone_id"]
isOneToOne: false
      referencedRelation: "delivery_zones"
      referencedColumns: ["id"]
    }
                  ]
                },"product_images": {
                  Row: {
                    "alt": string | null,"created_at": string,"id": string,"position": number,"product_id": string,"url": string
                  }
                  ComputedFields: never
                  Insert: {
                    "alt"?: string | null,"created_at"?: string,"id"?: string,"position"?: number,"product_id": string,"url": string
                  }
                  Update: {
                    "alt"?: string | null,"created_at"?: string,"id"?: string,"position"?: number,"product_id"?: string,"url"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "product_images_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "products"
      referencedColumns: ["id"]
    }
                  ]
                },"product_variants": {
                  Row: {
                    "color_hex": string | null,"color_name": string,"created_at": string,"id": string,"price_xaf": number | null,"product_id": string,"size": string,"sku": string
                  }
                  ComputedFields: never
                  Insert: {
                    "color_hex"?: string | null,"color_name": string,"created_at"?: string,"id"?: string,"price_xaf"?: number | null,"product_id": string,"size": string,"sku": string
                  }
                  Update: {
                    "color_hex"?: string | null,"color_name"?: string,"created_at"?: string,"id"?: string,"price_xaf"?: number | null,"product_id"?: string,"size"?: string,"sku"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "product_variants_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "products"
      referencedColumns: ["id"]
    }
                  ]
                },"products": {
                  Row: {
                    "care": string | null,"category_id": string,"collection_id": string | null,"compare_at_price_xaf": number | null,"created_at": string,"description": string,"id": string,"is_best_seller": boolean,"is_featured": boolean,"is_new": boolean,"material": string | null,"model_url": string | null,"name": string,"price_xaf": number,"sales_count": number,"slug": string,"status": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "care"?: string | null,"category_id": string,"collection_id"?: string | null,"compare_at_price_xaf"?: number | null,"created_at"?: string,"description": string,"id"?: string,"is_best_seller"?: boolean,"is_featured"?: boolean,"is_new"?: boolean,"material"?: string | null,"model_url"?: string | null,"name": string,"price_xaf": number,"sales_count"?: number,"slug": string,"status"?: string,"updated_at"?: string
                  }
                  Update: {
                    "care"?: string | null,"category_id"?: string,"collection_id"?: string | null,"compare_at_price_xaf"?: number | null,"created_at"?: string,"description"?: string,"id"?: string,"is_best_seller"?: boolean,"is_featured"?: boolean,"is_new"?: boolean,"material"?: string | null,"model_url"?: string | null,"name"?: string,"price_xaf"?: number,"sales_count"?: number,"slug"?: string,"status"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "products_category_id_fkey"
      columns: ["category_id"]
isOneToOne: false
      referencedRelation: "categories"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "products_collection_id_fkey"
      columns: ["collection_id"]
isOneToOne: false
      referencedRelation: "collections"
      referencedColumns: ["id"]
    }
                  ]
                },"profiles": {
                  Row: {
                    "created_at": string,"email": string | null,"full_name": string | null,"id": string,"phone": string | null,"role": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"email"?: string | null,"full_name"?: string | null,"id": string,"phone"?: string | null,"role"?: string,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"email"?: string | null,"full_name"?: string | null,"id"?: string,"phone"?: string | null,"role"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"stock_movements": {
                  Row: {
                    "created_at": string,"created_by": string | null,"delta_on_hand": number,"delta_reserved": number,"id": string,"note": string | null,"reason": string,"reference": string | null,"variant_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by"?: string | null,"delta_on_hand": number,"delta_reserved"?: number,"id"?: string,"note"?: string | null,"reason": string,"reference"?: string | null,"variant_id": string
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string | null,"delta_on_hand"?: number,"delta_reserved"?: number,"id"?: string,"note"?: string | null,"reason"?: string,"reference"?: string | null,"variant_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "stock_movements_variant_id_fkey"
      columns: ["variant_id"]
isOneToOne: false
      referencedRelation: "product_variants"
      referencedColumns: ["id"]
    }
                  ]
                },"store_settings": {
                  Row: {
                    "key": string,"updated_at": string,"value": NonNullable<Json>
                  }
                  ComputedFields: never
                  Insert: {
                    "key": string,"updated_at"?: string,"value": NonNullable<Json>
                  }
                  Update: {
                    "key"?: string,"updated_at"?: string,"value"?: NonNullable<Json>
                  }
                  Relationships: [
                    
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "adjust_inventory":
{ Args: { "p_change": number,"p_note"?: string,"p_reason": string,"p_variant_id": string }; Returns: Json
                           },
"get_admin_stats":
{ Args: Record<PropertyKey, never>; Returns: Json
                           },
"is_admin":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"normalize_phone":
{ Args: { "p_input": string }; Returns: string
                           },
"place_order":
{ Args: { "p_payload": Json }; Returns: Json
                           },
"track_order":
{ Args: { "p_phone": string,"p_reference": string }; Returns: Json
                           },
"update_order_status":
{ Args: { "p_note"?: string,"p_order_id": string,"p_status": string }; Returns: Json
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            
          }
        }
} as const
