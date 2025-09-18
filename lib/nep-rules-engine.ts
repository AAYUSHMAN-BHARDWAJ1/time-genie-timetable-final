import type { Student, Course, NEPCompliance, ScheduleConflict } from "./types"

export interface NEPRules {
  // Credit requirements per semester
  MIN_CREDITS_PER_SEMESTER: number
  MAX_CREDITS_PER_SEMESTER: number

  // Major/Minor distribution
  MIN_MAJOR_CREDITS_PERCENTAGE: number
  MIN_MINOR_CREDITS_PER_SEMESTER: number

  // Skill and Value-added requirements
  MIN_SKILL_CREDITS_PER_SEMESTER: number
  MIN_VALUE_ADDED_CREDITS_PER_SEMESTER: number

  // Project and internship requirements
  PROJECT_REQUIRED_FROM_SEMESTER: number
  INTERNSHIP_REQUIRED_FROM_SEMESTER: number
  MIN_INTERNSHIP_CREDITS: number

  // Academic flexibility
  FLEXIBLE_EXIT_SEMESTERS: number[]
  MAX_THEORY_PRACTICAL_RATIO: number
}

export class NEP2020RulesEngine {
  private static instance: NEP2020RulesEngine
  private rules: NEPRules

  private constructor() {
    this.rules = {
      MIN_CREDITS_PER_SEMESTER: 18,
      MAX_CREDITS_PER_SEMESTER: 24,
      MIN_MAJOR_CREDITS_PERCENTAGE: 60, // 60% of total credits should be from major
      MIN_MINOR_CREDITS_PER_SEMESTER: 2,
      MIN_SKILL_CREDITS_PER_SEMESTER: 2,
      MIN_VALUE_ADDED_CREDITS_PER_SEMESTER: 2,
      PROJECT_REQUIRED_FROM_SEMESTER: 6,
      INTERNSHIP_REQUIRED_FROM_SEMESTER: 7,
      MIN_INTERNSHIP_CREDITS: 4,
      FLEXIBLE_EXIT_SEMESTERS: [2, 4, 6, 8], // After 1st, 2nd, 3rd, and 4th year
      MAX_THEORY_PRACTICAL_RATIO: 3, // Max 3:1 theory to practical ratio
    }
  }

  public static getInstance(): NEP2020RulesEngine {
    if (!NEP2020RulesEngine.instance) {
      NEP2020RulesEngine.instance = new NEP2020RulesEngine()
    }
    return NEP2020RulesEngine.instance
  }

  /**
   * Validates if a student's course selection complies with NEP 2020 guidelines
   */
  public validateStudentCompliance(student: Student, enrolledCourses: Course[]): NEPCompliance {
    const compliance: NEPCompliance = {
      total_credits: 0,
      major_credits: 0,
      minor_credits: 0,
      skill_credits: 0,
      value_added_credits: 0,
      project_credits: 0,
      internship_credits: 0,
      is_compliant: true,
      compliance_issues: [],
    }

    // Calculate credits by category
    enrolledCourses.forEach((course) => {
      compliance.total_credits += course.credits

      switch (course.category) {
        case "Major":
          compliance.major_credits += course.credits
          break
        case "Minor":
          compliance.minor_credits += course.credits
          break
        case "Skill":
          compliance.skill_credits += course.credits
          break
        case "Value-Added":
          compliance.value_added_credits += course.credits
          break
        case "Ability Enhancement":
          compliance.value_added_credits += course.credits
          break
      }
    })

    // Add internship/teaching practice/field work credits if applicable
    if (student.has_internship) {
      compliance.internship_credits = this.rules.MIN_INTERNSHIP_CREDITS
      compliance.total_credits += compliance.internship_credits
    }
    if (student.has_teaching_practice) {
      compliance.project_credits += 2
      compliance.total_credits += 2
    }
    if (student.has_field_work) {
      compliance.project_credits += 2
      compliance.total_credits += 2
    }

    // Validate against NEP rules
    this.validateCreditRequirements(student, compliance)
    this.validateMajorMinorDistribution(student, compliance)
    this.validateSkillValueAddedRequirements(student, compliance)
    this.validateProjectInternshipRequirements(student, compliance)
    this.validateTheoryPracticalBalance(enrolledCourses, compliance)

    // Set overall compliance status
    compliance.is_compliant = compliance.compliance_issues.length === 0

    return compliance
  }

  private validateCreditRequirements(student: Student, compliance: NEPCompliance): void {
    if (compliance.total_credits < this.rules.MIN_CREDITS_PER_SEMESTER) {
      compliance.compliance_issues.push(
        `Insufficient credits: ${compliance.total_credits}/${this.rules.MIN_CREDITS_PER_SEMESTER} minimum required`,
      )
    }

    if (compliance.total_credits > this.rules.MAX_CREDITS_PER_SEMESTER) {
      compliance.compliance_issues.push(
        `Excessive credits: ${compliance.total_credits}/${this.rules.MAX_CREDITS_PER_SEMESTER} maximum allowed`,
      )
    }
  }

  private validateMajorMinorDistribution(student: Student, compliance: NEPCompliance): void {
    const majorPercentage = (compliance.major_credits / compliance.total_credits) * 100

    if (majorPercentage < this.rules.MIN_MAJOR_CREDITS_PERCENTAGE) {
      compliance.compliance_issues.push(
        `Insufficient major credits: ${majorPercentage.toFixed(1)}% (minimum ${this.rules.MIN_MAJOR_CREDITS_PERCENTAGE}% required)`,
      )
    }

    if (compliance.minor_credits < this.rules.MIN_MINOR_CREDITS_PER_SEMESTER) {
      compliance.compliance_issues.push(
        `Insufficient minor credits: ${compliance.minor_credits}/${this.rules.MIN_MINOR_CREDITS_PER_SEMESTER} minimum required`,
      )
    }
  }

  private validateSkillValueAddedRequirements(student: Student, compliance: NEPCompliance): void {
    if (compliance.skill_credits < this.rules.MIN_SKILL_CREDITS_PER_SEMESTER) {
      compliance.compliance_issues.push(
        `Insufficient skill enhancement credits: ${compliance.skill_credits}/${this.rules.MIN_SKILL_CREDITS_PER_SEMESTER} minimum required`,
      )
    }

    if (compliance.value_added_credits < this.rules.MIN_VALUE_ADDED_CREDITS_PER_SEMESTER) {
      compliance.compliance_issues.push(
        `Insufficient value-added credits: ${compliance.value_added_credits}/${this.rules.MIN_VALUE_ADDED_CREDITS_PER_SEMESTER} minimum required`,
      )
    }
  }

  private validateProjectInternshipRequirements(student: Student, compliance: NEPCompliance): void {
    if (student.semester >= this.rules.PROJECT_REQUIRED_FROM_SEMESTER && compliance.project_credits === 0) {
      compliance.compliance_issues.push(
        `Project work required from semester ${this.rules.PROJECT_REQUIRED_FROM_SEMESTER}`,
      )
    }

    if (student.semester >= this.rules.INTERNSHIP_REQUIRED_FROM_SEMESTER && !student.has_internship) {
      compliance.compliance_issues.push(
        `Internship required from semester ${this.rules.INTERNSHIP_REQUIRED_FROM_SEMESTER}`,
      )
    }

    if (student.has_internship && compliance.internship_credits < this.rules.MIN_INTERNSHIP_CREDITS) {
      compliance.compliance_issues.push(
        `Insufficient internship credits: ${compliance.internship_credits}/${this.rules.MIN_INTERNSHIP_CREDITS} minimum required`,
      )
    }
  }

  private validateTheoryPracticalBalance(courses: Course[], compliance: NEPCompliance): void {
    let totalTheoryCredits = 0
    let totalPracticalCredits = 0

    courses.forEach((course) => {
      totalTheoryCredits += course.theory_credits
      totalPracticalCredits += course.practical_credits
    })

    if (totalPracticalCredits > 0) {
      const ratio = totalTheoryCredits / totalPracticalCredits
      if (ratio > this.rules.MAX_THEORY_PRACTICAL_RATIO) {
        compliance.compliance_issues.push(
          `Theory-practical ratio too high: ${ratio.toFixed(1)}:1 (maximum ${this.rules.MAX_THEORY_PRACTICAL_RATIO}:1 recommended)`,
        )
      }
    }
  }

  /**
   * Validates timetable scheduling constraints
   */
  public validateSchedulingConstraints(
    courses: Course[],
    timeSlots: any[],
    rooms: any[],
    faculty: any[],
  ): ScheduleConflict[] {
    const conflicts: ScheduleConflict[] = []

    // Check for room conflicts
    conflicts.push(...this.checkRoomConflicts(timeSlots, rooms))

    // Check for faculty conflicts
    conflicts.push(...this.checkFacultyConflicts(timeSlots, faculty))

    // Check for course scheduling requirements
    conflicts.push(...this.checkCourseRequirements(courses, timeSlots, rooms))

    // Check for NEP-specific constraints
    conflicts.push(...this.checkNEPConstraints(courses, timeSlots))

    return conflicts
  }

  private checkRoomConflicts(timeSlots: any[], rooms: any[]): ScheduleConflict[] {
    const conflicts: ScheduleConflict[] = []
    const roomSchedule = new Map<string, Set<string>>()

    timeSlots.forEach((slot) => {
      const timeKey = `${slot.day}-${slot.start_time}-${slot.end_time}`

      if (!roomSchedule.has(slot.room_id)) {
        roomSchedule.set(slot.room_id, new Set())
      }

      const roomTimes = roomSchedule.get(slot.room_id)!
      if (roomTimes.has(timeKey)) {
        conflicts.push({
          type: "room",
          description: `Room ${slot.room_id} double-booked for ${timeKey}`,
          affected_entries: [slot.timetable_id],
          severity: "high",
          suggested_resolution: "Assign different room or change time slot",
        })
      } else {
        roomTimes.add(timeKey)
      }
    })

    return conflicts
  }

  private checkFacultyConflicts(timeSlots: any[], faculty: any[]): ScheduleConflict[] {
    const conflicts: ScheduleConflict[] = []
    const facultySchedule = new Map<string, Set<string>>()

    timeSlots.forEach((slot) => {
      const timeKey = `${slot.day}-${slot.start_time}-${slot.end_time}`

      if (!facultySchedule.has(slot.faculty_id)) {
        facultySchedule.set(slot.faculty_id, new Set())
      }

      const facultyTimes = facultySchedule.get(slot.faculty_id)!
      if (facultyTimes.has(timeKey)) {
        conflicts.push({
          type: "faculty",
          description: `Faculty ${slot.faculty_id} double-booked for ${timeKey}`,
          affected_entries: [slot.timetable_id],
          severity: "high",
          suggested_resolution: "Assign different faculty or change time slot",
        })
      } else {
        facultyTimes.add(timeKey)
      }
    })

    return conflicts
  }

  private checkCourseRequirements(courses: Course[], timeSlots: any[], rooms: any[]): ScheduleConflict[] {
    const conflicts: ScheduleConflict[] = []

    courses.forEach((course) => {
      const courseSlots = timeSlots.filter((slot) => slot.course_code === course.course_code)

      // Check if practical courses are assigned to appropriate rooms
      if (course.practical_credits > 0) {
        const practicalSlots = courseSlots.filter((slot) => slot.session_type === "practical")
        practicalSlots.forEach((slot) => {
          const room = rooms.find((r) => r.room_id === slot.room_id)
          if (room && room.type !== "lab" && course.preferred_room_type === "lab") {
            conflicts.push({
              type: "resource",
              description: `Practical session for ${course.course_code} assigned to non-lab room ${room.room_id}`,
              affected_entries: [slot.timetable_id],
              severity: "medium",
              suggested_resolution: "Assign to a lab room",
            })
          }
        })
      }

      // Check room capacity vs class size
      courseSlots.forEach((slot) => {
        const room = rooms.find((r) => r.room_id === slot.room_id)
        if (room && room.capacity < course.max_class_size) {
          conflicts.push({
            type: "resource",
            description: `Room ${room.room_id} capacity (${room.capacity}) insufficient for course ${course.course_code} (${course.max_class_size} students)`,
            affected_entries: [slot.timetable_id],
            severity: "high",
            suggested_resolution: "Assign to a larger room",
          })
        }
      })
    })

    return conflicts
  }

  private checkNEPConstraints(courses: Course[], timeSlots: any[]): ScheduleConflict[] {
    const conflicts: ScheduleConflict[] = []

    // Check for balanced distribution of major/minor courses throughout the week
    const dailyDistribution = new Map<string, { major: number; minor: number; skill: number }>()

    timeSlots.forEach((slot) => {
      const course = courses.find((c) => c.course_code === slot.course_code)
      if (course) {
        if (!dailyDistribution.has(slot.day)) {
          dailyDistribution.set(slot.day, { major: 0, minor: 0, skill: 0 })
        }

        const dayStats = dailyDistribution.get(slot.day)!
        switch (course.category) {
          case "Major":
            dayStats.major++
            break
          case "Minor":
            dayStats.minor++
            break
          case "Skill":
          case "Value-Added":
            dayStats.skill++
            break
        }
      }
    })

    // Check for days with only one type of course (poor distribution)
    dailyDistribution.forEach((stats, day) => {
      const totalCourses = stats.major + stats.minor + stats.skill
      if (totalCourses > 2 && (stats.major === totalCourses || stats.minor === totalCourses)) {
        conflicts.push({
          type: "resource",
          description: `Poor course distribution on ${day}: only ${stats.major > 0 ? "major" : "minor"} courses scheduled`,
          affected_entries: [],
          severity: "low",
          suggested_resolution: "Redistribute courses across different days for better balance",
        })
      }
    })

    return conflicts
  }

  /**
   * Suggests course combinations that comply with NEP 2020
   */
  public suggestCompliantCourses(student: Student, availableCourses: Course[], targetCredits = 20): Course[] {
    const suggestions: Course[] = []
    let currentCredits = 0

    // Prioritize major courses (60% of credits)
    const majorCreditsTarget = Math.floor(targetCredits * 0.6)
    const majorCourses = availableCourses.filter((c) => c.category === "Major" && c.title.includes(student.major))

    for (const course of majorCourses) {
      if (currentCredits + course.credits <= majorCreditsTarget) {
        suggestions.push(course)
        currentCredits += course.credits
      }
    }

    // Add minor courses
    const minorCourses = availableCourses.filter(
      (c) => c.category === "Minor" && student.minor && c.title.includes(student.minor),
    )

    for (const course of minorCourses) {
      if (
        currentCredits + course.credits <= targetCredits &&
        suggestions.filter((s) => s.category === "Minor").length < 2
      ) {
        suggestions.push(course)
        currentCredits += course.credits
      }
    }

    // Add skill enhancement courses
    const skillCourses = availableCourses.filter((c) => c.category === "Skill")
    for (const course of skillCourses) {
      if (
        currentCredits + course.credits <= targetCredits &&
        suggestions.filter((s) => s.category === "Skill").length < 1
      ) {
        suggestions.push(course)
        currentCredits += course.credits
      }
    }

    // Add value-added courses
    const valueAddedCourses = availableCourses.filter((c) => c.category === "Value-Added")
    for (const course of valueAddedCourses) {
      if (
        currentCredits + course.credits <= targetCredits &&
        suggestions.filter((s) => s.category === "Value-Added").length < 1
      ) {
        suggestions.push(course)
        currentCredits += course.credits
      }
    }

    return suggestions
  }

  /**
   * Gets NEP 2020 rules for reference
   */
  public getRules(): NEPRules {
    return { ...this.rules }
  }

  /**
   * Updates NEP rules (for institutional customization)
   */
  public updateRules(newRules: Partial<NEPRules>): void {
    this.rules = { ...this.rules, ...newRules }
  }
}
