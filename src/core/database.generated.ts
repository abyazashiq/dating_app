// Generated from hosted public schema via Supabase MCP on 2026-12-14.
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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      accounts: {
        Row: {
          cohort: string
          created_at: string
          discovery_state: string
          dob: string
          id: string
          last_active: string
          mode: string
          onboarding_complete: boolean
          profile_version: number
          role: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cohort?: string
          created_at?: string
          discovery_state?: string
          dob: string
          id: string
          last_active?: string
          mode?: string
          onboarding_complete?: boolean
          profile_version?: number
          role?: string
          status?: string
          updated_at?: string
        }
        Update: {
          cohort?: string
          created_at?: string
          discovery_state?: string
          dob?: string
          id?: string
          last_active?: string
          mode?: string
          onboarding_complete?: boolean
          profile_version?: number
          role?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      aggregate_releases: {
        Row: {
          cells: NonNullable<Json>
          cohort: string
          id: string
          released_at: string
          report_key: string
        }
        ComputedFields: never
        Insert: {
          cells: NonNullable<Json>
          cohort: string
          id?: string
          released_at?: string
          report_key: string
        }
        Update: {
          cells?: NonNullable<Json>
          cohort?: string
          id?: string
          released_at?: string
          report_key?: string
        }
        Relationships: []
      }
      assessment_events: {
        Row: {
          created_at: string
          id: number
          kind: string
          profile_version: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: never
          kind?: string
          profile_version: number
          user_id: string
        }
        Update: {
          created_at?: string
          id?: never
          kind?: string
          profile_version?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "assessment_events_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      assessment_evidence: {
        Row: {
          evidence: NonNullable<Json>
          feature_id: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          evidence: NonNullable<Json>
          feature_id: string
          id: string
          user_id: string
        }
        Update: {
          evidence?: NonNullable<Json>
          feature_id?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "assessment_evidence_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      assessment_feature_definitions: {
        Row: {
          definition: NonNullable<Json>
          feature_id: string
          version: number
        }
        ComputedFields: never
        Insert: {
          definition: NonNullable<Json>
          feature_id: string
          version: number
        }
        Update: {
          definition?: NonNullable<Json>
          feature_id?: string
          version?: number
        }
        Relationships: []
      }
      assessment_operations: {
        Row: {
          command: NonNullable<Json>
          idempotency_key: string
          revision: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          command: NonNullable<Json>
          idempotency_key: string
          revision: number
          user_id: string
        }
        Update: {
          command?: NonNullable<Json>
          idempotency_key?: string
          revision?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "assessment_operations_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      assessment_question_definitions: {
        Row: {
          definition: NonNullable<Json>
          question_id: string
          version: number
        }
        ComputedFields: never
        Insert: {
          definition: NonNullable<Json>
          question_id: string
          version: number
        }
        Update: {
          definition?: NonNullable<Json>
          question_id?: string
          version?: number
        }
        Relationships: []
      }
      assessment_response_revisions: {
        Row: {
          created_at: string
          id: string
          question_id: string
          question_version: number
          response: NonNullable<Json>
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id: string
          question_id: string
          question_version: number
          response: NonNullable<Json>
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          question_id?: string
          question_version?: number
          response?: NonNullable<Json>
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "assessment_response_revisions_question_id_question_version_fkey"
            columns: ["question_id", "question_version"]
            isOneToOne: false
            referencedRelation: "assessment_question_definitions"
            referencedColumns: ["question_id", "version"]
          },
          {
            foreignKeyName: "assessment_response_revisions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      assessment_sessions: {
        Row: {
          revision: number
          snapshot: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          revision?: number
          snapshot?: NonNullable<Json>
          updated_at?: string
          user_id: string
        }
        Update: {
          revision?: number
          snapshot?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "assessment_sessions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      assessment_topic_consents: {
        Row: {
          granted_at: string
          id: number
          purpose: string
          user_id: string
          version: number
          withdrawn_at: string | null
        }
        ComputedFields: never
        Insert: {
          granted_at?: string
          id?: never
          purpose: string
          user_id: string
          version?: number
          withdrawn_at?: string | null
        }
        Update: {
          granted_at?: string
          id?: never
          purpose?: string
          user_id?: string
          version?: number
          withdrawn_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "assessment_topic_consents_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_events: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          entity_id: string | null
          id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          entity_id?: string | null
          id?: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          entity_id?: string | null
          id?: string
        }
        Relationships: []
      }
      availability_snapshots: {
        Row: {
          computed_at: string
          eligible_count: number
          expires_at: string
          id: string
          profile_version: number
          public_label: string
          sufficient: boolean
          user_id: string
        }
        ComputedFields: never
        Insert: {
          computed_at?: string
          eligible_count: number
          expires_at?: string
          id?: string
          profile_version: number
          public_label: string
          sufficient: boolean
          user_id: string
        }
        Update: {
          computed_at?: string
          eligible_count?: number
          expires_at?: string
          id?: string
          profile_version?: number
          public_label?: string
          sufficient?: boolean
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "availability_snapshots_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      blocks: {
        Row: {
          blocked_id: string
          blocker_id: string
          created_at: string
          id: string
        }
        ComputedFields: never
        Insert: {
          blocked_id: string
          blocker_id: string
          created_at?: string
          id?: string
        }
        Update: {
          blocked_id?: string
          blocker_id?: string
          created_at?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "blocks_blocked_id_fkey"
            columns: ["blocked_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blocks_blocker_id_fkey"
            columns: ["blocker_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      connection_members: {
        Row: {
          connection_id: string
          last_read_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          connection_id: string
          last_read_at?: string | null
          user_id: string
        }
        Update: {
          connection_id?: string
          last_read_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "connection_members_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "connections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "connection_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      connections: {
        Row: {
          closed_at: string | null
          cohort: string
          created_at: string
          id: string
          state: string
          state_version: number
          user_high: string
          user_low: string
        }
        ComputedFields: never
        Insert: {
          closed_at?: string | null
          cohort: string
          created_at?: string
          id?: string
          state?: string
          state_version?: number
          user_high: string
          user_low: string
        }
        Update: {
          closed_at?: string | null
          cohort?: string
          created_at?: string
          id?: string
          state?: string
          state_version?: number
          user_high?: string
          user_low?: string
        }
        Relationships: [
          {
            foreignKeyName: "connections_user_high_fkey"
            columns: ["user_high"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "connections_user_low_fkey"
            columns: ["user_low"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      consents: {
        Row: {
          granted_at: string
          purpose: string
          user_id: string
          version: string
          withdrawn_at: string | null
        }
        ComputedFields: never
        Insert: {
          granted_at?: string
          purpose: string
          user_id: string
          version: string
          withdrawn_at?: string | null
        }
        Update: {
          granted_at?: string
          purpose?: string
          user_id?: string
          version?: string
          withdrawn_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "consents_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      credit_entries: {
        Row: {
          available_delta: number
          connection_id: string | null
          consumed_delta: number
          created_at: string
          event_key: string
          id: string
          kind: string
          membership_id: string
          reserved_delta: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          available_delta: number
          connection_id?: string | null
          consumed_delta: number
          created_at?: string
          event_key: string
          id?: string
          kind: string
          membership_id: string
          reserved_delta: number
          user_id: string
        }
        Update: {
          available_delta?: number
          connection_id?: string | null
          consumed_delta?: number
          created_at?: string
          event_key?: string
          id?: string
          kind?: string
          membership_id?: string
          reserved_delta?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "credit_entries_membership_id_fkey"
            columns: ["membership_id"]
            isOneToOne: false
            referencedRelation: "memberships"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "credit_entries_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "credits_connection_fk"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "connections"
            referencedColumns: ["id"]
          },
        ]
      }
      credit_reservations: {
        Row: {
          connection_id: string
          created_at: string
          expires_at: string
          extended: boolean
          generation: number
          id: string
          membership_id: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          connection_id: string
          created_at?: string
          expires_at?: string
          extended?: boolean
          generation?: number
          id?: string
          membership_id: string
          status?: string
          user_id: string
        }
        Update: {
          connection_id?: string
          created_at?: string
          expires_at?: string
          extended?: boolean
          generation?: number
          id?: string
          membership_id?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "credit_reservations_membership_id_fkey"
            columns: ["membership_id"]
            isOneToOne: false
            referencedRelation: "memberships"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "credit_reservations_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reservations_connection_fk"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "connections"
            referencedColumns: ["id"]
          },
        ]
      }
      feature_corrections: {
        Row: {
          correction: NonNullable<Json>
          created_at: string
          feature_id: string
          id: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          correction: NonNullable<Json>
          created_at?: string
          feature_id: string
          id?: never
          user_id: string
        }
        Update: {
          correction?: NonNullable<Json>
          created_at?: string
          feature_id?: string
          id?: never
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "feature_corrections_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      feature_states: {
        Row: {
          feature_id: string
          state: NonNullable<Json>
          user_id: string
        }
        ComputedFields: never
        Insert: {
          feature_id: string
          state: NonNullable<Json>
          user_id: string
        }
        Update: {
          feature_id?: string
          state?: NonNullable<Json>
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "feature_states_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      game_answers: {
        Row: {
          choice: number
          prediction: number | null
          round_id: string
          submitted_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          choice: number
          prediction?: number | null
          round_id: string
          submitted_at?: string
          user_id: string
        }
        Update: {
          choice?: number
          prediction?: number | null
          round_id?: string
          submitted_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "game_answers_round_id_fkey"
            columns: ["round_id"]
            isOneToOne: false
            referencedRelation: "game_rounds"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "game_answers_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      game_continuations: {
        Row: {
          round_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          round_id: string
          user_id: string
        }
        Update: {
          round_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "game_continuations_round_id_fkey"
            columns: ["round_id"]
            isOneToOne: false
            referencedRelation: "game_rounds"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "game_continuations_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      game_participants: {
        Row: {
          consent: boolean
          joined_at: string | null
          paused: boolean
          public_topics_consent: boolean
          session_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          consent?: boolean
          joined_at?: string | null
          paused?: boolean
          public_topics_consent?: boolean
          session_id: string
          user_id: string
        }
        Update: {
          consent?: boolean
          joined_at?: string | null
          paused?: boolean
          public_topics_consent?: boolean
          session_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "game_participants_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "game_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "game_participants_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      game_reflections: {
        Row: {
          body: string
          created_at: string
          id: string
          kind: string
          round_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          kind: string
          round_id: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          kind?: string
          round_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "game_reflections_round_id_fkey"
            columns: ["round_id"]
            isOneToOne: false
            referencedRelation: "game_rounds"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "game_reflections_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      game_relation_authorizations: {
        Row: {
          relations: NonNullable<Json>
          session_id: string
        }
        ComputedFields: never
        Insert: {
          relations: NonNullable<Json>
          session_id: string
        }
        Update: {
          relations?: NonNullable<Json>
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "game_relation_authorizations_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: true
            referencedRelation: "game_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      game_requests: {
        Row: {
          payload: NonNullable<Json>
          request_id: string
          session_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          payload: NonNullable<Json>
          request_id: string
          session_id: string
          user_id: string
        }
        Update: {
          payload?: NonNullable<Json>
          request_id?: string
          session_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "game_requests_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "game_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "game_requests_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      game_rounds: {
        Row: {
          arrangement: string | null
          arrangement_accepted: boolean
          arrangement_by: string | null
          branch_prompt: string | null
          id: string
          ordinal: number
          session_id: string
          snapshot: NonNullable<Json>
          state: string
          template_id: string
          version: number
        }
        ComputedFields: never
        Insert: {
          arrangement?: string | null
          arrangement_accepted?: boolean
          arrangement_by?: string | null
          branch_prompt?: string | null
          id?: string
          ordinal: number
          session_id: string
          snapshot: NonNullable<Json>
          state?: string
          template_id: string
          version?: number
        }
        Update: {
          arrangement?: string | null
          arrangement_accepted?: boolean
          arrangement_by?: string | null
          branch_prompt?: string | null
          id?: string
          ordinal?: number
          session_id?: string
          snapshot?: NonNullable<Json>
          state?: string
          template_id?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "game_rounds_arrangement_by_fkey"
            columns: ["arrangement_by"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "game_rounds_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "game_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "game_rounds_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "game_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      game_sessions: {
        Row: {
          bundle_version: number
          connection_id: string
          created_at: string
          created_by: string
          current_round: number
          id: string
          mechanic: string
          personalization_source: string
          request_id: string
          stage: string
          state_version: number
        }
        ComputedFields: never
        Insert: {
          bundle_version?: number
          connection_id: string
          created_at?: string
          created_by: string
          current_round?: number
          id?: string
          mechanic: string
          personalization_source?: string
          request_id: string
          stage?: string
          state_version?: number
        }
        Update: {
          bundle_version?: number
          connection_id?: string
          created_at?: string
          created_by?: string
          current_round?: number
          id?: string
          mechanic?: string
          personalization_source?: string
          request_id?: string
          stage?: string
          state_version?: number
        }
        Relationships: [
          {
            foreignKeyName: "game_sessions_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "connections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "game_sessions_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      game_templates: {
        Row: {
          estimated_seconds: number
          feature_refs: string[]
          followups: NonNullable<Json>
          id: string
          mechanic: string
          next_template_rules: NonNullable<Json>
          options: NonNullable<Json>
          relation_kinds: string[]
          required_permissions: string[]
          round_type: string
          scene: string
          sensitivity: string
          stage: string
          topic_ids: string[]
          version: number
        }
        ComputedFields: never
        Insert: {
          estimated_seconds?: number
          feature_refs?: string[]
          followups?: NonNullable<Json>
          id: string
          mechanic: string
          next_template_rules?: NonNullable<Json>
          options: NonNullable<Json>
          relation_kinds?: string[]
          required_permissions?: string[]
          round_type?: string
          scene: string
          sensitivity?: string
          stage?: string
          topic_ids?: string[]
          version?: number
        }
        Update: {
          estimated_seconds?: number
          feature_refs?: string[]
          followups?: NonNullable<Json>
          id?: string
          mechanic?: string
          next_template_rules?: NonNullable<Json>
          options?: NonNullable<Json>
          relation_kinds?: string[]
          required_permissions?: string[]
          round_type?: string
          scene?: string
          sensitivity?: string
          stage?: string
          topic_ids?: string[]
          version?: number
        }
        Relationships: []
      }
      interests: {
        Row: {
          created_at: string
          id: string
          recommendation_id: string | null
          status: string
          target_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          recommendation_id?: string | null
          status: string
          target_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          recommendation_id?: string | null
          status?: string
          target_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "interests_recommendation_id_fkey"
            columns: ["recommendation_id"]
            isOneToOne: false
            referencedRelation: "recommendations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "interests_target_id_fkey"
            columns: ["target_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "interests_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      invites: {
        Row: {
          code_hash: string
          cohort: string
          created_at: string
          expires_at: string
          id: string
          max_uses: number
          uses: number
        }
        ComputedFields: never
        Insert: {
          code_hash: string
          cohort?: string
          created_at?: string
          expires_at: string
          id?: string
          max_uses: number
          uses?: number
        }
        Update: {
          code_hash?: string
          cohort?: string
          created_at?: string
          expires_at?: string
          id?: string
          max_uses?: number
          uses?: number
        }
        Relationships: []
      }
      matching_allocation_config: {
        Row: {
          id: boolean
          recipient_weekly_cap: number
        }
        ComputedFields: never
        Insert: {
          id?: boolean
          recipient_weekly_cap?: number
        }
        Update: {
          id?: boolean
          recipient_weekly_cap?: number
        }
        Relationships: []
      }
      matching_arrangements: {
        Row: {
          declarations: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          declarations: NonNullable<Json>
          updated_at?: string
          user_id: string
        }
        Update: {
          declarations?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "matching_arrangements_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      matching_readiness: {
        Row: {
          profile_version: number
          ready: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          profile_version: number
          ready: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          profile_version?: number
          ready?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "matching_readiness_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      matching_scores: {
        Row: {
          candidate_id: string
          candidate_version: number
          coverage: number
          directional_a: number
          directional_b: number
          eligible: boolean
          expires_at: string
          explanation: NonNullable<Json>
          feasibility: number
          model_version: string
          mutual: number
          profile_version: number
          rank_score: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          candidate_id: string
          candidate_version: number
          coverage: number
          directional_a: number
          directional_b: number
          eligible: boolean
          expires_at?: string
          explanation?: NonNullable<Json>
          feasibility: number
          model_version?: string
          mutual: number
          profile_version: number
          rank_score: number
          user_id: string
        }
        Update: {
          candidate_id?: string
          candidate_version?: number
          coverage?: number
          directional_a?: number
          directional_b?: number
          eligible?: boolean
          expires_at?: string
          explanation?: NonNullable<Json>
          feasibility?: number
          model_version?: string
          mutual?: number
          profile_version?: number
          rank_score?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "matching_scores_candidate_id_fkey"
            columns: ["candidate_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matching_scores_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      media: {
        Row: {
          created_at: string
          deleted_at: string | null
          id: string
          mime_type: string
          path: string
          size_bytes: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          deleted_at?: string | null
          id?: string
          mime_type: string
          path: string
          size_bytes: number
          user_id: string
        }
        Update: {
          created_at?: string
          deleted_at?: string | null
          id?: string
          mime_type?: string
          path?: string
          size_bytes?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "media_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      media_upload_intents: {
        Row: {
          acknowledged_at: string | null
          created_at: string
          id: string
          path: string
          state: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          acknowledged_at?: string | null
          created_at?: string
          id: string
          path: string
          state?: string
          user_id: string
        }
        Update: {
          acknowledged_at?: string | null
          created_at?: string
          id?: string
          path?: string
          state?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "media_upload_intents_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      member_profiles: {
        Row: {
          avatar_seed: string
          bio: string
          city_id: string
          display_name: string
          gender: string
          intention: string
          story_published: boolean
          user_id: string
        }
        ComputedFields: never
        Insert: {
          avatar_seed: string
          bio?: string
          city_id: string
          display_name: string
          gender: string
          intention: string
          story_published?: boolean
          user_id: string
        }
        Update: {
          avatar_seed?: string
          bio?: string
          city_id?: string
          display_name?: string
          gender?: string
          intention?: string
          story_published?: boolean
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "member_profiles_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "regions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "member_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      memberships: {
        Row: {
          active_days: number
          active_seconds: number
          clock_started_at: string | null
          created_at: string
          credits_granted: number
          id: string
          order_id: string | null
          plan_id: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          active_days?: number
          active_seconds?: number
          clock_started_at?: string | null
          created_at?: string
          credits_granted: number
          id?: string
          order_id?: string | null
          plan_id: string
          status?: string
          user_id: string
        }
        Update: {
          active_days?: number
          active_seconds?: number
          clock_started_at?: string | null
          created_at?: string
          credits_granted?: number
          id?: string
          order_id?: string | null
          plan_id?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "memberships_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "memberships_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "memberships_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          body: string
          client_message_id: string
          connection_id: string
          created_at: string
          deleted_at: string | null
          id: string
          kind: string
          related_round_id: string | null
          sender_id: string | null
        }
        ComputedFields: never
        Insert: {
          body: string
          client_message_id: string
          connection_id: string
          created_at?: string
          deleted_at?: string | null
          id?: string
          kind?: string
          related_round_id?: string | null
          sender_id?: string | null
        }
        Update: {
          body?: string
          client_message_id?: string
          connection_id?: string
          created_at?: string
          deleted_at?: string | null
          id?: string
          kind?: string
          related_round_id?: string | null
          sender_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "messages_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "connections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      metric_events: {
        Row: {
          outcome: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          outcome: string
          updated_at?: string
          user_id: string
        }
        Update: {
          outcome?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "metric_events_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      moderation_actions: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          id: string
          reason: string
          report_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          id?: string
          reason: string
          report_id: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          id?: string
          reason?: string
          report_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "moderation_actions_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "moderation_actions_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "reports"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          category: string
          created_at: string
          entity_id: string | null
          event_key: string | null
          id: string
          read_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          entity_id?: string | null
          event_key?: string | null
          id?: string
          read_at?: string | null
          user_id: string
        }
        Update: {
          category?: string
          created_at?: string
          entity_id?: string | null
          event_key?: string | null
          id?: string
          read_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          active_days: number
          amount_paise: number
          created_at: string
          credits: number
          id: string
          plan_id: string
          plan_version: number
          request_key: string
          simulated: boolean
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          active_days: number
          amount_paise: number
          created_at?: string
          credits: number
          id?: string
          plan_id: string
          plan_version: number
          request_key: string
          simulated?: boolean
          status?: string
          user_id: string
        }
        Update: {
          active_days?: number
          amount_paise?: number
          created_at?: string
          credits?: number
          id?: string
          plan_id?: string
          plan_version?: number
          request_key?: string
          simulated?: boolean
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      outbox: {
        Row: {
          attempts: number
          category: string
          created_at: string
          entity_id: string | null
          event_key: string
          id: string
          next_attempt_at: string
          status: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          category: string
          created_at?: string
          entity_id?: string | null
          event_key: string
          id?: string
          next_attempt_at?: string
          status?: string
        }
        Update: {
          attempts?: number
          category?: string
          created_at?: string
          entity_id?: string | null
          event_key?: string
          id?: string
          next_attempt_at?: string
          status?: string
        }
        Relationships: []
      }
      outcomes: {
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
        Relationships: [
          {
            foreignKeyName: "outcomes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      partner_preferences: {
        Row: {
          city_ids: string[]
          genders: string[]
          intentions: string[]
          max_age: number
          min_age: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          city_ids: string[]
          genders: string[]
          intentions: string[]
          max_age: number
          min_age: number
          user_id: string
        }
        Update: {
          city_ids?: string[]
          genders?: string[]
          intentions?: string[]
          max_age?: number
          min_age?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "partner_preferences_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          created_at: string
          id: string
          order_id: string
          provider: string
          provider_reference: string
          simulated: boolean
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          order_id: string
          provider?: string
          provider_reference: string
          simulated?: boolean
          status: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          order_id?: string
          provider?: string
          provider_reference?: string
          simulated?: boolean
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      plans: {
        Row: {
          active: boolean
          active_days: number
          amount_paise: number
          credits: number
          currency: string
          id: string
          name: string
          version: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          active_days?: number
          amount_paise: number
          credits: number
          currency?: string
          id: string
          name: string
          version: number
        }
        Update: {
          active?: boolean
          active_days?: number
          amount_paise?: number
          credits?: number
          currency?: string
          id?: string
          name?: string
          version?: number
        }
        Relationships: []
      }
      privacy_cleanup_receipts: {
        Row: {
          request_id: string
          scope: string
          verified_at: string
        }
        ComputedFields: never
        Insert: {
          request_id: string
          scope: string
          verified_at?: string
        }
        Update: {
          request_id?: string
          scope?: string
          verified_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "privacy_cleanup_receipts_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "privacy_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      privacy_requests: {
        Row: {
          attempts: number
          auth_deleted_at: string | null
          cleanup_verified_at: string | null
          completed_at: string | null
          created_at: string
          id: string
          kind: string
          last_error_code: string | null
          next_attempt_at: string
          status: string
          subject_id: string | null
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          auth_deleted_at?: string | null
          cleanup_verified_at?: string | null
          completed_at?: string | null
          created_at?: string
          id?: string
          kind: string
          last_error_code?: string | null
          next_attempt_at?: string
          status?: string
          subject_id?: string | null
        }
        Update: {
          attempts?: number
          auth_deleted_at?: string | null
          cleanup_verified_at?: string | null
          completed_at?: string | null
          created_at?: string
          id?: string
          kind?: string
          last_error_code?: string | null
          next_attempt_at?: string
          status?: string
          subject_id?: string | null
        }
        Relationships: []
      }
      qualification_confirmations: {
        Row: {
          confirmed: boolean
          connection_id: string
          created_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          confirmed: boolean
          connection_id: string
          created_at?: string
          user_id: string
        }
        Update: {
          confirmed?: boolean
          connection_id?: string
          created_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "qualification_confirmations_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "connections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "qualification_confirmations_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      rate_limits: {
        Row: {
          count: number
          scope: string
          user_id: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          count?: number
          scope: string
          user_id: string
          window_start: string
        }
        Update: {
          count?: number
          scope?: string
          user_id?: string
          window_start?: string
        }
        Relationships: []
      }
      recommendation_batches: {
        Row: {
          created_at: string
          expires_at: string
          id: string
          profile_version: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at?: string
          id?: string
          profile_version: number
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          id?: string
          profile_version?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "recommendation_batches_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      recommendations: {
        Row: {
          batch_id: string
          candidate_id: string
          created_at: string
          expires_at: string
          explanation: NonNullable<Json>
          id: string
          model_version: string
          profile_versions: NonNullable<Json>
          rank: number
          scores: NonNullable<Json>
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          batch_id: string
          candidate_id: string
          created_at?: string
          expires_at?: string
          explanation?: NonNullable<Json>
          id?: string
          model_version?: string
          profile_versions: NonNullable<Json>
          rank: number
          scores: NonNullable<Json>
          status?: string
          user_id: string
        }
        Update: {
          batch_id?: string
          candidate_id?: string
          created_at?: string
          expires_at?: string
          explanation?: NonNullable<Json>
          id?: string
          model_version?: string
          profile_versions?: NonNullable<Json>
          rank?: number
          scores?: NonNullable<Json>
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "recommendations_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "recommendation_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recommendations_candidate_id_fkey"
            columns: ["candidate_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recommendations_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      regions: {
        Row: {
          active: boolean
          country_code: string
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          country_code?: string
          id: string
          name: string
        }
        Update: {
          active?: boolean
          country_code?: string
          id?: string
          name?: string
        }
        Relationships: []
      }
      reports: {
        Row: {
          assigned_to: string | null
          category: string
          cohort: string
          created_at: string
          evidence: string
          id: string
          notes: string
          reporter_id: string | null
          severity: string
          status: string
          target_id: string | null
          updated_at: string
          version: number
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          category: string
          cohort: string
          created_at?: string
          evidence?: string
          id?: string
          notes?: string
          reporter_id?: string | null
          severity?: string
          status?: string
          target_id?: string | null
          updated_at?: string
          version?: number
        }
        Update: {
          assigned_to?: string | null
          category?: string
          cohort?: string
          created_at?: string
          evidence?: string
          id?: string
          notes?: string
          reporter_id?: string | null
          severity?: string
          status?: string
          target_id?: string | null
          updated_at?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "reports_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reports_reporter_id_fkey"
            columns: ["reporter_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reports_target_id_fkey"
            columns: ["target_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      research_consent: {
        Row: {
          active: boolean
          scope: string
          updated_at: string
          user_id: string
          version: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          scope?: string
          updated_at?: string
          user_id: string
          version: string
        }
        Update: {
          active?: boolean
          scope?: string
          updated_at?: string
          user_id?: string
          version?: string
        }
        Relationships: [
          {
            foreignKeyName: "research_consent_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      research_consent_history: {
        Row: {
          active: boolean
          created_at: string
          id: string
          user_id: string
          version: string
        }
        ComputedFields: never
        Insert: {
          active: boolean
          created_at?: string
          id?: string
          user_id: string
          version: string
        }
        Update: {
          active?: boolean
          created_at?: string
          id?: string
          user_id?: string
          version?: string
        }
        Relationships: [
          {
            foreignKeyName: "research_consent_history_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      trust_restrictions: {
        Row: {
          created_at: string
          report_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          report_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          report_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "trust_restrictions_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "reports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trust_restrictions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      trust_settings: {
        Row: {
          focus_mode: boolean
          notifications_enabled: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          focus_mode?: boolean
          notifications_enabled?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          focus_mode?: boolean
          notifications_enabled?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "trust_settings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      waitlist: {
        Row: {
          created_at: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "waitlist_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      account_is_active: { Args: Record<PropertyKey, never>; Returns: boolean }
      ack_profile_media_upload: {
        Args: { p_id: string; p_state: string }
        Returns: boolean
      }
      begin_profile_media_upload: {
        Args: { p_id: string; p_owner_id: string; p_path: string }
        Returns: undefined
      }
      can_access_connection: {
        Args: { p_connection_id: string; p_require_active?: boolean }
        Returns: boolean
      }
      can_view_profile_media: { Args: { p_owner_id: string }; Returns: boolean }
      cancel_demo_order: { Args: { p_order_id: string }; Returns: Json }
      check_rate_limit: {
        Args: { p_limit?: number; p_scope: string }
        Returns: boolean
      }
      close_connection: { Args: { p_connection_id: string }; Returns: Json }
      commit_assessment: {
        Args: {
          p_command: Json
          p_correction: Json
          p_evidence: Json
          p_expected_revision: number
          p_features: Json
          p_key: string
          p_questions: Json
          p_response: Json
          p_snapshot: Json
          p_states: Json
          p_user_id: string
          p_withdraw_features: string[]
        }
        Returns: number
      }
      configure_demo_plan: {
        Args: {
          p_active_days: number
          p_amount_paise: number
          p_credits: number
          p_name: string
        }
        Returns: Json
      }
      create_demo_order: {
        Args: { p_plan_id: string; p_request_key: string }
        Returns: Json
      }
      create_game: {
        Args: {
          p_connection_id: string
          p_deeper_consent?: boolean
          p_mechanic: string
          p_public_topics_consent?: boolean
          p_request_id: string
        }
        Returns: Json
      }
      game_action: {
        Args: {
          p_action: string
          p_game_id: string
          p_payload?: Json
          p_request_id: string
          p_version: number
        }
        Returns: Json
      }
      game_snapshot_authorized: {
        Args: { p_game_id: string }
        Returns: boolean
      }
      get_connection: { Args: { p_connection_id: string }; Returns: Json }
      get_discovery: { Args: Record<PropertyKey, never>; Returns: Json }
      get_game: { Args: { p_game_id: string }; Returns: Json }
      get_messages: {
        Args: {
          p_before_id?: string
          p_before_time?: string
          p_connection_id: string
        }
        Returns: Json
      }
      get_messages_after: {
        Args: {
          p_after_id: string
          p_after_time: string
          p_connection_id: string
        }
        Returns: Json
      }
      get_own_arrangements: { Args: Record<PropertyKey, never>; Returns: Json }
      get_own_profile_preview: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      identity_save_profile: {
        Args: { p_preferences: Json; p_profile: Json; p_version: number }
        Returns: number
      }
      identity_set_consent: {
        Args: { p_granted: boolean; p_purpose: string; p_version: string }
        Returns: undefined
      }
      internal_account_active: { Args: { p_user_id: string }; Returns: boolean }
      internal_active_membership: {
        Args: { p_user_id: string }
        Returns: boolean
      }
      internal_balance: { Args: { p_user_id: string }; Returns: Json }
      internal_candidate_allocatable: {
        Args: { p_candidate: string; p_viewer: string }
        Returns: boolean
      }
      internal_claim_deletion_before_intents: {
        Args: { p_request: string }
        Returns: string
      }
      internal_commit_assessment_v7: {
        Args: {
          p_command: Json
          p_correction: Json
          p_evidence: Json
          p_expected_revision: number
          p_features: Json
          p_key: string
          p_questions: Json
          p_response: Json
          p_snapshot: Json
          p_states: Json
          p_user_id: string
          p_withdraw_features: string[]
        }
        Returns: number
      }
      internal_export_before_arrangements: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      internal_finish_deletion_before_intents: {
        Args: { p_request: string; p_success: boolean }
        Returns: boolean
      }
      internal_game_action_v1: {
        Args: {
          p_action: string
          p_game_id: string
          p_payload?: Json
          p_request_id: string
          p_version: number
        }
        Returns: Json
      }
      internal_game_authorization_revision: {
        Args: { p_game_id: string }
        Returns: Json
      }
      internal_game_bundle: { Args: { p_game_id: string }; Returns: undefined }
      internal_game_notify: {
        Args: {
          p_both: boolean
          p_event: string
          p_game_id: string
          p_key: string
        }
        Returns: undefined
      }
      internal_game_pair_relations: {
        Args: { p_game_id: string }
        Returns: Json
      }
      internal_game_position_values: {
        Args: { p_allow_set: boolean; p_allowed: string[]; p_value: Json }
        Returns: string[]
      }
      internal_game_public_topics: {
        Args: { p_game_id: string }
        Returns: string[]
      }
      internal_game_snapshot_v1: { Args: { p_game_id: string }; Returns: Json }
      internal_initial_area_counts: {
        Args: { p_user_id: string }
        Returns: {
          answered: number
          domain: string
        }[]
      }
      internal_pair_eligible: {
        Args: { p_a: string; p_b: string; p_requester_paid?: boolean }
        Returns: boolean
      }
      internal_public_story: {
        Args: { p_owner: string; p_preview?: boolean }
        Returns: Json
      }
      internal_ready: { Args: { p_user_id: string }; Returns: boolean }
      internal_reciprocal_participation: {
        Args: { p_connection_id: string }
        Returns: boolean
      }
      internal_release: {
        Args: { p_connection_id: string }
        Returns: undefined
      }
      internal_reserve: {
        Args: { p_connection_id: string; p_user_id: string }
        Returns: undefined
      }
      internal_storage_manifest_before_intents: {
        Args: { p_request: string }
        Returns: Json
      }
      internal_supply: { Args: { p_user_id: string }; Returns: number }
      internal_trust_close: {
        Args: { p_block?: boolean; p_connection: string }
        Returns: undefined
      }
      internal_trust_known_target: {
        Args: { p_actor: string; p_target: string }
        Returns: boolean
      }
      internal_trust_limit: {
        Args: { p_limit: number; p_scope: string }
        Returns: undefined
      }
      internal_trust_lock_cohort: {
        Args: { p_subject: string }
        Returns: undefined
      }
      internal_trust_moderate_case: {
        Args: {
          p_action: string
          p_reason: string
          p_report: string
          p_version: number
        }
        Returns: Json
      }
      internal_trust_redact_text: {
        Args: { p_owner: string; p_text: string }
        Returns: string
      }
      internal_trust_stop_clock: {
        Args: { p_revoke?: boolean; p_subject: string }
        Returns: undefined
      }
      internal_valid_arrangements: { Args: { p: Json }; Returns: boolean }
      join_waitlist: { Args: Record<PropertyKey, never>; Returns: Json }
      list_connections: { Args: Record<PropertyKey, never>; Returns: Json }
      list_games: { Args: { p_connection_id: string }; Returns: Json }
      list_outgoing_interests: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      matching_model_version: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      matching_shortlist: {
        Args: { p_user_id: string }
        Returns: {
          candidate_id: string
        }[]
      }
      membership_balance: { Args: Record<PropertyKey, never>; Returns: Json }
      pay_demo_order: {
        Args: { p_order_id: string; p_request_key: string }
        Returns: Json
      }
      privacy_admin_deletions: { Args: { p_request?: string }; Returns: Json }
      privacy_admin_retention: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      privacy_own_actor: { Args: Record<PropertyKey, never>; Returns: Json }
      privacy_own_requests: { Args: Record<PropertyKey, never>; Returns: Json }
      privacy_own_topics: { Args: Record<PropertyKey, never>; Returns: Json }
      privacy_require_actor: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      privacy_research_consent: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      privacy_withdraw_topic: { Args: { p_purpose: string }; Returns: Json }
      qualify_connection: {
        Args: { p_confirmed: boolean; p_connection_id: string }
        Returns: Json
      }
      read_notification: { Args: { p_notification_id: string }; Returns: Json }
      read_own_assessment_snapshot: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      reconcile_reservations: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      record_outcome: { Args: { p_category: string }; Returns: Json }
      refresh_availability: { Args: Record<PropertyKey, never>; Returns: Json }
      refresh_discovery: { Args: Record<PropertyKey, never>; Returns: Json }
      register_profile_media: {
        Args: {
          p_id: string
          p_owner_id: string
          p_path: string
          p_size_bytes: number
        }
        Returns: undefined
      }
      research_dashboard: { Args: Record<PropertyKey, never>; Returns: Json }
      research_operational_metrics: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      research_record_outcome: { Args: { p_outcome: string }; Returns: boolean }
      research_release: { Args: Record<PropertyKey, never>; Returns: Json }
      research_set_consent: {
        Args: { p_active: boolean; p_version: string }
        Returns: Json
      }
      respond_recommendation: {
        Args: { p_action: string; p_recommendation_id: string }
        Returns: Json
      }
      send_message: {
        Args: {
          p_body: string
          p_client_message_id: string
          p_connection_id: string
        }
        Returns: Json
      }
      set_discovery_mode: { Args: { p_state: string }; Returns: Json }
      set_own_arrangements: {
        Args: { p_declarations: Json; p_version: number }
        Returns: Json
      }
      set_public_story: {
        Args: { p_published: boolean; p_version: number }
        Returns: Json
      }
      touch_activity: { Args: Record<PropertyKey, never>; Returns: boolean }
      trust_actor_can_interact: { Args: { p_user: string }; Returns: boolean }
      trust_authorize_deletion_retry: {
        Args: { p_request: string }
        Returns: boolean
      }
      trust_begin_deletion: { Args: { p_subject: string }; Returns: string }
      trust_block: { Args: { p_target: string }; Returns: string }
      trust_claim_deletion: { Args: { p_request: string }; Returns: string }
      trust_cleanup_assessment: {
        Args: { p_subject: string }
        Returns: boolean
      }
      trust_cleanup_inference: { Args: { p_subject: string }; Returns: boolean }
      trust_deletion_storage_manifest: {
        Args: { p_request: string }
        Returns: Json
      }
      trust_export_assessment: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      trust_export_inference: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      trust_export_own_data: { Args: Record<PropertyKey, never>; Returns: Json }
      trust_finish_deletion: {
        Args: { p_request: string; p_success: boolean }
        Returns: boolean
      }
      trust_media_intents_ready: {
        Args: { p_request: string }
        Returns: boolean
      }
      trust_moderate: {
        Args: {
          p_action: string
          p_reason: string
          p_report: string
          p_version: number
        }
        Returns: Json
      }
      trust_moderation_cases: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      trust_pair_allowed: {
        Args: { p_a: string; p_b: string }
        Returns: boolean
      }
      trust_purge_known_scopes: { Args: { p_request: string }; Returns: Json }
      trust_record_export: { Args: Record<PropertyKey, never>; Returns: string }
      trust_report: {
        Args: {
          p_category: string
          p_evidence?: string
          p_notes?: string
          p_target: string
        }
        Returns: string
      }
      trust_report_queue: {
        Args: Record<PropertyKey, never>
        Returns: {
          assigned_to: string | null
          category: string
          cohort: string
          created_at: string
          evidence: string
          id: string
          notes: string
          reporter_id: string | null
          severity: string
          status: string
          target_id: string | null
          updated_at: string
          version: number
        }[]
        SetofOptions: {
          from: "*"
          to: "reports"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      trust_require_actor: { Args: { p_staff?: boolean }; Returns: string }
      trust_restore_credit: {
        Args: {
          p_connection: string
          p_reason: string
          p_report: string
          p_version: number
        }
        Returns: Json
      }
      trust_revoke_deletion_sessions: {
        Args: { p_request: string }
        Returns: boolean
      }
      trust_unblock: { Args: { p_target: string }; Returns: boolean }
      trust_update_settings: {
        Args: { p_focus: boolean; p_notifications: boolean; p_pause: boolean }
        Returns: boolean
      }
      trust_verify_storage_cleanup: {
        Args: { p_request: string }
        Returns: boolean
      }
      withdraw_interest: {
        Args: { p_interest_id: string; p_recommendation_id: string }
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
    Enums: {},
  },
} as const
