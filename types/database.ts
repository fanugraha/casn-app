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
      akses_eceran: {
        Row: {
          berlaku_sampai: string
          created_at: string
          id: string
          transaksi_id: string | null
          tryout_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          berlaku_sampai: string
          created_at?: string
          id?: string
          transaksi_id?: string | null
          tryout_id: string
          user_id: string
        }
        Update: {
          berlaku_sampai?: string
          created_at?: string
          id?: string
          transaksi_id?: string | null
          tryout_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "akses_eceran_transaksi_id_fkey"
            columns: ["transaksi_id"]
            isOneToOne: false
            referencedRelation: "transaksi"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "akses_eceran_tryout_id_fkey"
            columns: ["tryout_id"]
            isOneToOne: false
            referencedRelation: "tryout"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "akses_eceran_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      jawaban: {
        Row: {
          opsi_id: string | null
          ragu: boolean
          sesi_id: string
          soal_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          opsi_id?: string | null
          ragu?: boolean
          sesi_id: string
          soal_id: string
          updated_at?: string
        }
        Update: {
          opsi_id?: string | null
          ragu?: boolean
          sesi_id?: string
          soal_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "jawaban_opsi_id_fkey"
            columns: ["opsi_id"]
            isOneToOne: false
            referencedRelation: "opsi_soal"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "jawaban_sesi_id_fkey"
            columns: ["sesi_id"]
            isOneToOne: false
            referencedRelation: "sesi_tryout"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "jawaban_soal_id_fkey"
            columns: ["soal_id"]
            isOneToOne: false
            referencedRelation: "soal"
            referencedColumns: ["id"]
          },
        ]
      }
      opsi_soal: {
        Row: {
          gambar_url: string | null
          id: string
          label: string
          nilai: number
          soal_id: string
          teks: string
        }
        ComputedFields: never
        Insert: {
          gambar_url?: string | null
          id?: string
          label: string
          nilai?: number
          soal_id: string
          teks: string
        }
        Update: {
          gambar_url?: string | null
          id?: string
          label?: string
          nilai?: number
          soal_id?: string
          teks?: string
        }
        Relationships: [
          {
            foreignKeyName: "opsi_soal_soal_id_fkey"
            columns: ["soal_id"]
            isOneToOne: false
            referencedRelation: "soal"
            referencedColumns: ["id"]
          },
        ]
      }
      pengaturan: {
        Row: {
          kunci: string
          nilai: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          kunci: string
          nilai: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          kunci?: string
          nilai?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: []
      }
      pesanan_eceran: {
        Row: {
          created_at: string
          id: string
          status: string
          transaksi_id: string | null
          tryout_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          status?: string
          transaksi_id?: string | null
          tryout_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          status?: string
          transaksi_id?: string | null
          tryout_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pesanan_eceran_transaksi_id_fkey"
            columns: ["transaksi_id"]
            isOneToOne: false
            referencedRelation: "transaksi"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pesanan_eceran_tryout_id_fkey"
            columns: ["tryout_id"]
            isOneToOne: false
            referencedRelation: "tryout"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pesanan_eceran_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          email: string
          id: string
          nama: string | null
          premium_sampai: string | null
          role: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id: string
          nama?: string | null
          premium_sampai?: string | null
          role?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          nama?: string | null
          premium_sampai?: string | null
          role?: string
        }
        Relationships: []
      }
      sesi_aktif: {
        Row: {
          session_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          session_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          session_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sesi_aktif_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      sesi_tryout: {
        Row: {
          batas_waktu: string
          id: string
          lulus: boolean | null
          mulai_at: string
          selesai_at: string | null
          skor_tiu: number | null
          skor_tkp: number | null
          skor_total: number | null
          skor_twk: number | null
          tryout_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          batas_waktu: string
          id?: string
          lulus?: boolean | null
          mulai_at?: string
          selesai_at?: string | null
          skor_tiu?: number | null
          skor_tkp?: number | null
          skor_total?: number | null
          skor_twk?: number | null
          tryout_id: string
          user_id: string
        }
        Update: {
          batas_waktu?: string
          id?: string
          lulus?: boolean | null
          mulai_at?: string
          selesai_at?: string | null
          skor_tiu?: number | null
          skor_tkp?: number | null
          skor_total?: number | null
          skor_twk?: number | null
          tryout_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sesi_tryout_tryout_id_fkey"
            columns: ["tryout_id"]
            isOneToOne: false
            referencedRelation: "tryout"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sesi_tryout_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      soal: {
        Row: {
          aktif: boolean
          created_at: string
          gambar_url: string | null
          id: string
          kategori: Database["public"]["Enums"]["kategori_soal"]
          kode: string
          level: string
          pembahasan: string | null
          pertanyaan: string
          status: string
          sub_topik: string | null
          sumber: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          aktif?: boolean
          created_at?: string
          gambar_url?: string | null
          id?: string
          kategori: Database["public"]["Enums"]["kategori_soal"]
          kode: string
          level?: string
          pembahasan?: string | null
          pertanyaan: string
          status?: string
          sub_topik?: string | null
          sumber?: string | null
          updated_at?: string
        }
        Update: {
          aktif?: boolean
          created_at?: string
          gambar_url?: string | null
          id?: string
          kategori?: Database["public"]["Enums"]["kategori_soal"]
          kode?: string
          level?: string
          pembahasan?: string | null
          pertanyaan?: string
          status?: string
          sub_topik?: string | null
          sumber?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      transaksi: {
        Row: {
          created_at: string
          diterapkan_at: string | null
          email: string | null
          id: string
          jenis: string
          jumlah: number | null
          message_id: string | null
          payload: NonNullable<Json>
          ref_id: string
          status: string
          tryout_id: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          diterapkan_at?: string | null
          email?: string | null
          id?: string
          jenis?: string
          jumlah?: number | null
          message_id?: string | null
          payload: NonNullable<Json>
          ref_id: string
          status: string
          tryout_id?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          diterapkan_at?: string | null
          email?: string | null
          id?: string
          jenis?: string
          jumlah?: number | null
          message_id?: string | null
          payload?: NonNullable<Json>
          ref_id?: string
          status?: string
          tryout_id?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "transaksi_tryout_id_fkey"
            columns: ["tryout_id"]
            isOneToOne: false
            referencedRelation: "tryout"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transaksi_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      tryout: {
        Row: {
          aktif: boolean
          created_at: string
          deskripsi: string | null
          durasi_menit: number
          gratis: boolean
          id: string
          judul: string
          updated_at: string
          urutan: number
        }
        ComputedFields: never
        Insert: {
          aktif?: boolean
          created_at?: string
          deskripsi?: string | null
          durasi_menit?: number
          gratis?: boolean
          id?: string
          judul: string
          updated_at?: string
          urutan?: number
        }
        Update: {
          aktif?: boolean
          created_at?: string
          deskripsi?: string | null
          durasi_menit?: number
          gratis?: boolean
          id?: string
          judul?: string
          updated_at?: string
          urutan?: number
        }
        Relationships: []
      }
      tryout_soal: {
        Row: {
          nomor: number
          soal_id: string
          tryout_id: string
        }
        ComputedFields: never
        Insert: {
          nomor: number
          soal_id: string
          tryout_id: string
        }
        Update: {
          nomor?: number
          soal_id?: string
          tryout_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tryout_soal_soal_id_fkey"
            columns: ["soal_id"]
            isOneToOne: false
            referencedRelation: "soal"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tryout_soal_tryout_id_fkey"
            columns: ["tryout_id"]
            isOneToOne: false
            referencedRelation: "tryout"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      _hitung_skor: { Args: { p_sesi_id: string }; Returns: undefined }
      admin_simpan_susunan_tryout: {
        Args: {
          p_aktif: boolean
          p_soal_ids: string[]
          p_tryout_id: string
          p_updated_at: string
        }
        Returns: string
      }
      ambil_soal_sesi: {
        Args: { p_sesi_id: string }
        Returns: {
          gambar_url: string
          kategori: Database["public"]["Enums"]["kategori_soal"]
          nomor: number
          opsi: Json
          opsi_dipilih: string
          pertanyaan: string
          ragu: boolean
          soal_id: string
        }[]
      }
      catat_niat_eceran: { Args: { p_tryout_id: string }; Returns: string }
      cek_sesi_aktif: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_premium: { Args: { p_uid: string }; Returns: boolean }
      klaim_eceran_pending: {
        Args: { p_ref_id: string; p_tryout_id: string }
        Returns: string
      }
      klaim_sesi_aktif: { Args: Record<PropertyKey, never>; Returns: undefined }
      lihat_pembahasan: {
        Args: { p_sesi_id: string }
        Returns: {
          gambar_url: string
          kategori: Database["public"]["Enums"]["kategori_soal"]
          nomor: number
          opsi: Json
          opsi_dipilih: string
          pembahasan: string
          pertanyaan: string
        }[]
      }
      mulai_tryout: { Args: { p_tryout_id: string }; Returns: string }
      proses_pembayaran: {
        Args: {
          p_email: string
          p_jumlah: number
          p_message_id: string
          p_payload: Json
          p_ref_id: string
        }
        Returns: string
      }
      punya_akses_eceran: {
        Args: { p_tryout_id: string; p_uid: string }
        Returns: boolean
      }
      selesaikan_tryout: { Args: { p_sesi_id: string }; Returns: Json }
      simpan_jawaban: {
        Args: {
          p_opsi_id: string
          p_ragu?: boolean
          p_sesi_id: string
          p_soal_id: string
        }
        Returns: undefined
      }
      terapkan_transaksi_manual: { Args: { p_ref_id: string }; Returns: string }
      terapkan_transaksi_pending: {
        Args: { p_uid: string }
        Returns: undefined
      }
      ubah_nama_sendiri: { Args: { p_nama: string }; Returns: string }
    }
    Enums: {
      kategori_soal: "twk" | "tiu" | "tkp"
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
      kategori_soal: ["twk", "tiu", "tkp"],
    },
  },
} as const
