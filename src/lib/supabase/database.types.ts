/**
 * The database's shape, generated from the migrations (docs/applicant-portal.md
 * says how). Don't edit by hand.
 */
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      applicant_profiles: {
        Row: {
          account_number: string;
          confirmed_at: string | null;
          country: string | null;
          created_at: string;
          email: string;
          full_name: string | null;
          id: string;
          phone: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          account_number: string;
          confirmed_at?: string | null;
          country?: string | null;
          created_at?: string;
          email: string;
          full_name?: string | null;
          id: string;
          phone?: string | null;
          updated_at?: string;
        };
        Update: {
          account_number?: string;
          confirmed_at?: string | null;
          country?: string | null;
          created_at?: string;
          email?: string;
          full_name?: string | null;
          id?: string;
          phone?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      applications: {
        Row: {
          acknowledged_at: string;
          applicant_country: string;
          applicant_email: string;
          applicant_id: string;
          applicant_name: string;
          applicant_phone: string;
          applying_for: string;
          assistance_type: string;
          id: string;
          relationship: string;
          request_id: string;
          service_member_id: string;
          situation: string;
          submitted_at: string;
        };
        ComputedFields: never;
        Insert: {
          acknowledged_at?: string;
          applicant_country: string;
          applicant_email: string;
          applicant_id: string;
          applicant_name: string;
          applicant_phone: string;
          applying_for: string;
          assistance_type: string;
          id?: string;
          relationship: string;
          request_id: string;
          service_member_id: string;
          situation: string;
          submitted_at?: string;
        };
        Update: {
          acknowledged_at?: string;
          applicant_country?: string;
          applicant_email?: string;
          applicant_id?: string;
          applicant_name?: string;
          applicant_phone?: string;
          applying_for?: string;
          assistance_type?: string;
          id?: string;
          relationship?: string;
          request_id?: string;
          service_member_id?: string;
          situation?: string;
          submitted_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "applications_applicant_id_fkey";
            columns: ["applicant_id"];
            referencedRelation: "applicant_profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "applications_service_member_id_fkey";
            columns: ["service_member_id"];
            referencedRelation: "service_member_profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      audit_logs: {
        Row: {
          action: string;
          actor_id: string | null;
          actor_kind: string;
          actor_name: string | null;
          case_id: string | null;
          created_at: string;
          detail: string | null;
          id: number;
          reference: string | null;
          subject_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          action: string;
          actor_id?: string | null;
          actor_kind: string;
          actor_name?: string | null;
          case_id?: string | null;
          created_at?: string;
          detail?: string | null;
          id?: never;
          reference?: string | null;
          subject_id?: string | null;
        };
        Update: {
          action?: string;
          actor_id?: string | null;
          actor_kind?: string;
          actor_name?: string | null;
          case_id?: string | null;
          created_at?: string;
          detail?: string | null;
          id?: never;
          reference?: string | null;
          subject_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "audit_logs_case_id_fkey";
            columns: ["case_id"];
            referencedRelation: "cases";
            referencedColumns: ["id"];
          },
        ];
      };
      case_authorizations: {
        Row: {
          answer: string | null;
          answered_at: string | null;
          basis: string | null;
          case_id: string;
          created_at: string;
          emailed_at: string | null;
          expires_at: string | null;
          id: number;
          member_email: string | null;
          requested_by: string | null;
          signed_name: string | null;
          token_hash: string | null;
          withdrawn_at: string | null;
        };
        ComputedFields: never;
        Insert: {
          answer?: string | null;
          answered_at?: string | null;
          basis?: string | null;
          case_id: string;
          created_at?: string;
          emailed_at?: string | null;
          expires_at?: string | null;
          id?: never;
          member_email?: string | null;
          requested_by?: string | null;
          signed_name?: string | null;
          token_hash?: string | null;
          withdrawn_at?: string | null;
        };
        Update: {
          answer?: string | null;
          answered_at?: string | null;
          basis?: string | null;
          case_id?: string;
          created_at?: string;
          emailed_at?: string | null;
          expires_at?: string | null;
          id?: never;
          member_email?: string | null;
          requested_by?: string | null;
          signed_name?: string | null;
          token_hash?: string | null;
          withdrawn_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "case_authorizations_case_id_fkey";
            columns: ["case_id"];
            referencedRelation: "cases";
            referencedColumns: ["id"];
          },
        ];
      };
      case_documents: {
        Row: {
          about: string;
          bytes: number | null;
          case_id: string;
          created_at: string;
          id: string;
          label: string;
          mime: string | null;
          pages: number | null;
          ready_at: string | null;
          reject_reason: string | null;
          status: string;
          uploaded_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          about: string;
          bytes?: number | null;
          case_id: string;
          created_at?: string;
          id?: string;
          label: string;
          mime?: string | null;
          pages?: number | null;
          ready_at?: string | null;
          reject_reason?: string | null;
          status?: string;
          uploaded_by?: string | null;
        };
        Update: {
          about?: string;
          bytes?: number | null;
          case_id?: string;
          created_at?: string;
          id?: string;
          label?: string;
          mime?: string | null;
          pages?: number | null;
          ready_at?: string | null;
          reject_reason?: string | null;
          status?: string;
          uploaded_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "case_documents_case_id_fkey";
            columns: ["case_id"];
            referencedRelation: "cases";
            referencedColumns: ["id"];
          },
        ];
      };
      case_messages: {
        Row: {
          body: string;
          case_id: string;
          created_at: string;
          id: number;
          kind: string;
          read_at: string | null;
          sender_id: string | null;
          sender_kind: string;
          sender_name: string;
        };
        ComputedFields: never;
        Insert: {
          body: string;
          case_id: string;
          created_at?: string;
          id?: never;
          kind?: string;
          read_at?: string | null;
          sender_id?: string | null;
          sender_kind: string;
          sender_name: string;
        };
        Update: {
          body?: string;
          case_id?: string;
          created_at?: string;
          id?: never;
          kind?: string;
          read_at?: string | null;
          sender_id?: string | null;
          sender_kind?: string;
          sender_name?: string;
        };
        Relationships: [
          {
            foreignKeyName: "case_messages_case_id_fkey";
            columns: ["case_id"];
            referencedRelation: "cases";
            referencedColumns: ["id"];
          },
        ];
      };
      case_notes: {
        Row: {
          author_id: string | null;
          author_name: string;
          body: string;
          case_id: string;
          created_at: string;
          id: number;
        };
        ComputedFields: never;
        Insert: {
          author_id?: string | null;
          author_name: string;
          body: string;
          case_id: string;
          created_at?: string;
          id?: never;
        };
        Update: {
          author_id?: string | null;
          author_name?: string;
          body?: string;
          case_id?: string;
          created_at?: string;
          id?: never;
        };
        Relationships: [
          {
            foreignKeyName: "case_notes_case_id_fkey";
            columns: ["case_id"];
            referencedRelation: "cases";
            referencedColumns: ["id"];
          },
        ];
      };
      case_requests: {
        Row: {
          body: string;
          case_id: string;
          completed_at: string | null;
          completed_by: string | null;
          created_at: string;
          created_by: string | null;
          due_on: string | null;
          id: number;
          message_id: number | null;
        };
        ComputedFields: never;
        Insert: {
          body: string;
          case_id: string;
          completed_at?: string | null;
          completed_by?: string | null;
          created_at?: string;
          created_by?: string | null;
          due_on?: string | null;
          id?: never;
          message_id?: number | null;
        };
        Update: {
          body?: string;
          case_id?: string;
          completed_at?: string | null;
          completed_by?: string | null;
          created_at?: string;
          created_by?: string | null;
          due_on?: string | null;
          id?: never;
          message_id?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "case_requests_case_id_fkey";
            columns: ["case_id"];
            referencedRelation: "cases";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "case_requests_message_id_fkey";
            columns: ["message_id"];
            referencedRelation: "case_messages";
            referencedColumns: ["id"];
          },
        ];
      };
      case_status_history: {
        Row: {
          case_id: string;
          changed_by: string | null;
          created_at: string;
          from_status: string | null;
          id: number;
          note: string | null;
          to_status: string;
        };
        ComputedFields: never;
        Insert: {
          case_id: string;
          changed_by?: string | null;
          created_at?: string;
          from_status?: string | null;
          id?: never;
          note?: string | null;
          to_status: string;
        };
        Update: {
          case_id?: string;
          changed_by?: string | null;
          created_at?: string;
          from_status?: string | null;
          id?: never;
          note?: string | null;
          to_status?: string;
        };
        Relationships: [
          {
            foreignKeyName: "case_status_history_case_id_fkey";
            columns: ["case_id"];
            referencedRelation: "cases";
            referencedColumns: ["id"];
          },
        ];
      };
      cases: {
        Row: {
          applicant_id: string;
          application_id: string;
          assigned_name: string | null;
          assigned_to: string | null;
          authorization_expires_at: string | null;
          authorization_state: string;
          created_at: string;
          id: string;
          latest_at: string;
          latest_kind: string;
          next_steps: string | null;
          reference: string;
          status: string;
          status_changed_at: string;
        };
        ComputedFields: never;
        Insert: {
          applicant_id: string;
          application_id: string;
          assigned_name?: string | null;
          assigned_to?: string | null;
          authorization_expires_at?: string | null;
          authorization_state: string;
          created_at?: string;
          id?: string;
          latest_at?: string;
          latest_kind?: string;
          next_steps?: string | null;
          reference: string;
          status?: string;
          status_changed_at?: string;
        };
        Update: {
          applicant_id?: string;
          application_id?: string;
          assigned_name?: string | null;
          assigned_to?: string | null;
          authorization_expires_at?: string | null;
          authorization_state?: string;
          created_at?: string;
          id?: string;
          latest_at?: string;
          latest_kind?: string;
          next_steps?: string | null;
          reference?: string;
          status?: string;
          status_changed_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "cases_applicant_id_fkey";
            columns: ["applicant_id"];
            referencedRelation: "applicant_profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "cases_application_id_fkey";
            columns: ["application_id"];
            referencedRelation: "applications";
            referencedColumns: ["id"];
          },
        ];
      };
      contact_requests: {
        Row: {
          background: string;
          created_at: string;
          email: string;
          handled_at: string | null;
          id: string;
          message: string;
          name: string;
          phone: string | null;
          timeline: string | null;
        };
        ComputedFields: never;
        Insert: {
          background: string;
          created_at?: string;
          email: string;
          handled_at?: string | null;
          id?: string;
          message: string;
          name: string;
          phone?: string | null;
          timeline?: string | null;
        };
        Update: {
          background?: string;
          created_at?: string;
          email?: string;
          handled_at?: string | null;
          id?: string;
          message?: string;
          name?: string;
          phone?: string | null;
          timeline?: string | null;
        };
        Relationships: [];
      };
      family_case_events: {
        Row: {
          actor_id: string | null;
          case_id: string;
          consent: string | null;
          created_at: string;
          document_action: string | null;
          document_label: string | null;
          id: number;
          kind: string;
          note: string | null;
          status: string | null;
          visible_to_family: boolean;
        };
        ComputedFields: never;
        Insert: {
          actor_id?: string | null;
          case_id: string;
          consent?: string | null;
          created_at?: string;
          document_action?: string | null;
          document_label?: string | null;
          id?: never;
          kind: string;
          note?: string | null;
          status?: string | null;
          visible_to_family?: boolean;
        };
        Update: {
          actor_id?: string | null;
          case_id?: string;
          consent?: string | null;
          created_at?: string;
          document_action?: string | null;
          document_label?: string | null;
          id?: never;
          kind?: string;
          note?: string | null;
          status?: string | null;
          visible_to_family?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: "family_case_events_case_id_fkey";
            columns: ["case_id"];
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
        ComputedFields: never;
        Insert: {
          author_id?: string | null;
          author_kind: string;
          body: string;
          case_id: string;
          created_at?: string;
          id?: never;
          internal?: boolean;
        };
        Update: {
          author_id?: string | null;
          author_kind?: string;
          body?: string;
          case_id?: string;
          created_at?: string;
          id?: never;
          internal?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: "family_case_messages_case_id_fkey";
            columns: ["case_id"];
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
        ComputedFields: never;
        Insert: {
          applicant_id: string;
          applicant_name: string;
          assigned_to?: string | null;
          branch: string;
          category: string;
          closed_at?: string | null;
          consent: string;
          consent_expires_at?: string | null;
          consent_sent_at?: string | null;
          created_at?: string;
          id?: string;
          member_id?: string | null;
          reference: string;
          relationship: string;
          status?: string;
          summary: string;
          updated_at?: string;
        };
        Update: {
          applicant_id?: string;
          applicant_name?: string;
          assigned_to?: string | null;
          branch?: string;
          category?: string;
          closed_at?: string | null;
          consent?: string;
          consent_expires_at?: string | null;
          consent_sent_at?: string | null;
          created_at?: string;
          id?: string;
          member_id?: string | null;
          reference?: string;
          relationship?: string;
          status?: string;
          summary?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      family_consent_requests: {
        Row: {
          answer: string | null;
          answered_at: string | null;
          case_id: string;
          created_at: string;
          member_email: string | null;
          token_hash: string;
        };
        ComputedFields: never;
        Insert: {
          answer?: string | null;
          answered_at?: string | null;
          case_id: string;
          created_at?: string;
          member_email?: string | null;
          token_hash: string;
        };
        Update: {
          answer?: string | null;
          answered_at?: string | null;
          case_id?: string;
          created_at?: string;
          member_email?: string | null;
          token_hash?: string;
        };
        Relationships: [
          {
            foreignKeyName: "family_consent_requests_case_id_fkey";
            columns: ["case_id"];
            referencedRelation: "family_cases";
            referencedColumns: ["id"];
          },
        ];
      };
      family_documents: {
        Row: {
          bytes: number | null;
          case_id: string;
          created_at: string;
          id: string;
          label: string;
          mime: string | null;
          pages: number | null;
          ready_at: string | null;
          reject_reason: string | null;
          status: string;
          uploaded_by: string | null;
          uploader_kind: string;
        };
        ComputedFields: never;
        Insert: {
          bytes?: number | null;
          case_id: string;
          created_at?: string;
          id?: string;
          label: string;
          mime?: string | null;
          pages?: number | null;
          ready_at?: string | null;
          reject_reason?: string | null;
          status?: string;
          uploaded_by?: string | null;
          uploader_kind: string;
        };
        Update: {
          bytes?: number | null;
          case_id?: string;
          created_at?: string;
          id?: string;
          label?: string;
          mime?: string | null;
          pages?: number | null;
          ready_at?: string | null;
          reject_reason?: string | null;
          status?: string;
          uploaded_by?: string | null;
          uploader_kind?: string;
        };
        Relationships: [
          {
            foreignKeyName: "family_documents_case_id_fkey";
            columns: ["case_id"];
            referencedRelation: "family_cases";
            referencedColumns: ["id"];
          },
        ];
      };
      notifications: {
        Row: {
          audience: string;
          case_id: string | null;
          created_at: string;
          detail: string | null;
          id: number;
          kind: string;
          read_at: string | null;
          recipient_id: string;
          reference: string | null;
          subject_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          audience: string;
          case_id?: string | null;
          created_at?: string;
          detail?: string | null;
          id?: never;
          kind: string;
          read_at?: string | null;
          recipient_id: string;
          reference?: string | null;
          subject_id?: string | null;
        };
        Update: {
          audience?: string;
          case_id?: string | null;
          created_at?: string;
          detail?: string | null;
          id?: never;
          kind?: string;
          read_at?: string | null;
          recipient_id?: string;
          reference?: string | null;
          subject_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "notifications_case_id_fkey";
            columns: ["case_id"];
            referencedRelation: "cases";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          created_at: string;
          display_name: string | null;
          id: string;
          role: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          display_name?: string | null;
          id: string;
          role?: string;
        };
        Update: {
          created_at?: string;
          display_name?: string | null;
          id?: string;
          role?: string;
        };
        Relationships: [];
      };
      service_member_profiles: {
        Row: {
          applicant_id: string;
          branch: string;
          branch_other: string | null;
          country: string;
          created_at: string;
          estimated_retirement: string | null;
          full_name: string;
          id: string;
          rank: string | null;
          retirement_status: string;
          service_status: string;
          years_of_service: number;
        };
        ComputedFields: never;
        Insert: {
          applicant_id: string;
          branch: string;
          branch_other?: string | null;
          country: string;
          created_at?: string;
          estimated_retirement?: string | null;
          full_name: string;
          id?: string;
          rank?: string | null;
          retirement_status: string;
          service_status: string;
          years_of_service: number;
        };
        Update: {
          applicant_id?: string;
          branch?: string;
          branch_other?: string | null;
          country?: string;
          created_at?: string;
          estimated_retirement?: string | null;
          full_name?: string;
          id?: string;
          rank?: string | null;
          retirement_status?: string;
          service_status?: string;
          years_of_service?: number;
        };
        Relationships: [
          {
            foreignKeyName: "service_member_profiles_applicant_id_fkey";
            columns: ["applicant_id"];
            referencedRelation: "applicant_profiles";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      add_case_note: {
        Args: { p_body: string; p_case_id: string };
        Returns: undefined;
      };
      answer_case_authorization: {
        Args: { p_answer: string; p_name?: string; p_token: string };
        Returns: {
          case_id: string;
          reference: string;
        }[];
      };
      answer_family_consent: {
        Args: { p_answer: string; p_token: string };
        Returns: string;
      };
      assign_case: {
        Args: { p_assignee: string; p_case_id: string };
        Returns: undefined;
      };
      authorization_details: {
        Args: { p_token: string };
        Returns: {
          applicant_name: string;
          assistance_type: string;
          member_name: string;
          reference: string;
          relationship: string;
          state: string;
        }[];
      };
      begin_case_document: {
        Args: {
          p_about: string;
          p_bytes: number;
          p_case_id: string;
          p_label: string;
          p_mime: string;
        };
        Returns: string;
      };
      begin_family_document: {
        Args: {
          p_bytes: number;
          p_case_id: string;
          p_label: string;
          p_mime: string;
        };
        Returns: string;
      };
      case_applicant_email: { Args: { p_case_id: string }; Returns: string };
      complete_case_document: {
        Args: { p_bytes: number; p_id: string; p_mime: string; p_pages: number };
        Returns: undefined;
      };
      complete_family_document: {
        Args: { p_bytes: number; p_id: string; p_mime: string; p_pages: number };
        Returns: undefined;
      };
      delete_case_document: { Args: { p_id: string }; Returns: string };
      delete_family_document: { Args: { p_id: string }; Returns: undefined };
      family_case_recipients: {
        Args: { p_case_id: string };
        Returns: {
          email: string;
          kind: string;
        }[];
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
      family_document_deletions: {
        Args: { p_limit: number };
        Returns: {
          bucket: string;
          id: number;
          path: string;
        }[];
      };
      family_document_deletions_done: {
        Args: { p_ids: number[] };
        Returns: undefined;
      };
      list_applicants: {
        Args: { p_limit?: number; p_offset?: number; p_search?: string };
        Returns: {
          account_number: string;
          applications: number;
          confirmed_at: string;
          country: string;
          created_at: string;
          email: string;
          full_name: string;
          id: string;
          open_cases: number;
          phone: string;
          total: number;
        }[];
      };
      list_cases: {
        Args: {
          p_limit?: number;
          p_offset?: number;
          p_owner?: string;
          p_search?: string;
          p_status?: string;
        };
        Returns: {
          account_number: string;
          applicant_id: string;
          applicant_name: string;
          assigned_name: string;
          assigned_to: string;
          assistance_type: string;
          case_id: string;
          created_at: string;
          latest_at: string;
          latest_kind: string;
          member_name: string;
          reference: string;
          status: string;
          status_changed_at: string;
          total: number;
          unread: number;
        }[];
      };
      list_conversations: {
        Args: {
          p_as: string;
          p_limit?: number;
          p_search?: string;
          p_unread?: boolean;
        };
        Returns: {
          applicant_name: string;
          assigned_name: string;
          assistance_type: string;
          case_id: string;
          last_at: string;
          last_body: string;
          last_sender: string;
          member_name: string;
          message_count: number;
          reference: string;
          status: string;
          unread: number;
        }[];
      };
      mark_authorization_emailed: {
        Args: { p_case_id: string };
        Returns: undefined;
      };
      mark_case_read: { Args: { p_case_id: string }; Returns: undefined };
      mark_family_consent_emailed: {
        Args: { p_case_id: string };
        Returns: undefined;
      };
      mark_notifications_read: {
        Args: { p_ids?: number[] };
        Returns: undefined;
      };
      my_unread: {
        Args: { p_as?: string };
        Returns: {
          messages: number;
          notifications: number;
        }[];
      };
      open_case_document: { Args: { p_id: string }; Returns: string };
      open_family_case: {
        Args: {
          p_applicant_name: string;
          p_branch: string;
          p_category: string;
          p_member_email?: string;
          p_relationship: string;
          p_summary: string;
        };
        Returns: {
          case_id: string;
          consent_token: string;
          reference: string;
        }[];
      };
      open_family_document: { Args: { p_id: string }; Returns: string };
      post_family_message: {
        Args: { p_body: string; p_case_id: string; p_internal?: boolean };
        Returns: number;
      };
      record_account_event: { Args: { p_event: string }; Returns: undefined };
      record_admin_view: {
        Args: { p_applicant?: string; p_case_id?: string };
        Returns: undefined;
      };
      record_case_authorization: {
        Args: { p_basis: string; p_case_id: string };
        Returns: undefined;
      };
      reject_case_document: {
        Args: { p_id: string; p_reason: string };
        Returns: undefined;
      };
      reject_family_document: {
        Args: { p_id: string; p_reason: string };
        Returns: undefined;
      };
      remove_case_document: {
        Args: { p_id: string; p_reason: string };
        Returns: string;
      };
      request_case_authorization: {
        Args: { p_case_id: string; p_member_email: string };
        Returns: string;
      };
      send_case_message: {
        Args: {
          p_body: string;
          p_case_id: string;
          p_due_on?: string;
          p_kind?: string;
        };
        Returns: number;
      };
      set_case_next_steps: {
        Args: { p_case_id: string; p_next_steps: string };
        Returns: undefined;
      };
      set_case_request_done: {
        Args: { p_done: boolean; p_id: number };
        Returns: undefined;
      };
      set_case_status: {
        Args: { p_case_id: string; p_note?: string; p_status: string };
        Returns: undefined;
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
      staff_remove_family_document: {
        Args: { p_id: string; p_reason: string };
        Returns: undefined;
      };
      staff_set_family_case_status: {
        Args: { p_case_id: string; p_note?: string; p_status: string };
        Returns: undefined;
      };
      start_case_document_check: {
        Args: { p_id: string };
        Returns: {
          case_id: string;
          mime: string;
        }[];
      };
      start_family_document_check: {
        Args: { p_id: string };
        Returns: {
          case_id: string;
          mime: string;
        }[];
      };
      submit_application: {
        Args: { p: Json };
        Returns: {
          case_id: string;
          is_new: boolean;
          reference: string;
        }[];
      };
      sweep_stale_case_documents: {
        Args: Record<PropertyKey, never>;
        Returns: number;
      };
      sweep_stale_family_documents: {
        Args: Record<PropertyKey, never>;
        Returns: number;
      };
      update_my_display_name: { Args: { p_name: string }; Returns: undefined };
      update_my_profile: {
        Args: { p_country: string; p_full_name: string; p_phone: string };
        Returns: undefined;
      };
      withdraw_family_consent: { Args: { p_case_id: string }; Returns: string };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    keyof (DefaultSchema["Tables"] & DefaultSchema["Views"]) | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {},
  },
} as const;

/** One row of a table, as read. */
export type Row<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Row"];
/** One row returned by a database function. */
export type FnRow<F extends keyof Database["public"]["Functions"]> =
  Database["public"]["Functions"][F]["Returns"] extends Array<infer R> ? R : never;
