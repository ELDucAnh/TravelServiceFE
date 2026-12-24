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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      articles: {
        Row: {
          author: string
          category: string
          content: string[]
          cover_image: string
          created_at: string
          details: NonNullable<Json>
          excerpt: string
          featured: boolean
          id: string
          legacy_id: number
          place_id: number | null
          published: boolean
          read_minutes: number | null
          slug: string
          tags: string[]
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author: string
          category: string
          content: string[]
          cover_image: string
          created_at?: string
          details?: NonNullable<Json>
          excerpt: string
          featured?: boolean
          id?: string
          legacy_id?: never
          place_id?: number | null
          published?: boolean
          read_minutes?: number | null
          slug: string
          tags?: string[]
          title: string
          updated_at?: string
        }
        Update: {
          author?: string
          category?: string
          content?: string[]
          cover_image?: string
          created_at?: string
          details?: NonNullable<Json>
          excerpt?: string
          featured?: boolean
          id?: string
          legacy_id?: never
          place_id?: number | null
          published?: boolean
          read_minutes?: number | null
          slug?: string
          tags?: string[]
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "articles_place_id_fkey"
            columns: ["place_id"]
            isOneToOne: false
            referencedRelation: "places"
            referencedColumns: ["id"]
          },
        ]
      }
      banners: {
        Row: {
          caption_desc: string | null
          caption_title: string | null
          created_at: string
          id: string
          legacy_id: number
          photo_position: string | null
          photo_url: string
          published: boolean
          section: string
          sort_order: number
          thumb_label: string | null
          thumb_url: string | null
          title_lines: string[]
          title_variant: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          caption_desc?: string | null
          caption_title?: string | null
          created_at?: string
          id?: string
          legacy_id?: never
          photo_position?: string | null
          photo_url: string
          published?: boolean
          section: string
          sort_order: number
          thumb_label?: string | null
          thumb_url?: string | null
          title_lines: string[]
          title_variant: string
          updated_at?: string
        }
        Update: {
          caption_desc?: string | null
          caption_title?: string | null
          created_at?: string
          id?: string
          legacy_id?: never
          photo_position?: string | null
          photo_url?: string
          published?: boolean
          section?: string
          sort_order?: number
          thumb_label?: string | null
          thumb_url?: string | null
          title_lines?: string[]
          title_variant?: string
          updated_at?: string
        }
        Relationships: []
      }
      booking_history: {
        Row: {
          booking_id: string
          created_at: string
          event: string
          id: number
          status: Database["public"]["Enums"]["booking_status"]
        }
        ComputedFields: never
        Insert: {
          booking_id: string
          created_at?: string
          event?: string
          id?: never
          status: Database["public"]["Enums"]["booking_status"]
        }
        Update: {
          booking_id?: string
          created_at?: string
          event?: string
          id?: never
          status?: Database["public"]["Enums"]["booking_status"]
        }
        Relationships: [
          {
            foreignKeyName: "booking_history_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      bookings: {
        Row: {
          adults: number
          cabin_class: string | null
          cancel_requested_at: string | null
          children: number
          code: string
          combo_departure_id: string | null
          created_at: string
          customer_message: string | null
          email: string
          estimated_total: number
          flight_schedule_id: string | null
          full_name: string
          guest_id: string | null
          id: string
          infants: number
          note: string | null
          options: NonNullable<Json>
          phone: string
          pnr: string | null
          product_snapshot: NonNullable<Json>
          request_id: string
          return_date: string | null
          status: Database["public"]["Enums"]["booking_status"]
          ticket_issued: boolean
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          adults: number
          cabin_class?: string | null
          cancel_requested_at?: string | null
          children?: number
          code?: string
          combo_departure_id?: string | null
          created_at?: string
          customer_message?: string | null
          email: string
          estimated_total: number
          flight_schedule_id?: string | null
          full_name: string
          guest_id?: string | null
          id?: string
          infants?: number
          note?: string | null
          options?: NonNullable<Json>
          phone: string
          pnr?: string | null
          product_snapshot: NonNullable<Json>
          request_id?: string
          return_date?: string | null
          status?: Database["public"]["Enums"]["booking_status"]
          ticket_issued?: boolean
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          adults?: number
          cabin_class?: string | null
          cancel_requested_at?: string | null
          children?: number
          code?: string
          combo_departure_id?: string | null
          created_at?: string
          customer_message?: string | null
          email?: string
          estimated_total?: number
          flight_schedule_id?: string | null
          full_name?: string
          guest_id?: string | null
          id?: string
          infants?: number
          note?: string | null
          options?: NonNullable<Json>
          phone?: string
          pnr?: string | null
          product_snapshot?: NonNullable<Json>
          request_id?: string
          return_date?: string | null
          status?: Database["public"]["Enums"]["booking_status"]
          ticket_issued?: boolean
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bookings_combo_departure_id_fkey"
            columns: ["combo_departure_id"]
            isOneToOne: false
            referencedRelation: "combo_departures"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_flight_schedule_id_fkey"
            columns: ["flight_schedule_id"]
            isOneToOne: false
            referencedRelation: "flight_schedules"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      combo_departures: {
        Row: {
          capacity: number
          combo_id: string
          created_at: string
          id: string
          price_adult: number
          price_child: number
          published: boolean
          seats_left: number
          start_date: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          capacity: number
          combo_id: string
          created_at?: string
          id?: string
          price_adult: number
          price_child: number
          published?: boolean
          seats_left: number
          start_date: string
          updated_at?: string
        }
        Update: {
          capacity?: number
          combo_id?: string
          created_at?: string
          id?: string
          price_adult?: number
          price_child?: number
          published?: boolean
          seats_left?: number
          start_date?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "combo_departures_combo_id_fkey"
            columns: ["combo_id"]
            isOneToOne: false
            referencedRelation: "combos"
            referencedColumns: ["id"]
          },
        ]
      }
      combos: {
        Row: {
          cover_image: string
          created_at: string
          days: number
          departure_cities: string[]
          destination_id: string
          excludes: string[]
          featured: boolean
          flight_info: string | null
          gallery: string[]
          hotels: NonNullable<Json>
          id: string
          includes: string[]
          itinerary: NonNullable<Json>
          max_pax: number
          min_pax: number
          nights: number
          original_price: number | null
          price_from: number
          published: boolean
          rating: number | null
          reviews_count: number | null
          slug: string
          summary: string
          title: string
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cover_image: string
          created_at?: string
          days: number
          departure_cities: string[]
          destination_id: string
          excludes?: string[]
          featured?: boolean
          flight_info?: string | null
          gallery?: string[]
          hotels?: NonNullable<Json>
          id?: string
          includes?: string[]
          itinerary?: NonNullable<Json>
          max_pax: number
          min_pax: number
          nights: number
          original_price?: number | null
          price_from: number
          published?: boolean
          rating?: number | null
          reviews_count?: number | null
          slug: string
          summary: string
          title: string
          type: string
          updated_at?: string
        }
        Update: {
          cover_image?: string
          created_at?: string
          days?: number
          departure_cities?: string[]
          destination_id?: string
          excludes?: string[]
          featured?: boolean
          flight_info?: string | null
          gallery?: string[]
          hotels?: NonNullable<Json>
          id?: string
          includes?: string[]
          itinerary?: NonNullable<Json>
          max_pax?: number
          min_pax?: number
          nights?: number
          original_price?: number | null
          price_from?: number
          published?: boolean
          rating?: number | null
          reviews_count?: number | null
          slug?: string
          summary?: string
          title?: string
          type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "combos_destination_id_fkey"
            columns: ["destination_id"]
            isOneToOne: false
            referencedRelation: "destinations"
            referencedColumns: ["id"]
          },
        ]
      }
      destinations: {
        Row: {
          best_season: string
          country: string
          created_at: string
          description: string
          featured: boolean
          hero_image: string
          id: string
          name: string
          published: boolean
          slug: string
          tagline: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          best_season: string
          country: string
          created_at?: string
          description: string
          featured?: boolean
          hero_image: string
          id?: string
          name: string
          published?: boolean
          slug: string
          tagline: string
          updated_at?: string
        }
        Update: {
          best_season?: string
          country?: string
          created_at?: string
          description?: string
          featured?: boolean
          hero_image?: string
          id?: string
          name?: string
          published?: boolean
          slug?: string
          tagline?: string
          updated_at?: string
        }
        Relationships: []
      }
      experiences: {
        Row: {
          area: string | null
          created_at: string
          description: string
          id: string
          image_url: string
          legacy_id: number
          published: boolean
          slug: string
          sort_order: number
          tag_label: string | null
          timing: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          area?: string | null
          created_at?: string
          description: string
          id?: string
          image_url: string
          legacy_id?: never
          published?: boolean
          slug: string
          sort_order?: number
          tag_label?: string | null
          timing?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          area?: string | null
          created_at?: string
          description?: string
          id?: string
          image_url?: string
          legacy_id?: never
          published?: boolean
          slug?: string
          sort_order?: number
          tag_label?: string | null
          timing?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      favorites: {
        Row: {
          combo_id: string | null
          created_at: string
          flight_id: string | null
          guest_id: string | null
          id: string
          place_id: number | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          combo_id?: string | null
          created_at?: string
          flight_id?: string | null
          guest_id?: string | null
          id?: string
          place_id?: number | null
          user_id?: string | null
        }
        Update: {
          combo_id?: string | null
          created_at?: string
          flight_id?: string | null
          guest_id?: string | null
          id?: string
          place_id?: number | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "favorites_combo_id_fkey"
            columns: ["combo_id"]
            isOneToOne: false
            referencedRelation: "combos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "favorites_flight_id_fkey"
            columns: ["flight_id"]
            isOneToOne: false
            referencedRelation: "flights"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "favorites_place_id_fkey"
            columns: ["place_id"]
            isOneToOne: false
            referencedRelation: "places"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "favorites_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      flight_schedules: {
        Row: {
          business: number | null
          capacity: number
          created_at: string
          depart_date: string
          economy: number
          flight_id: string
          id: string
          premium_economy: number | null
          published: boolean
          seats_left: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          business?: number | null
          capacity: number
          created_at?: string
          depart_date: string
          economy: number
          flight_id: string
          id?: string
          premium_economy?: number | null
          published?: boolean
          seats_left: number
          updated_at?: string
        }
        Update: {
          business?: number | null
          capacity?: number
          created_at?: string
          depart_date?: string
          economy?: number
          flight_id?: string
          id?: string
          premium_economy?: number | null
          published?: boolean
          seats_left?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "flight_schedules_flight_id_fkey"
            columns: ["flight_id"]
            isOneToOne: false
            referencedRelation: "flights"
            referencedColumns: ["id"]
          },
        ]
      }
      flights: {
        Row: {
          airline: string
          airline_code: string
          airline_color: string | null
          baggage_carry_on: string | null
          baggage_checked: string | null
          changeable: boolean
          code: string
          created_at: string
          destination_id: string
          fare_rules: string[]
          featured: boolean
          id: string
          inbound: Json | null
          meal_included: boolean
          original_price: number | null
          outbound: NonNullable<Json>
          published: boolean
          rating: number | null
          refundable: boolean
          stops: number
          trip_type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          airline: string
          airline_code: string
          airline_color?: string | null
          baggage_carry_on?: string | null
          baggage_checked?: string | null
          changeable?: boolean
          code: string
          created_at?: string
          destination_id: string
          fare_rules?: string[]
          featured?: boolean
          id?: string
          inbound?: Json | null
          meal_included?: boolean
          original_price?: number | null
          outbound: NonNullable<Json>
          published?: boolean
          rating?: number | null
          refundable?: boolean
          stops: number
          trip_type: string
          updated_at?: string
        }
        Update: {
          airline?: string
          airline_code?: string
          airline_color?: string | null
          baggage_carry_on?: string | null
          baggage_checked?: string | null
          changeable?: boolean
          code?: string
          created_at?: string
          destination_id?: string
          fare_rules?: string[]
          featured?: boolean
          id?: string
          inbound?: Json | null
          meal_included?: boolean
          original_price?: number | null
          outbound?: NonNullable<Json>
          published?: boolean
          rating?: number | null
          refundable?: boolean
          stops?: number
          trip_type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "flights_destination_id_fkey"
            columns: ["destination_id"]
            isOneToOne: false
            referencedRelation: "destinations"
            referencedColumns: ["id"]
          },
        ]
      }
      inquiries: {
        Row: {
          admin_reply: string | null
          created_at: string
          dismissed: boolean
          email: string | null
          full_name: string
          group_size: number | null
          guest_id: string | null
          id: string
          message: string
          phone: string
          status: string
          subtitle: string | null
          topic: string
          travel_period: string | null
          type: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          admin_reply?: string | null
          created_at?: string
          dismissed?: boolean
          email?: string | null
          full_name: string
          group_size?: number | null
          guest_id?: string | null
          id?: string
          message: string
          phone: string
          status?: string
          subtitle?: string | null
          topic: string
          travel_period?: string | null
          type?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          admin_reply?: string | null
          created_at?: string
          dismissed?: boolean
          email?: string | null
          full_name?: string
          group_size?: number | null
          guest_id?: string | null
          id?: string
          message?: string
          phone?: string
          status?: string
          subtitle?: string | null
          topic?: string
          travel_period?: string | null
          type?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "inquiries_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      itineraries: {
        Row: {
          created_at: string
          guest_id: string | null
          id: string
          name: string
          plan: NonNullable<Json>
          position: number | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          guest_id?: string | null
          id?: string
          name: string
          plan: NonNullable<Json>
          position?: number | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          guest_id?: string | null
          id?: string
          name?: string
          plan?: NonNullable<Json>
          position?: number | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "itineraries_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      newsletter_subscriptions: {
        Row: {
          created_at: string
          email: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
        }
        Update: {
          created_at?: string
          email?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          created_at: string
          href: string | null
          id: string
          kind: string
          message: string
          read_at: string | null
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          href?: string | null
          id?: string
          kind?: string
          message: string
          read_at?: string | null
          title: string
          user_id: string
        }
        Update: {
          created_at?: string
          href?: string | null
          id?: string
          kind?: string
          message?: string
          read_at?: string | null
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      places: {
        Row: {
          about: string | null
          area: string
          best_time: string | null
          category_key: string
          category_label: string
          created_at: string
          destination_id: string
          district_key: string
          duration_suggest: string | null
          featured: boolean
          gallery: NonNullable<Json>
          highlights: string[]
          id: number
          lat: number | null
          lng: number | null
          name: string
          photo1400: string | null
          photo700: string | null
          point_label: string | null
          published: boolean
          slug: string
          tagline: string | null
          tips: string[]
          updated_at: string
          visit: Json | null
        }
        ComputedFields: never
        Insert: {
          about?: string | null
          area: string
          best_time?: string | null
          category_key: string
          category_label: string
          created_at?: string
          destination_id: string
          district_key: string
          duration_suggest?: string | null
          featured?: boolean
          gallery?: NonNullable<Json>
          highlights?: string[]
          id?: number
          lat?: number | null
          lng?: number | null
          name: string
          photo1400?: string | null
          photo700?: string | null
          point_label?: string | null
          published?: boolean
          slug: string
          tagline?: string | null
          tips?: string[]
          updated_at?: string
          visit?: Json | null
        }
        Update: {
          about?: string | null
          area?: string
          best_time?: string | null
          category_key?: string
          category_label?: string
          created_at?: string
          destination_id?: string
          district_key?: string
          duration_suggest?: string | null
          featured?: boolean
          gallery?: NonNullable<Json>
          highlights?: string[]
          id?: number
          lat?: number | null
          lng?: number | null
          name?: string
          photo1400?: string | null
          photo700?: string | null
          point_label?: string | null
          published?: boolean
          slug?: string
          tagline?: string | null
          tips?: string[]
          updated_at?: string
          visit?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "places_destination_id_fkey"
            columns: ["destination_id"]
            isOneToOne: false
            referencedRelation: "destinations"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string
          created_at: string
          id: string
          name: string
          phone: string
          role: Database["public"]["Enums"]["app_role"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string
          created_at?: string
          id: string
          name?: string
          phone?: string
          role?: Database["public"]["Enums"]["app_role"]
          updated_at?: string
        }
        Update: {
          avatar_url?: string
          created_at?: string
          id?: string
          name?: string
          phone?: string
          role?: Database["public"]["Enums"]["app_role"]
          updated_at?: string
        }
        Relationships: []
      }
      reviews: {
        Row: {
          comment: string | null
          created_at: string
          guest_id: string | null
          id: string
          photo_url: string | null
          place_id: number
          published: boolean
          score: number
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          comment?: string | null
          created_at?: string
          guest_id?: string | null
          id?: string
          photo_url?: string | null
          place_id: number
          published?: boolean
          score: number
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          comment?: string | null
          created_at?: string
          guest_id?: string | null
          id?: string
          photo_url?: string | null
          place_id?: number
          published?: boolean
          score?: number
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reviews_place_id_fkey"
            columns: ["place_id"]
            isOneToOne: false
            referencedRelation: "places"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      site_settings: {
        Row: {
          created_at: string
          key: string
          published: boolean
          updated_at: string
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          key: string
          published?: boolean
          updated_at?: string
          value: NonNullable<Json>
        }
        Update: {
          created_at?: string
          key?: string
          published?: boolean
          updated_at?: string
          value?: NonNullable<Json>
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      media_library: { Args: Record<PropertyKey, never>; Returns: Json }
      save_product: {
        Args: { dates: Json; payload: Json; product: string; target: string }
        Returns: string
      }
      set_profile_role: {
        Args: {
          requested: Database["public"]["Enums"]["app_role"]
          target: string
        }
        Returns: undefined
      }
      subscribe: { Args: { address: string }; Returns: undefined }
      travel: { Args: { op: string; p: Json; token: string }; Returns: Json }
    }
    Enums: {
      app_role: "CUSTOMER" | "STAFF" | "ADMIN"
      booking_status:
        | "PENDING"
        | "CONTACTED"
        | "CONFIRMED"
        | "COMPLETED"
        | "CANCELLED"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
      app_role: ["CUSTOMER", "STAFF", "ADMIN"],
      booking_status: [
        "PENDING",
        "CONTACTED",
        "CONFIRMED",
        "COMPLETED",
        "CANCELLED",
      ],
    },
  },
} as const
