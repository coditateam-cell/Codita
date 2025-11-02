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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      announcements: {
        Row: {
          body: string
          created_at: string
          id: number
          link_href: string | null
          sent_by: string | null
          title: string
        }
        Insert: {
          body: string
          created_at?: string
          id?: never
          link_href?: string | null
          sent_by?: string | null
          title: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: never
          link_href?: string | null
          sent_by?: string | null
          title?: string
        }
        Relationships: []
      }
      career_path_skill_modules: {
        Row: {
          path_id: string
          sequence_in_path: number
          skill_id: string
        }
        Insert: {
          path_id: string
          sequence_in_path: number
          skill_id: string
        }
        Update: {
          path_id?: string
          sequence_in_path?: number
          skill_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "career_path_skill_modules_path_id_fkey"
            columns: ["path_id"]
            isOneToOne: false
            referencedRelation: "career_paths"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "career_path_skill_modules_skill_id_fkey"
            columns: ["skill_id"]
            isOneToOne: false
            referencedRelation: "skill_modules"
            referencedColumns: ["id"]
          },
        ]
      }
      career_paths: {
        Row: {
          description: string | null
          id: string
          is_featured: boolean
          title: string
        }
        Insert: {
          description?: string | null
          id?: string
          is_featured?: boolean
          title: string
        }
        Update: {
          description?: string | null
          id?: string
          is_featured?: boolean
          title?: string
        }
        Relationships: []
      }
      content_blocks: {
        Row: {
          block_data: Json | null
          block_type: Database["public"]["Enums"]["content_block_type"]
          created_at: string | null
          id: string
          learning_style: string | null
          order_number: number
          topic_id: string | null
        }
        Insert: {
          block_data?: Json | null
          block_type: Database["public"]["Enums"]["content_block_type"]
          created_at?: string | null
          id?: string
          learning_style?: string | null
          order_number: number
          topic_id?: string | null
        }
        Update: {
          block_data?: Json | null
          block_type?: Database["public"]["Enums"]["content_block_type"]
          created_at?: string | null
          id?: string
          learning_style?: string | null
          order_number?: number
          topic_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "content_blocks_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "topics"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_activity_log: {
        Row: {
          duration_seconds: number
          id: string
          log_date: string
          user_id: string
        }
        Insert: {
          duration_seconds?: number
          id?: string
          log_date: string
          user_id: string
        }
        Update: {
          duration_seconds?: number
          id?: string
          log_date?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "daily_activity_log_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_progress: {
        Row: {
          completed: boolean
          id: string
          log_date: string
          user_id: string
        }
        Insert: {
          completed?: boolean
          id?: string
          log_date: string
          user_id: string
        }
        Update: {
          completed?: boolean
          id?: string
          log_date?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "daily_progress_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      languages: {
        Row: {
          icon_svg: string | null
          id: string
          name: string
        }
        Insert: {
          icon_svg?: string | null
          id?: string
          name: string
        }
        Update: {
          icon_svg?: string | null
          id?: string
          name?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          body: string
          created_at: string
          id: number
          is_read: boolean
          link_href: string | null
          title: string
          user_id: string
        }
        Insert: {
          body: string
          created_at?: string
          id?: never
          is_read?: boolean
          link_href?: string | null
          title: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: never
          is_read?: boolean
          link_href?: string | null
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
      profiles: {
        Row: {
          active_enrollment_id: string | null
          avatar_url: string | null
          course_end_date: string | null
          course_start_date: string | null
          created_at: string | null
          current_streak: number
          full_name: string | null
          id: string
          knowledge_level: string | null
          learning_style: string | null
          pending_university_name: string | null
          primary_goal: string | null
          referral_code: string | null
          referred_by: string | null
          role: string | null
          selected_theme: string | null
          university: string | null
          university_id: string | null
          username: string | null
          xp: number
        }
        Insert: {
          active_enrollment_id?: string | null
          avatar_url?: string | null
          course_end_date?: string | null
          course_start_date?: string | null
          created_at?: string | null
          current_streak?: number
          full_name?: string | null
          id: string
          knowledge_level?: string | null
          learning_style?: string | null
          pending_university_name?: string | null
          primary_goal?: string | null
          referral_code?: string | null
          referred_by?: string | null
          role?: string | null
          selected_theme?: string | null
          university?: string | null
          university_id?: string | null
          username?: string | null
          xp?: number
        }
        Update: {
          active_enrollment_id?: string | null
          avatar_url?: string | null
          course_end_date?: string | null
          course_start_date?: string | null
          created_at?: string | null
          current_streak?: number
          full_name?: string | null
          id?: string
          knowledge_level?: string | null
          learning_style?: string | null
          pending_university_name?: string | null
          primary_goal?: string | null
          referral_code?: string | null
          referred_by?: string | null
          role?: string | null
          selected_theme?: string | null
          university?: string | null
          university_id?: string | null
          username?: string | null
          xp?: number
        }
        Relationships: [
          {
            foreignKeyName: "profiles_active_enrollment_id_fkey"
            columns: ["active_enrollment_id"]
            isOneToOne: false
            referencedRelation: "user_enrollments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_referred_by_fkey"
            columns: ["referred_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_university_id_fkey"
            columns: ["university_id"]
            isOneToOne: false
            referencedRelation: "universities"
            referencedColumns: ["id"]
          },
        ]
      }
      questions: {
        Row: {
          code_stub: string | null
          correct_answer: string | null
          created_at: string | null
          difficulty: Database["public"]["Enums"]["difficulty_level"]
          explanation: string | null
          id: string
          language_id: string | null
          options: Json | null
          question_text: string
          question_type: Database["public"]["Enums"]["question_type"]
          solution: string | null
          test_cases: Json | null
          topic_id: string | null
        }
        Insert: {
          code_stub?: string | null
          correct_answer?: string | null
          created_at?: string | null
          difficulty: Database["public"]["Enums"]["difficulty_level"]
          explanation?: string | null
          id?: string
          language_id?: string | null
          options?: Json | null
          question_text: string
          question_type: Database["public"]["Enums"]["question_type"]
          solution?: string | null
          test_cases?: Json | null
          topic_id?: string | null
        }
        Update: {
          code_stub?: string | null
          correct_answer?: string | null
          created_at?: string | null
          difficulty?: Database["public"]["Enums"]["difficulty_level"]
          explanation?: string | null
          id?: string
          language_id?: string | null
          options?: Json | null
          question_text?: string
          question_type?: Database["public"]["Enums"]["question_type"]
          solution?: string | null
          test_cases?: Json | null
          topic_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "questions_language_id_fkey"
            columns: ["language_id"]
            isOneToOne: false
            referencedRelation: "languages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "questions_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "topics"
            referencedColumns: ["id"]
          },
        ]
      }
      referrals: {
        Row: {
          created_at: string
          id: number
          referred_id: string
          referrer_id: string
        }
        Insert: {
          created_at?: string
          id?: never
          referred_id: string
          referrer_id: string
        }
        Update: {
          created_at?: string
          id?: never
          referred_id?: string
          referrer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "referrals_referred_id_fkey"
            columns: ["referred_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "referrals_referrer_id_fkey"
            columns: ["referrer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      roadmap_mapping: {
        Row: {
          created_at: string | null
          goal_code: string
          id: string
          knowledge_level: number
          topic_codes: string[]
        }
        Insert: {
          created_at?: string | null
          goal_code: string
          id?: string
          knowledge_level: number
          topic_codes: string[]
        }
        Update: {
          created_at?: string | null
          goal_code?: string
          id?: string
          knowledge_level?: number
          topic_codes?: string[]
        }
        Relationships: []
      }
      skill_module_mapping: {
        Row: {
          id: string
          knowledge_level: number
          skill_id: string
          topic_ids_list: string[]
        }
        Insert: {
          id?: string
          knowledge_level: number
          skill_id: string
          topic_ids_list: string[]
        }
        Update: {
          id?: string
          knowledge_level?: number
          skill_id?: string
          topic_ids_list?: string[]
        }
        Relationships: [
          {
            foreignKeyName: "skill_module_mapping_skill_id_fkey"
            columns: ["skill_id"]
            isOneToOne: false
            referencedRelation: "skill_modules"
            referencedColumns: ["id"]
          },
        ]
      }
      skill_modules: {
        Row: {
          description: string | null
          id: string
          language_id: string | null
          name: string
        }
        Insert: {
          description?: string | null
          id?: string
          language_id?: string | null
          name: string
        }
        Update: {
          description?: string | null
          id?: string
          language_id?: string | null
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "skill_modules_language_id_fkey"
            columns: ["language_id"]
            isOneToOne: false
            referencedRelation: "languages"
            referencedColumns: ["id"]
          },
        ]
      }
      test_questions: {
        Row: {
          id: number
          question_id: string | null
          test_id: string | null
        }
        Insert: {
          id?: number
          question_id?: string | null
          test_id?: string | null
        }
        Update: {
          id?: number
          question_id?: string | null
          test_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "test_questions_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "test_questions_test_id_fkey"
            columns: ["test_id"]
            isOneToOne: false
            referencedRelation: "tests"
            referencedColumns: ["id"]
          },
        ]
      }
      tests: {
        Row: {
          created_at: string | null
          id: string
          test_type: Database["public"]["Enums"]["test_level"]
          title: string | null
          topic_id: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          test_type: Database["public"]["Enums"]["test_level"]
          title?: string | null
          topic_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          test_type?: Database["public"]["Enums"]["test_level"]
          title?: string | null
          topic_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tests_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "topics"
            referencedColumns: ["id"]
          },
        ]
      }
      topics: {
        Row: {
          auto_complete: boolean | null
          category: string | null
          created_at: string | null
          description: string | null
          difficulty_level: string
          has_assignment: boolean | null
          has_test: boolean | null
          id: string
          language_id: string | null
          mark_complete: boolean | null
          order_number: number
          skill_module_id: string | null
          title: string
          topic_code: string | null
        }
        Insert: {
          auto_complete?: boolean | null
          category?: string | null
          created_at?: string | null
          description?: string | null
          difficulty_level?: string
          has_assignment?: boolean | null
          has_test?: boolean | null
          id?: string
          language_id?: string | null
          mark_complete?: boolean | null
          order_number: number
          skill_module_id?: string | null
          title: string
          topic_code?: string | null
        }
        Update: {
          auto_complete?: boolean | null
          category?: string | null
          created_at?: string | null
          description?: string | null
          difficulty_level?: string
          has_assignment?: boolean | null
          has_test?: boolean | null
          id?: string
          language_id?: string | null
          mark_complete?: boolean | null
          order_number?: number
          skill_module_id?: string | null
          title?: string
          topic_code?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "topics_language_id_fkey"
            columns: ["language_id"]
            isOneToOne: false
            referencedRelation: "languages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "topics_skill_module_id_fkey"
            columns: ["skill_module_id"]
            isOneToOne: false
            referencedRelation: "skill_modules"
            referencedColumns: ["id"]
          },
        ]
      }
      universities: {
        Row: {
          created_at: string
          id: string
          is_verified: boolean
          name: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_verified?: boolean
          name: string
        }
        Update: {
          created_at?: string
          id?: string
          is_verified?: boolean
          name?: string
        }
        Relationships: []
      }
      user_enrollments: {
        Row: {
          enrolled_at: string
          id: string
          is_active: boolean
          knowledge_levels: Json | null
          path_id: string
          path_xp: number
          user_id: string
        }
        Insert: {
          enrolled_at?: string
          id?: string
          is_active?: boolean
          knowledge_levels?: Json | null
          path_id: string
          path_xp?: number
          user_id: string
        }
        Update: {
          enrolled_at?: string
          id?: string
          is_active?: boolean
          knowledge_levels?: Json | null
          path_id?: string
          path_xp?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_enrollments_path_id_fkey"
            columns: ["path_id"]
            isOneToOne: false
            referencedRelation: "career_paths"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_enrollments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_notes: {
        Row: {
          id: string
          last_updated_at: string | null
          note_content: string | null
          topic_id: string | null
          user_id: string | null
        }
        Insert: {
          id?: string
          last_updated_at?: string | null
          note_content?: string | null
          topic_id?: string | null
          user_id?: string | null
        }
        Update: {
          id?: string
          last_updated_at?: string | null
          note_content?: string | null
          topic_id?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "user_notes_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "topics"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_notes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_question_attempts: {
        Row: {
          attempted_at: string
          id: string
          is_correct: boolean
          question_id: string | null
          user_id: string | null
        }
        Insert: {
          attempted_at?: string
          id?: string
          is_correct: boolean
          question_id?: string | null
          user_id?: string | null
        }
        Update: {
          attempted_at?: string
          id?: string
          is_correct?: boolean
          question_id?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "user_question_attempts_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_question_attempts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roadmap_topics: {
        Row: {
          created_at: string | null
          id: string
          scheduled_for: string | null
          sequence: number
          status: string
          topic_id: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          scheduled_for?: string | null
          sequence: number
          status?: string
          topic_id?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          scheduled_for?: string | null
          sequence?: number
          status?: string
          topic_id?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "user_roadmap_topics_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "topics"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_roadmap_topics_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_saved_items: {
        Row: {
          id: string
          question_id: string | null
          saved_at: string | null
          topic_id: string | null
          user_id: string | null
        }
        Insert: {
          id?: string
          question_id?: string | null
          saved_at?: string | null
          topic_id?: string | null
          user_id?: string | null
        }
        Update: {
          id?: string
          question_id?: string | null
          saved_at?: string | null
          topic_id?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "user_saved_items_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_saved_items_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "topics"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_saved_items_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_submissions: {
        Row: {
          id: string
          is_correct: boolean | null
          question_id: string | null
          submitted_at: string | null
          submitted_code: string | null
          user_id: string | null
        }
        Insert: {
          id?: string
          is_correct?: boolean | null
          question_id?: string | null
          submitted_at?: string | null
          submitted_code?: string | null
          user_id?: string | null
        }
        Update: {
          id?: string
          is_correct?: boolean | null
          question_id?: string | null
          submitted_at?: string | null
          submitted_code?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "user_submissions_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_submissions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_test_attempts: {
        Row: {
          answers: Json
          attempted_at: string
          id: string
          score: number
          submitted_at: string
          test_id: string | null
          time_taken_seconds: number
          user_id: string | null
        }
        Insert: {
          answers: Json
          attempted_at?: string
          id?: string
          score: number
          submitted_at?: string
          test_id?: string | null
          time_taken_seconds: number
          user_id?: string | null
        }
        Update: {
          answers?: Json
          attempted_at?: string
          id?: string
          score?: number
          submitted_at?: string
          test_id?: string | null
          time_taken_seconds?: number
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "user_test_attempts_test_id_fkey"
            columns: ["test_id"]
            isOneToOne: false
            referencedRelation: "tests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_test_attempts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_topic_progress: {
        Row: {
          assignment_completed: boolean | null
          completed_at: string | null
          level: Database["public"]["Enums"]["mastery_level"] | null
          topic_id: string
          user_id: string
        }
        Insert: {
          assignment_completed?: boolean | null
          completed_at?: string | null
          level?: Database["public"]["Enums"]["mastery_level"] | null
          topic_id: string
          user_id: string
        }
        Update: {
          assignment_completed?: boolean | null
          completed_at?: string | null
          level?: Database["public"]["Enums"]["mastery_level"] | null
          topic_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_topic_progress_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "topics"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_topic_progress_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      xp_log: {
        Row: {
          amount: number
          created_at: string
          description: string | null
          id: number
          user_id: string | null
        }
        Insert: {
          amount: number
          created_at?: string
          description?: string | null
          id?: never
          user_id?: string | null
        }
        Update: {
          amount?: number
          created_at?: string
          description?: string | null
          id?: never
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "xp_log_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      award_xp: {
        Args: { p_amount: number; p_description: string; p_user_id: string }
        Returns: undefined
      }
      award_xp_for_test: {
        Args: { p_test_type: string; p_topic_id: string; p_user_id: string }
        Returns: number
      }
      delete_user_account: { Args: never; Returns: undefined }
      generate_referral_code: { Args: never; Returns: string }
      get_average_test_score: { Args: { p_user_id: string }; Returns: number }
      get_daily_activity_for_week:
        | {
            Args: { p_user_id: string; p_week_offset: number }
            Returns: {
              hours: number
              name: string
            }[]
          }
        | {
            Args: { p_start_date: string; p_user_id: string }
            Returns: {
              day: string
              total_hours: number
            }[]
          }
      get_daily_activity_score_percent: {
        Args: { p_user_id: string; p_week_offset?: number }
        Returns: {
          name: string
          score: number
        }[]
      }
      get_leaderboard: {
        Args: { university_filter?: string }
        Returns: {
          avatar_url: string
          full_name: string
          rank: number
          university: string
          user_id: string
          username: string
          xp: number
        }[]
      }
      get_performance_metrics: {
        Args: { p_user_id: string }
        Returns: {
          avg_time_per_question: string
          coding_accuracy: number
          theory_accuracy: number
        }[]
      }
      get_random_questions: {
        Args: {
          difficulties: string[]
          limit_count: number
          question_type_filter: string
          topic_ids: string[]
        }
        Returns: {
          code_stub: string | null
          correct_answer: string | null
          created_at: string | null
          difficulty: Database["public"]["Enums"]["difficulty_level"]
          explanation: string | null
          id: string
          language_id: string | null
          options: Json | null
          question_text: string
          question_type: Database["public"]["Enums"]["question_type"]
          solution: string | null
          test_cases: Json | null
          topic_id: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "questions"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_score_trend: {
        Args: { p_user_id: string }
        Returns: {
          score: number
          week: string
        }[]
      }
      get_test_questions: {
        Args: {
          p_test_type: Database["public"]["Enums"]["test_type"]
          p_topic_id: string
        }
        Returns: {
          code_stub: string | null
          correct_answer: string | null
          created_at: string | null
          difficulty: Database["public"]["Enums"]["difficulty_level"]
          explanation: string | null
          id: string
          language_id: string | null
          options: Json | null
          question_text: string
          question_type: Database["public"]["Enums"]["question_type"]
          solution: string | null
          test_cases: Json | null
          topic_id: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "questions"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_topic_performance: {
        Args: { p_user_id: string }
        Returns: {
          name: string
          score: number
        }[]
      }
      get_university_leaderboard: {
        Args: never
        Returns: {
          rank: number
          total_xp: number
          university: string
          user_count: number
        }[]
      }
      get_user_ranking_details: {
        Args: { p_user_id: string }
        Returns: {
          global_rank: number
          university_rank: number
          xp: number
        }[]
      }
      get_weekly_activity:
        | {
            Args: { p_user_id: string; p_week_offset?: number }
            Returns: {
              total_hours: number
              week_start: string
            }[]
          }
        | {
            Args: { p_user_id: string }
            Returns: {
              total_hours: number
              week_start: string
            }[]
          }
      increment_user_xp: {
        Args: {
          entity_id_in?: string
          event_type_in: string
          unique_event_id_in: string
          user_id_in: string
          xp_to_add: number
        }
        Returns: undefined
      }
      is_admin: { Args: never; Returns: boolean }
      log_user_activity: {
        Args: { p_duration_seconds: number; p_log_date: string }
        Returns: undefined
      }
      search_content: {
        Args: { search_term: string }
        Returns: {
          context: string
          id: string
          title: string
          type: string
        }[]
      }
      update_daily_progress_and_streak: {
        Args: { p_user_id: string }
        Returns: number
      }
    }
    Enums: {
      content_block_type:
        | "text"
        | "code"
        | "image"
        | "diagram"
        | "table"
        | "task"
      difficulty_level: "very easy" | "easy" | "medium" | "hard" | "god"
      learning_style_enum:
        | "step-by-step"
        | "quite-detailed"
        | "visual"
        | "in-depth"
        | "concise"
        | "hands-on"
      mastery_level:
        | "completed"
        | "bronze"
        | "silver"
        | "gold"
        | "advanced_completed"
      question_type: "theory" | "coding"
      test_level:
        | "assignment"
        | "basic"
        | "bronze"
        | "silver"
        | "gold"
        | "advanced"
      test_type: "basic" | "bronze" | "silver" | "gold" | "advanced"
      xp_event_type:
        | "daily_goal_completion"
        | "basic_test_pass"
        | "advanced_test_pass"
        | "referral_bonus"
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
      content_block_type: ["text", "code", "image", "diagram", "table", "task"],
      difficulty_level: ["very easy", "easy", "medium", "hard", "god"],
      learning_style_enum: [
        "step-by-step",
        "quite-detailed",
        "visual",
        "in-depth",
        "concise",
        "hands-on",
      ],
      mastery_level: [
        "completed",
        "bronze",
        "silver",
        "gold",
        "advanced_completed",
      ],
      question_type: ["theory", "coding"],
      test_level: [
        "assignment",
        "basic",
        "bronze",
        "silver",
        "gold",
        "advanced",
      ],
      test_type: ["basic", "bronze", "silver", "gold", "advanced"],
      xp_event_type: [
        "daily_goal_completion",
        "basic_test_pass",
        "advanced_test_pass",
        "referral_bonus",
      ],
    },
  },
} as const
