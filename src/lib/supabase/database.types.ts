import type {
  AttendanceBadge,
  AttendanceStatus,
  SessionChoice,
} from "@/types/wedding";

export interface Database {
  public: {
    Tables: {
      rsvps: {
        Row: {
          id: string;
          guest_name: string;
          attendance_status: AttendanceStatus;
          pax_count: number;
          session_choice: SessionChoice;
          ip_hash: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          guest_name: string;
          attendance_status: AttendanceStatus;
          pax_count: number;
          session_choice: SessionChoice;
          ip_hash: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          guest_name?: string;
          attendance_status?: AttendanceStatus;
          pax_count?: number;
          session_choice?: SessionChoice;
          ip_hash?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      wishes: {
        Row: {
          id: string;
          rsvp_id: string | null;
          guest_name: string;
          message: string;
          attendance_badge: AttendanceBadge;
          is_visible: boolean;
          client_mutation_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          rsvp_id?: string | null;
          guest_name: string;
          message: string;
          attendance_badge?: AttendanceBadge;
          is_visible?: boolean;
          client_mutation_id?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          rsvp_id?: string | null;
          guest_name?: string;
          message?: string;
          attendance_badge?: AttendanceBadge;
          is_visible?: boolean;
          client_mutation_id?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "wishes_rsvp_id_fkey";
            columns: ["rsvp_id"];
            isOneToOne: false;
            referencedRelation: "rsvps";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
  };
}
