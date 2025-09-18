import { NEP2020RulesEngine } from "./nep-rules-engine"
import { EduAladdinDB } from "./database"
import type { Student, Course, NEPCompliance } from "./types"

export class ComplianceChecker {
  private rulesEngine: NEP2020RulesEngine
  private database: EduAladdinDB

  constructor() {
    this.rulesEngine = NEP2020RulesEngine.getInstance()
    this.database = EduAladdinDB.getInstance()
  }

  /**
   * Performs comprehensive compliance check for a student
   */
  public async checkStudentCompliance(studentId: string): Promise<NEPCompliance> {
    const students = this.database.getStudents()
    const student = students.find((s) => s.student_id === studentId)

    if (!student) {
      throw new Error(`Student with ID ${studentId} not found`)
    }

    // Get enrolled courses for the student
    const enrolledCourses = this.getStudentEnrolledCourses(student)

    // Validate compliance using NEP rules engine
    const compliance = this.rulesEngine.validateStudentCompliance(student, enrolledCourses)

    return compliance
  }

  /**
   * Checks compliance for all students in a program/semester
   */
  public async checkBatchCompliance(program: string, semester: number): Promise<Map<string, NEPCompliance>> {
    const students = this.database.getStudentsByProgram(program).filter((s) => s.semester === semester)

    const complianceMap = new Map<string, NEPCompliance>()

    for (const student of students) {
      try {
        const compliance = await this.checkStudentCompliance(student.student_id)
        complianceMap.set(student.student_id, compliance)
      } catch (error) {
        console.error(`Error checking compliance for student ${student.student_id}:`, error)
      }
    }

    return complianceMap
  }

  /**
   * Generates compliance report for institutional review
   */
  public generateComplianceReport(
    program: string,
    semester: number,
  ): {
    totalStudents: number
    compliantStudents: number
    complianceRate: number
    commonIssues: { issue: string; count: number }[]
    recommendations: string[]
  } {
    const students = this.database.getStudentsByProgram(program).filter((s) => s.semester === semester)

    let compliantCount = 0
    const issueFrequency = new Map<string, number>()

    students.forEach((student) => {
      const enrolledCourses = this.getStudentEnrolledCourses(student)
      const compliance = this.rulesEngine.validateStudentCompliance(student, enrolledCourses)

      if (compliance.is_compliant) {
        compliantCount++
      }

      compliance.compliance_issues.forEach((issue) => {
        issueFrequency.set(issue, (issueFrequency.get(issue) || 0) + 1)
      })
    })

    const commonIssues = Array.from(issueFrequency.entries())
      .map(([issue, count]) => ({ issue, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5)

    const recommendations = this.generateRecommendations(commonIssues)

    return {
      totalStudents: students.length,
      compliantStudents: compliantCount,
      complianceRate: (compliantCount / students.length) * 100,
      commonIssues,
      recommendations,
    }
  }

  /**
   * Validates timetable against NEP requirements
   */
  public validateTimetableCompliance(
    program: string,
    semester: number,
  ): {
    isCompliant: boolean
    issues: string[]
    suggestions: string[]
  } {
    const timetable = this.database
      .getTimetable()
      .filter((entry) => entry.program === program && entry.semester === semester)

    const courses = this.database.getCourses()
    const rooms = this.database.getRooms()
    const faculty = this.database.getFaculty()

    const conflicts = this.rulesEngine.validateSchedulingConstraints(courses, timetable, rooms, faculty)

    const issues = conflicts.map((conflict) => conflict.description)
    const suggestions = conflicts
      .filter((conflict) => conflict.suggested_resolution)
      .map((conflict) => conflict.suggested_resolution!)

    return {
      isCompliant: conflicts.length === 0,
      issues,
      suggestions,
    }
  }

  private getStudentEnrolledCourses(student: Student): Course[] {
    // In a real implementation, this would query the enrollment table
    // For now, we'll simulate based on student's major, minor, and skill courses
    const allCourses = this.database.getCourses()

    const enrolledCourses: Course[] = []

    // Add major courses
    const majorCourses = allCourses.filter(
      (course) => course.category === "Major" && course.title.toLowerCase().includes(student.major.toLowerCase()),
    )
    enrolledCourses.push(...majorCourses.slice(0, 3)) // Simulate 3 major courses

    // Add minor courses
    if (student.minor) {
      const minorCourses = allCourses.filter(
        (course) => course.category === "Minor" && course.title.toLowerCase().includes(student.minor.toLowerCase()),
      )
      enrolledCourses.push(...minorCourses.slice(0, 1)) // Simulate 1 minor course
    }

    // Add skill courses
    const skillCourses = allCourses.filter((course) => course.category === "Skill")
    enrolledCourses.push(...skillCourses.slice(0, 1)) // Simulate 1 skill course

    // Add value-added courses
    const valueAddedCourses = allCourses.filter((course) => course.category === "Value-Added")
    enrolledCourses.push(...valueAddedCourses.slice(0, 1)) // Simulate 1 value-added course

    return enrolledCourses
  }

  private generateRecommendations(commonIssues: { issue: string; count: number }[]): string[] {
    const recommendations: string[] = []

    commonIssues.forEach(({ issue, count }) => {
      if (issue.includes("Insufficient credits")) {
        recommendations.push("Consider offering additional elective courses to help students meet credit requirements")
      } else if (issue.includes("major credits")) {
        recommendations.push("Review major course offerings and ensure adequate availability")
      } else if (issue.includes("minor credits")) {
        recommendations.push("Expand minor course options and improve scheduling flexibility")
      } else if (issue.includes("skill enhancement")) {
        recommendations.push("Increase skill enhancement course offerings and promote enrollment")
      } else if (issue.includes("value-added")) {
        recommendations.push("Develop more value-added courses aligned with industry needs")
      } else if (issue.includes("internship")) {
        recommendations.push("Strengthen industry partnerships for internship opportunities")
      } else if (issue.includes("project")) {
        recommendations.push("Implement structured project-based learning from earlier semesters")
      }
    })

    // Remove duplicates
    return Array.from(new Set(recommendations))
  }
}
