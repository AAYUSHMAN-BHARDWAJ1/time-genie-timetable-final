import type { Student, Faculty, Course, Room, TimetableEntry } from "./types"

// Mock database - In production, this would connect to a real database
export class EduAladdinDB {
  private static instance: EduAladdinDB
  private students: Student[] = []
  private faculty: Faculty[] = []
  private courses: Course[] = []
  private rooms: Room[] = []
  private timetable: TimetableEntry[] = []

  private constructor() {
    this.initializeMockData()
  }

  public static getInstance(): EduAladdinDB {
    if (!EduAladdinDB.instance) {
      EduAladdinDB.instance = new EduAladdinDB()
    }
    return EduAladdinDB.instance
  }

  private initializeMockData() {
    // Sample students
    this.students = [
      {
        student_id: "ST001",
        name: "Rahul Sharma",
        program: "FYUP",
        semester: 3,
        academic_year: "2024-25",
        major: "Computer Science",
        minor: "Business Analytics",
        skill_courses: ["Python Programming", "Digital Marketing"],
        value_added_courses: ["Communication Skills", "Ethics"],
        enrolled_credits: 20,
        has_internship: false,
        has_teaching_practice: false,
        has_field_work: false,
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        student_id: "ST002",
        name: "Priya Patel",
        program: "FYUP",
        semester: 2,
        academic_year: "2024-25",
        major: "Computer Applications",
        minor: "Data Science",
        skill_courses: ["Web Development", "UI/UX Design"],
        value_added_courses: ["Leadership Skills"],
        enrolled_credits: 18,
        has_internship: false,
        has_teaching_practice: false,
        has_field_work: false,
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        student_id: "ST003",
        name: "Ananya Singh",
        program: "B.Ed",
        semester: 5,
        academic_year: "2024-25",
        major: "Teacher Education",
        skill_courses: ["Pedagogy"],
        value_added_courses: ["Inclusive Education"],
        enrolled_credits: 22,
        has_internship: true,
        has_teaching_practice: true,
        has_field_work: false,
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        student_id: "ST004",
        name: "Vikram Iyer",
        program: "M.Ed",
        semester: 3,
        academic_year: "2024-25",
        major: "Educational Research",
        skill_courses: ["Quantitative Methods"],
        value_added_courses: ["Research Ethics"],
        enrolled_credits: 20,
        has_internship: true,
        has_teaching_practice: true,
        has_field_work: true,
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        student_id: "ST005",
        name: "Neha Gupta",
        program: "FYUP",
        semester: 1,
        academic_year: "2024-25",
        major: "Mathematics",
        minor: "Economics",
        skill_courses: ["Python"],
        value_added_courses: ["Critical Thinking"],
        enrolled_credits: 20,
        has_internship: false,
        has_teaching_practice: false,
        has_field_work: false,
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        student_id: "ST006",
        name: "Arjun Mehta",
        program: "ITEP",
        semester: 7,
        academic_year: "2024-25",
        major: "Integrated Teacher Education",
        skill_courses: ["Classroom Management"],
        value_added_courses: ["Counselling"],
        enrolled_credits: 23,
        has_internship: true,
        has_teaching_practice: true,
        has_field_work: true,
        created_at: new Date(),
        updated_at: new Date(),
      },
    ]

    // Sample faculty
    this.faculty = [
      {
        faculty_id: "FAC001",
        name: "Dr. Amit Kumar",
        department: "Computer Science",
        subjects: ["Data Structures", "Algorithms", "Database Systems"],
        expertise_tags: ["Programming", "Database", "Theory"],
        max_weekly_hours: 18,
        available_slots: [
          { day: "Monday", start_time: "09:00", end_time: "17:00", duration: 480 },
          { day: "Tuesday", start_time: "09:00", end_time: "17:00", duration: 480 },
          { day: "Wednesday", start_time: "09:00", end_time: "17:00", duration: 480 },
        ],
        preferred_mode: "all",
        created_at: new Date(),
        updated_at: new Date(),
      },
    ]

    // Sample courses
    this.courses = [
      {
        course_code: "CS301",
        title: "Data Structures and Algorithms",
        credits: 4,
        theory_credits: 3,
        practical_credits: 1,
        category: "Major",
        duration_hours_per_week: 4,
        preferred_room_type: "classroom",
        max_class_size: 60,
        prerequisites: ["CS201"],
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        course_code: "BA201",
        title: "Business Analytics Fundamentals",
        credits: 3,
        theory_credits: 2,
        practical_credits: 1,
        category: "Minor",
        duration_hours_per_week: 3,
        preferred_room_type: "lab",
        max_class_size: 30,
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        course_code: "BED501",
        title: "Teaching Practice",
        credits: 4,
        theory_credits: 0,
        practical_credits: 4,
        category: "Ability Enhancement",
        duration_hours_per_week: 4,
        preferred_room_type: "seminar",
        max_class_size: 25,
        is_teaching_practice: true,
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        course_code: "MED301",
        title: "Field Work in Education",
        credits: 2,
        theory_credits: 0,
        practical_credits: 2,
        category: "Ability Enhancement",
        duration_hours_per_week: 2,
        preferred_room_type: "seminar",
        max_class_size: 20,
        is_field_work: true,
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        course_code: "FYUP101",
        title: "Foundations of Multidisciplinary Studies",
        credits: 3,
        theory_credits: 3,
        practical_credits: 0,
        category: "Major",
        duration_hours_per_week: 3,
        preferred_room_type: "classroom",
        max_class_size: 80,
        created_at: new Date(),
        updated_at: new Date(),
      },
    ]

    // Sample rooms
    this.rooms = [
      {
        room_id: "R101",
        name: "Computer Lab 1",
        capacity: 30,
        type: "lab",
        resources: ["Computers", "Projector", "Whiteboard", "AC"],
        available_slots: [
          { day: "Monday", start_time: "09:00", end_time: "17:00", duration: 480 },
          { day: "Tuesday", start_time: "09:00", end_time: "17:00", duration: 480 },
        ],
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        room_id: "R201",
        name: "Lecture Hall A",
        capacity: 80,
        type: "classroom",
        resources: ["Projector", "Audio System", "Whiteboard"],
        available_slots: [
          { day: "Monday", start_time: "09:00", end_time: "17:00", duration: 480 },
          { day: "Wednesday", start_time: "09:00", end_time: "17:00", duration: 480 },
        ],
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        room_id: "R301",
        name: "Seminar Hall 1",
        capacity: 40,
        type: "seminar",
        resources: ["Projector", "Podium"],
        available_slots: [
          { day: "Thursday", start_time: "09:00", end_time: "17:00", duration: 480 },
          { day: "Friday", start_time: "09:00", end_time: "17:00", duration: 480 },
        ],
        created_at: new Date(),
        updated_at: new Date(),
      },
    ]
  }

  // CRUD operations
  public getStudents(): Student[] {
    return this.students
  }

  public getFaculty(): Faculty[] {
    return this.faculty
  }

  public getCourses(): Course[] {
    return this.courses
  }

  public getRooms(): Room[] {
    return this.rooms
  }

  public getTimetable(): TimetableEntry[] {
    return this.timetable
  }

  public addStudent(student: Student): void {
    this.students.push(student)
  }

  public addFaculty(faculty: Faculty): void {
    this.faculty.push(faculty)
  }

  public addCourse(course: Course): void {
    this.courses.push(course)
  }

  public addRoom(room: Room): void {
    this.rooms.push(room)
  }

  public addTimetableEntry(entry: TimetableEntry): void {
    this.timetable.push(entry)
  }

  public setTimetable(entries: TimetableEntry[]): void {
    this.timetable = [...entries]
  }

  // Query methods
  public getStudentsByProgram(program: string): Student[] {
    return this.students.filter((s) => s.program === program)
  }

  public getFacultyByDepartment(department: string): Faculty[] {
    return this.faculty.filter((f) => f.department === department)
  }

  public getCoursesByCategory(category: string): Course[] {
    return this.courses.filter((c) => c.category === category)
  }

  public getRoomsByType(type: string): Room[] {
    return this.rooms.filter((r) => r.type === type)
  }
}
