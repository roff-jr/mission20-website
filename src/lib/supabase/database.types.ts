/**
 * Generated from the live schema (supabase/migrations 0001 to 0003) with the
 * Supabase type generator, then trimmed to what the app uses. Regenerate after
 * every migration; the RLS tests in supabase/tests cover the behaviour these
 * types can't express.
 */

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "17.1";
  };
  public: {
    Tables: {
      family_case_events: {
        Row: {
          actor_id: string | null;
          case_id: string;
          consent: string | null;
          created_at: string;
          id: number;
          kind: string;
          note: string | null;
          status: string | null;
          visible_to_family: boolean;
        };
        Insert: never;
        Update: never;
        Relationships: [
          {
            foreignKeyName: "family_case_events_case_id_fkey";
            columns: ["case_id"];
            isOneToOne: false;
            referencedRelation: "family_cases";
            referencedColumns: ["id"];
          },
        ];
      };
      family_case_messages: {
        Row: {
          author_id: string | null;
          author_kind: string;
          body: string;
          case_id: string;
          created_at: string;
          id: number;
          internal: boolean;
        };
        Insert: never;
        Update: never;
        Relationships: [
          {
            foreignKeyName: "family_case_messages_case_id_fkey";
            columns: ["case_id"];
            isOneToOne: false;
            referencedRelation: "family_cases";
            referencedColumns: ["id"];
          },
        ];
      };
      family_cases: {
        Row: {
          applicant_id: string;
          applicant_name: string;
          assigned_to: string | null;
          branch: string;
          category: string;
          closed_at: string | null;
          consent: string;
          consent_expires_at: string | null;
          consent_sent_at: string | null;
          created_at: string;
          id: string;
          member_id: string | null;
          reference: string;
          relationship: string;
          status: string;
          summary: string;
          updated_at: string;
        };
        Insert: never;
        Update: never;
        Relationships: [];
      };
      profiles: {
        Row: {
          created_at: string;
          display_name: string | null;
          id: string;
          role: string;
        };
        Insert: never;
        Update: never;
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: {
      answer_family_consent: {
        Args: { p_answer: string; p_token: string };
        Returns: string;
      };
      family_case_recipients: {
        Args: { p_case_id: string };
        Returns: { email: string; kind: string }[];
      };
      family_consent_details: {
        Args: { p_token: string };
        Returns: {
          applicant_email: string;
          applicant_name: string;
          category: string;
          opened_at: string;
          reference: string;
          relationship: string;
          state: string;
          summary: string;
        }[];
      };
      mark_family_consent_emailed: {
        Args: { p_case_id: string };
        Returns: undefined;
      };
      open_family_case: {
        Args: {
          p_applicant_name: string;
          p_branch: string;
          p_category: string;
          p_member_email?: string;
          p_relationship: string;
          p_summary: string;
        };
        Returns: { case_id: string; consent_token: string; reference: string }[];
      };
      post_family_message: {
        Args: { p_body: string; p_case_id: string; p_internal?: boolean };
        Returns: number;
      };
      staff_assign_family_case: {
        Args: { p_assignee: string; p_case_id: string };
        Returns: undefined;
      };
      staff_reissue_family_consent: {
        Args: { p_case_id: string };
        Returns: {
          applicant_name: string;
          category: string;
          consent_token: string;
          member_email: string;
          reference: string;
        }[];
      };
      staff_set_family_case_status: {
        Args: { p_case_id: string; p_note?: string; p_status: string };
        Returns: undefined;
      };
      withdraw_family_consent: {
        Args: { p_case_id: string };
        Returns: string;
      };
    };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};

export type Row<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Row"];
