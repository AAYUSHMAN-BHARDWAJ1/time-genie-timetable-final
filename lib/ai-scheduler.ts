import { NEP2020RulesEngine } from "./nep-rules-engine"
import { EduAladdinDB } from "./database"
import type { Student, Faculty, Course, Room, TimetableEntry, ScheduleConflict } from "./types"

export interface SchedulingParameters {
  optimize_for: "minimal_gaps" | "faculty_preference" | "room_utilization"
  allow_saturday: boolean
  max_daily_hours: number
  break_duration: number
  consecutive_lab_hours: boolean
  prefer_morning_theory: boolean
}

export interface SchedulingResult {
  success: boolean
  timetable: TimetableEntry[]
  conflicts: ScheduleConflict[]
  optimization_score: number
  generation_time: number
  iterations: number
}

export class AIScheduler {
  private rulesEngine: NEP2020RulesEngine
  private database: EduAladdinDB
  private readonly TIME_SLOTS = [
    "09:00-10:00",
    "10:00-11:00",
    "11:00-12:00",
    "12:00-13:00",
    "13:00-14:00", // Lunch break typically
    "14:00-15:00",
    "15:00-16:00",
    "16:00-17:00",
  ]
  private readonly WORKING_DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]

  constructor() {
    this.rulesEngine = NEP2020RulesEngine.getInstance()
    this.database = EduAladdinDB.getInstance()
  }

  /**
   * Main AI scheduling function using genetic algorithm approach
   */
  public async generateTimetable(
    program: string,
    semester: number,
    academicYear: string,
    parameters: SchedulingParameters,
  ): Promise<SchedulingResult> {
    const startTime = Date.now()

    try {
      // Get required data
      const students = this.database.getStudentsByProgram(program).filter((s) => s.semester === semester)
      const courses = this.getRequiredCourses(students)
      const faculty = this.database.getFaculty()
      const rooms = this.database.getRooms()

      // Initialize population for genetic algorithm
      const populationSize = 50
      const maxGenerations = 100
      let population = this.initializePopulation(courses, faculty, rooms, parameters, populationSize)

      let bestSolution: TimetableEntry[] = []
      let bestScore = Number.NEGATIVE_INFINITY
      let iterations = 0

      // Genetic algorithm main loop
      for (let generation = 0; generation < maxGenerations; generation++) {
        iterations++

        // Evaluate fitness for each individual
        const evaluatedPopulation = population.map((individual) => ({
          timetable: individual,
          score: this.evaluateFitness(individual, courses, faculty, rooms, parameters),
        }))

        // Find best solution in current generation
        const currentBest = evaluatedPopulation.reduce((best, current) => (current.score > best.score ? current : best))

        if (currentBest.score > bestScore) {
          bestScore = currentBest.score
          bestSolution = [...currentBest.timetable]
        }

        // Early termination if perfect solution found
        if (bestScore >= 100) break

        // Selection, crossover, and mutation
        population = this.evolvePopulation(evaluatedPopulation, parameters)
      }

      // Validate final solution
      const conflicts = this.rulesEngine.validateSchedulingConstraints(courses, bestSolution, rooms, faculty)

      const result: SchedulingResult = {
        success: conflicts.filter((c) => c.severity === "high").length === 0,
        timetable: bestSolution,
        conflicts,
        optimization_score: bestScore,
        generation_time: Date.now() - startTime,
        iterations,
      }

      return result
    } catch (error) {
      console.error("Error in AI scheduling:", error)
      return {
        success: false,
        timetable: [],
        conflicts: [
          {
            type: "resource",
            description: `Scheduling failed: ${error instanceof Error ? error.message : "Unknown error"}`,
            affected_entries: [],
            severity: "high",
          },
        ],
        optimization_score: 0,
        generation_time: Date.now() - startTime,
        iterations: 0,
      }
    }
  }

  /**
   * Initialize population for genetic algorithm
   */
  private initializePopulation(
    courses: Course[],
    faculty: Faculty[],
    rooms: Room[],
    parameters: SchedulingParameters,
    populationSize: number,
  ): TimetableEntry[][] {
    const population: TimetableEntry[][] = []

    for (let i = 0; i < populationSize; i++) {
      const individual = this.createRandomTimetable(courses, faculty, rooms, parameters)
      population.push(individual)
    }

    return population
  }

  /**
   * Create a random valid timetable
   */
  private createRandomTimetable(
    courses: Course[],
    faculty: Faculty[],
    rooms: Room[],
    parameters: SchedulingParameters,
  ): TimetableEntry[] {
    const timetable: TimetableEntry[] = []
    const usedSlots = new Set<string>()

    const workingDays = parameters.allow_saturday ? [...this.WORKING_DAYS, "Saturday"] : this.WORKING_DAYS

    for (const course of courses) {
      const sessionsNeeded = this.calculateSessionsNeeded(course)

      for (let session = 0; session < sessionsNeeded; session++) {
        const sessionType = this.determineSessionType(course, session)
        const suitableFaculty = this.findSuitableFaculty(course, faculty)
        const suitableRooms = this.findSuitableRooms(course, sessionType, rooms)

        if (suitableFaculty.length === 0 || suitableRooms.length === 0) continue

        // Try to find available slot
        let attempts = 0
        let scheduled = false

        while (attempts < 50 && !scheduled) {
          const randomDay = workingDays[Math.floor(Math.random() * workingDays.length)]
          const randomTimeSlot = this.TIME_SLOTS[Math.floor(Math.random() * this.TIME_SLOTS.length)]
          const randomFaculty = suitableFaculty[Math.floor(Math.random() * suitableFaculty.length)]
          const randomRoom = suitableRooms[Math.floor(Math.random() * suitableRooms.length)]

          const slotKey = `${randomDay}-${randomTimeSlot}-${randomRoom.room_id}-${randomFaculty.faculty_id}`

          if (!usedSlots.has(slotKey)) {
            const [startTime, endTime] = randomTimeSlot.split("-")

            const entry: TimetableEntry = {
              timetable_id: `TT_${course.course_code}_${session}_${Date.now()}_${Math.random()}`,
              course_code: course.course_code,
              faculty_id: randomFaculty.faculty_id,
              room_id: randomRoom.room_id,
              time_slot: {
                day: randomDay as any,
                start_time: startTime,
                end_time: endTime,
                duration: 60,
              },
              batch_id: `BATCH_${course.course_code}`,
              semester: 1, // This would be dynamic in real implementation
              program: "B.Ed", // This would be dynamic in real implementation
              session_type: sessionType,
              created_at: new Date(),
              updated_at: new Date(),
            }

            timetable.push(entry)
            usedSlots.add(slotKey)
            scheduled = true
          }

          attempts++
        }
      }
    }

    return timetable
  }

  /**
   * Evaluate fitness of a timetable solution
   */
  private evaluateFitness(
    timetable: TimetableEntry[],
    courses: Course[],
    faculty: Faculty[],
    rooms: Room[],
    parameters: SchedulingParameters,
  ): number {
    let score = 100 // Start with perfect score

    // Check for conflicts (major penalty)
    const conflicts = this.rulesEngine.validateSchedulingConstraints(courses, timetable, rooms, faculty)
    const highSeverityConflicts = conflicts.filter((c) => c.severity === "high").length
    const mediumSeverityConflicts = conflicts.filter((c) => c.severity === "medium").length

    score -= highSeverityConflicts * 20 // Heavy penalty for high severity
    score -= mediumSeverityConflicts * 5 // Medium penalty for medium severity

    // Optimization-specific scoring
    switch (parameters.optimize_for) {
      case "minimal_gaps":
        score += this.scoreMinimalGaps(timetable)
        break
      case "faculty_preference":
        score += this.scoreFacultyPreference(timetable, faculty)
        break
      case "room_utilization":
        score += this.scoreRoomUtilization(timetable, rooms)
        break
    }

    // Bonus for good practices
    score += this.scoreBestPractices(timetable, parameters)

    return Math.max(0, score) // Ensure non-negative score
  }

  /**
   * Score based on minimal gaps in schedule
   */
  private scoreMinimalGaps(timetable: TimetableEntry[]): number {
    let gapPenalty = 0
    const dailySchedules = new Map<string, TimetableEntry[]>()

    // Group by day
    timetable.forEach((entry) => {
      const day = entry.time_slot.day
      if (!dailySchedules.has(day)) {
        dailySchedules.set(day, [])
      }
      dailySchedules.get(day)!.push(entry)
    })

    // Calculate gaps for each day
    dailySchedules.forEach((dayEntries) => {
      const sortedEntries = dayEntries.sort((a, b) => a.time_slot.start_time.localeCompare(b.time_slot.start_time))

      for (let i = 1; i < sortedEntries.length; i++) {
        const prevEnd = sortedEntries[i - 1].time_slot.end_time
        const currentStart = sortedEntries[i].time_slot.start_time

        // Calculate gap in minutes
        const gap = this.calculateTimeGap(prevEnd, currentStart)
        if (gap > 60) {
          // Penalty for gaps longer than 1 hour
          gapPenalty += (gap - 60) / 60 // 1 point penalty per extra hour
        }
      }
    })

    return Math.max(-10, -gapPenalty) // Cap penalty at -10
  }

  /**
   * Score based on faculty preferences
   */
  private scoreFacultyPreference(timetable: TimetableEntry[], faculty: Faculty[]): number {
    let preferenceScore = 0

    timetable.forEach((entry) => {
      const facultyMember = faculty.find((f) => f.faculty_id === entry.faculty_id)
      if (facultyMember) {
        // Check if scheduled time matches faculty availability
        const isAvailable = facultyMember.available_slots.some(
          (slot) =>
            slot.day === entry.time_slot.day &&
            slot.start_time <= entry.time_slot.start_time &&
            slot.end_time >= entry.time_slot.end_time,
        )

        if (isAvailable) {
          preferenceScore += 2
        } else {
          preferenceScore -= 5 // Heavy penalty for unavailable slots
        }
      }
    })

    return Math.min(10, preferenceScore) // Cap bonus at 10
  }

  /**
   * Score based on room utilization efficiency
   */
  private scoreRoomUtilization(timetable: TimetableEntry[], rooms: Room[]): number {
    const roomUsage = new Map<string, number>()

    timetable.forEach((entry) => {
      roomUsage.set(entry.room_id, (roomUsage.get(entry.room_id) || 0) + 1)
    })

    // Calculate utilization variance (lower is better)
    const usageCounts = Array.from(roomUsage.values())
    const avgUsage = usageCounts.reduce((sum, count) => sum + count, 0) / usageCounts.length
    const variance = usageCounts.reduce((sum, count) => sum + Math.pow(count - avgUsage, 2), 0) / usageCounts.length

    return Math.max(-5, -variance / 2) // Convert variance to score (lower variance = higher score)
  }

  /**
   * Score based on scheduling best practices
   */
  private scoreBestPractices(timetable: TimetableEntry[], parameters: SchedulingParameters): number {
    let practiceScore = 0

    // Bonus for theory classes in morning (if preferred)
    if (parameters.prefer_morning_theory) {
      const morningTheoryCount = timetable.filter(
        (entry) => entry.session_type === "theory" && entry.time_slot.start_time < "12:00",
      ).length

      practiceScore += morningTheoryCount * 0.5
    }

    // Bonus for consecutive lab sessions
    if (parameters.consecutive_lab_hours) {
      const consecutiveLabBonus = this.calculateConsecutiveLabBonus(timetable)
      practiceScore += consecutiveLabBonus
    }

    return Math.min(5, practiceScore) // Cap bonus at 5
  }

  /**
   * Evolve population using genetic algorithm operators
   */
  private evolvePopulation(
    evaluatedPopulation: { timetable: TimetableEntry[]; score: number }[],
    parameters: SchedulingParameters,
  ): TimetableEntry[][] {
    const newPopulation: TimetableEntry[][] = []
    const populationSize = evaluatedPopulation.length

    // Sort by fitness (descending)
    evaluatedPopulation.sort((a, b) => b.score - a.score)

    // Elitism: Keep top 20% of solutions
    const eliteCount = Math.floor(populationSize * 0.2)
    for (let i = 0; i < eliteCount; i++) {
      newPopulation.push([...evaluatedPopulation[i].timetable])
    }

    // Generate rest through crossover and mutation
    while (newPopulation.length < populationSize) {
      const parent1 = this.tournamentSelection(evaluatedPopulation)
      const parent2 = this.tournamentSelection(evaluatedPopulation)

      let offspring = this.crossover(parent1.timetable, parent2.timetable)
      offspring = this.mutate(offspring, parameters)

      newPopulation.push(offspring)
    }

    return newPopulation
  }

  /**
   * Tournament selection for genetic algorithm
   */
  private tournamentSelection(
    population: { timetable: TimetableEntry[]; score: number }[],
    tournamentSize = 3,
  ): { timetable: TimetableEntry[]; score: number } {
    const tournament: { timetable: TimetableEntry[]; score: number }[] = []

    for (let i = 0; i < tournamentSize; i++) {
      const randomIndex = Math.floor(Math.random() * population.length)
      tournament.push(population[randomIndex])
    }

    return tournament.reduce((best, current) => (current.score > best.score ? current : best))
  }

  /**
   * Crossover operation for genetic algorithm
   */
  private crossover(parent1: TimetableEntry[], parent2: TimetableEntry[]): TimetableEntry[] {
    const crossoverPoint = Math.floor(Math.random() * Math.min(parent1.length, parent2.length))

    const offspring = [...parent1.slice(0, crossoverPoint), ...parent2.slice(crossoverPoint)]

    // Remove duplicates and conflicts
    return this.removeDuplicatesAndConflicts(offspring)
  }

  /**
   * Mutation operation for genetic algorithm
   */
  private mutate(individual: TimetableEntry[], parameters: SchedulingParameters): TimetableEntry[] {
    const mutationRate = 0.1
    const mutated = [...individual]

    for (let i = 0; i < mutated.length; i++) {
      if (Math.random() < mutationRate) {
        // Randomly change time slot or room
        const workingDays = parameters.allow_saturday ? [...this.WORKING_DAYS, "Saturday"] : this.WORKING_DAYS

        const randomDay = workingDays[Math.floor(Math.random() * workingDays.length)]
        const randomTimeSlot = this.TIME_SLOTS[Math.floor(Math.random() * this.TIME_SLOTS.length)]
        const [startTime, endTime] = randomTimeSlot.split("-")

        mutated[i] = {
          ...mutated[i],
          time_slot: {
            ...mutated[i].time_slot,
            day: randomDay as any,
            start_time: startTime,
            end_time: endTime,
          },
        }
      }
    }

    return this.removeDuplicatesAndConflicts(mutated)
  }

  // Helper methods
  private getRequiredCourses(students: Student[]): Course[] {
    const allCourses = this.database.getCourses()
    const requiredCourses = new Set<string>()

    students.forEach((student) => {
      // Add major courses
      const majorCourses = allCourses.filter(
        (course) => course.category === "Major" && course.title.toLowerCase().includes(student.major.toLowerCase()),
      )
      majorCourses.forEach((course) => requiredCourses.add(course.course_code))

      // Add minor courses
      if (student.minor) {
        const minorCourses = allCourses.filter(
          (course) => course.category === "Minor" && course.title.toLowerCase().includes(student.minor!.toLowerCase()),
        )
        minorCourses.forEach((course) => requiredCourses.add(course.course_code))
      }

      // Add skill and value-added courses
      student.skill_courses.forEach((skillCourse) => {
        const course = allCourses.find((c) => c.title.toLowerCase().includes(skillCourse.toLowerCase()))
        if (course) requiredCourses.add(course.course_code)
      })
    })

    return allCourses.filter((course) => requiredCourses.has(course.course_code))
  }

  private calculateSessionsNeeded(course: Course): number {
    return course.duration_hours_per_week
  }

  private determineSessionType(course: Course, sessionIndex: number): "theory" | "practical" | "tutorial" {
    if (course.practical_credits > 0 && sessionIndex >= course.theory_credits) {
      return "practical"
    }
    return "theory"
  }

  private findSuitableFaculty(course: Course, faculty: Faculty[]): Faculty[] {
    return faculty.filter(
      (f) =>
        f.subjects.includes(course.title) ||
        f.subjects.some((subject) => course.title.toLowerCase().includes(subject.toLowerCase())),
    )
  }

  private findSuitableRooms(course: Course, sessionType: string, rooms: Room[]): Room[] {
    if (sessionType === "practical" || course.preferred_room_type === "lab") {
      return rooms.filter((r) => r.type === "lab" && r.capacity >= course.max_class_size)
    }
    return rooms.filter((r) => r.capacity >= course.max_class_size)
  }

  private calculateTimeGap(endTime: string, startTime: string): number {
    const [endHour, endMin] = endTime.split(":").map(Number)
    const [startHour, startMin] = startTime.split(":").map(Number)

    const endMinutes = endHour * 60 + endMin
    const startMinutes = startHour * 60 + startMin

    return startMinutes - endMinutes
  }

  private calculateConsecutiveLabBonus(timetable: TimetableEntry[]): number {
    let bonus = 0
    const labSessions = timetable.filter((entry) => entry.session_type === "practical")

    // Group by day and course
    const dailyLabSessions = new Map<string, TimetableEntry[]>()

    labSessions.forEach((session) => {
      const key = `${session.time_slot.day}-${session.course_code}`
      if (!dailyLabSessions.has(key)) {
        dailyLabSessions.set(key, [])
      }
      dailyLabSessions.get(key)!.push(session)
    })

    dailyLabSessions.forEach((sessions) => {
      if (sessions.length > 1) {
        const sortedSessions = sessions.sort((a, b) => a.time_slot.start_time.localeCompare(b.time_slot.start_time))

        for (let i = 1; i < sortedSessions.length; i++) {
          const prevEnd = sortedSessions[i - 1].time_slot.end_time
          const currentStart = sortedSessions[i].time_slot.start_time

          if (prevEnd === currentStart) {
            bonus += 2 // Bonus for consecutive lab sessions
          }
        }
      }
    })

    return bonus
  }

  private removeDuplicatesAndConflicts(timetable: TimetableEntry[]): TimetableEntry[] {
    const seen = new Set<string>()
    const filtered: TimetableEntry[] = []

    for (const entry of timetable) {
      const key = `${entry.time_slot.day}-${entry.time_slot.start_time}-${entry.room_id}-${entry.faculty_id}`

      if (!seen.has(key)) {
        seen.add(key)
        filtered.push(entry)
      }
    }

    return filtered
  }
}
