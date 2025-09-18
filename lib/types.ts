export interface Student {
  student_id: string
  name: string
  program: "B.Ed" | "M.Ed" | "FYUP" | "ITEP"
  semester: number
  academic_year: string
  major: string
  minor?: string
  skill_courses: string[]
  value_added_courses: string[]
  enrolled_credits: number
  has_internship: boolean
  has_teaching_practice?: boolean
  has_field_work?: boolean
  created_at: Date
  updated_at: Date
}

export interface Faculty {
  faculty_id: string
  name: string
  department: string
  subjects: string[]
  expertise_tags: string[]
  max_weekly_hours: number
  available_slots: TimeSlot[]
  preferred_mode: "theory" | "lab" | "project" | "all"
  created_at: Date
  updated_at: Date
}

export interface Course {
  course_code: string
  title: string
  credits: number
  theory_credits: number
  practical_credits: number
  category: "Major" | "Minor" | "Skill" | "Value-Added" | "Ability Enhancement"
  duration_hours_per_week: number
  preferred_room_type: "classroom" | "lab" | "seminar" | "auditorium"
  max_class_size: number
  prerequisites?: string[]
  is_internship?: boolean
  is_teaching_practice?: boolean
  is_field_work?: boolean
  created_at: Date
  updated_at: Date
}

export interface Room {
  room_id: string
  name: string
  capacity: number
  type: "classroom" | "lab" | "seminar" | "auditorium"
  resources: string[]
  available_slots: TimeSlot[]
  created_at: Date
  updated_at: Date
}

export interface TimeSlot {
  day: "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday"
  start_time: string // HH:MM format
  end_time: string // HH:MM format
  duration: number // in minutes
}

export interface TimetableEntry {
  timetable_id: string
  course_code: string
  faculty_id: string
  room_id: string
  time_slot: TimeSlot
  batch_id: string
  semester: number
  program: string
  session_type: "theory" | "practical" | "tutorial"
  created_at: Date
  updated_at: Date
}

export interface NEPCompliance {
  total_credits: number
  major_credits: number
  minor_credits: number
  skill_credits: number
  value_added_credits: number
  project_credits: number
  internship_credits: number
  is_compliant: boolean
  compliance_issues: string[]
}

export interface ScheduleConflict {
  type: "room" | "faculty" | "student" | "resource"
  description: string
  affected_entries: string[]
  severity: "high" | "medium" | "low"
  suggested_resolution?: string
}

export interface TimetableGeneration {
  generation_id: string
  program: string
  semester: number
  academic_year: string
  status: "pending" | "generating" | "completed" | "failed"
  conflicts: ScheduleConflict[]
  nep_compliance: NEPCompliance
  generated_at: Date
  parameters: {
    optimize_for: "minimal_gaps" | "faculty_preference" | "room_utilization"
    allow_saturday: boolean
    max_daily_hours: number
    break_duration: number
  }
}
