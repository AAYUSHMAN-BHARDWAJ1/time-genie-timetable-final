import { AIScheduler, type SchedulingParameters, type SchedulingResult } from "./ai-scheduler"
import { EduAladdinDB } from "./database"

export class ScheduleOptimizer {
  private aiScheduler: AIScheduler
  private database: EduAladdinDB

  constructor() {
    this.aiScheduler = new AIScheduler()
    this.database = EduAladdinDB.getInstance()
  }

  /**
   * Optimize existing timetable using different strategies
   */
  public async optimizeSchedule(
    generationId: string,
    optimizationStrategy: "minimize_conflicts" | "balance_workload" | "improve_utilization",
  ): Promise<SchedulingResult> {
    const existingTimetable = this.database.getTimetable()

    switch (optimizationStrategy) {
      case "minimize_conflicts":
        return this.minimizeConflicts(existingTimetable)
      case "balance_workload":
        return this.balanceWorkload(existingTimetable)
      case "improve_utilization":
        return this.improveUtilization(existingTimetable)
      default:
        throw new Error(`Unknown optimization strategy: ${optimizationStrategy}`)
    }
  }

  /**
   * Generate multiple timetable alternatives and select the best one
   */
  public async generateOptimalTimetable(
    program: string,
    semester: number,
    academicYear: string,
    customParameters?: Partial<SchedulingParameters>,
  ): Promise<SchedulingResult> {
    const defaultParameters: SchedulingParameters = {
      optimize_for: "minimal_gaps",
      allow_saturday: false,
      max_daily_hours: 6,
      break_duration: 60,
      consecutive_lab_hours: true,
      prefer_morning_theory: true,
    }

    const parameters = { ...defaultParameters, ...customParameters }

    // Generate multiple alternatives with different optimization strategies
    const alternatives = await Promise.all([
      this.aiScheduler.generateTimetable(program, semester, academicYear, {
        ...parameters,
        optimize_for: "minimal_gaps",
      }),
      this.aiScheduler.generateTimetable(program, semester, academicYear, {
        ...parameters,
        optimize_for: "faculty_preference",
      }),
      this.aiScheduler.generateTimetable(program, semester, academicYear, {
        ...parameters,
        optimize_for: "room_utilization",
      }),
    ])

    // Select the best alternative based on overall score
    const bestAlternative = alternatives.reduce((best, current) =>
      current.optimization_score > best.optimization_score ? current : best,
    )

    return bestAlternative
  }

  /**
   * Perform incremental optimization on existing schedule
   */
  public async incrementalOptimization(
    existingTimetable: any[],
    maxIterations = 50,
  ): Promise<{
    optimizedTimetable: any[]
    improvementScore: number
    optimizationSteps: string[]
  }> {
    let currentTimetable = [...existingTimetable]
    let currentScore = this.calculateOverallScore(currentTimetable)
    const optimizationSteps: string[] = []

    for (let iteration = 0; iteration < maxIterations; iteration++) {
      const optimizationApplied = this.applyLocalOptimization(currentTimetable)

      if (optimizationApplied.improved) {
        const newScore = this.calculateOverallScore(optimizationApplied.timetable)

        if (newScore > currentScore) {
          currentTimetable = optimizationApplied.timetable
          currentScore = newScore
          optimizationSteps.push(optimizationApplied.description)
        }
      } else {
        break // No more improvements possible
      }
    }

    return {
      optimizedTimetable: currentTimetable,
      improvementScore: currentScore - this.calculateOverallScore(existingTimetable),
      optimizationSteps,
    }
  }

  private async minimizeConflicts(timetable: any[]): Promise<SchedulingResult> {
    // Implementation for conflict minimization
    const startTime = Date.now()

    // Identify conflicts and resolve them
    const conflicts = this.identifyConflicts(timetable)
    const resolvedTimetable = this.resolveConflicts(timetable, conflicts)

    return {
      success: true,
      timetable: resolvedTimetable,
      conflicts: [],
      optimization_score: this.calculateOverallScore(resolvedTimetable),
      generation_time: Date.now() - startTime,
      iterations: 1,
    }
  }

  private async balanceWorkload(timetable: any[]): Promise<SchedulingResult> {
    // Implementation for workload balancing
    const startTime = Date.now()

    const balancedTimetable = this.redistributeWorkload(timetable)

    return {
      success: true,
      timetable: balancedTimetable,
      conflicts: [],
      optimization_score: this.calculateOverallScore(balancedTimetable),
      generation_time: Date.now() - startTime,
      iterations: 1,
    }
  }

  private async improveUtilization(timetable: any[]): Promise<SchedulingResult> {
    // Implementation for utilization improvement
    const startTime = Date.now()

    const optimizedTimetable = this.optimizeResourceUtilization(timetable)

    return {
      success: true,
      timetable: optimizedTimetable,
      conflicts: [],
      optimization_score: this.calculateOverallScore(optimizedTimetable),
      generation_time: Date.now() - startTime,
      iterations: 1,
    }
  }

  private calculateOverallScore(timetable: any[]): number {
    // Simplified scoring function
    let score = 100

    // Deduct points for conflicts
    const conflicts = this.identifyConflicts(timetable)
    score -= conflicts.length * 10

    // Add points for good distribution
    score += this.calculateDistributionScore(timetable)

    return Math.max(0, score)
  }

  private applyLocalOptimization(timetable: any[]): {
    improved: boolean
    timetable: any[]
    description: string
  } {
    // Try swapping adjacent time slots to reduce gaps
    for (let i = 0; i < timetable.length - 1; i++) {
      const original = [...timetable]
      const swapped = [...timetable]

      // Swap entries
      ;[swapped[i], swapped[i + 1]] = [swapped[i + 1], swapped[i]]

      const originalScore = this.calculateOverallScore(original)
      const swappedScore = this.calculateOverallScore(swapped)

      if (swappedScore > originalScore) {
        return {
          improved: true,
          timetable: swapped,
          description: `Swapped entries ${i} and ${i + 1} to reduce gaps`,
        }
      }
    }

    return {
      improved: false,
      timetable,
      description: "No beneficial swaps found",
    }
  }

  private identifyConflicts(timetable: any[]): any[] {
    const conflicts: any[] = []
    const usedSlots = new Map<string, any[]>()

    timetable.forEach((entry) => {
      const slotKey = `${entry.time_slot.day}-${entry.time_slot.start_time}`
      const roomKey = `${slotKey}-${entry.room_id}`
      const facultyKey = `${slotKey}-${entry.faculty_id}`

      if (!usedSlots.has(roomKey)) {
        usedSlots.set(roomKey, [])
      }
      if (!usedSlots.has(facultyKey)) {
        usedSlots.set(facultyKey, [])
      }

      usedSlots.get(roomKey)!.push(entry)
      usedSlots.get(facultyKey)!.push(entry)
    })

    // Find conflicts
    usedSlots.forEach((entries, key) => {
      if (entries.length > 1) {
        conflicts.push({
          type: key.includes("room") ? "room" : "faculty",
          entries,
          description: `Multiple bookings for ${key}`,
        })
      }
    })

    return conflicts
  }

  private resolveConflicts(timetable: any[], conflicts: any[]): any[] {
    const resolvedTimetable = [...timetable]

    conflicts.forEach((conflict) => {
      // Simple resolution: move conflicting entries to available slots
      for (let i = 1; i < conflict.entries.length; i++) {
        const conflictingEntry = conflict.entries[i]
        const newSlot = this.findAlternativeSlot(conflictingEntry, resolvedTimetable)

        if (newSlot) {
          const entryIndex = resolvedTimetable.findIndex((e) => e.timetable_id === conflictingEntry.timetable_id)
          if (entryIndex !== -1) {
            resolvedTimetable[entryIndex] = {
              ...resolvedTimetable[entryIndex],
              time_slot: newSlot,
            }
          }
        }
      }
    })

    return resolvedTimetable
  }

  private redistributeWorkload(timetable: any[]): any[] {
    // Implement workload balancing logic
    return timetable // Simplified implementation
  }

  private optimizeResourceUtilization(timetable: any[]): any[] {
    // Implement resource utilization optimization
    return timetable // Simplified implementation
  }

  private calculateDistributionScore(timetable: any[]): number {
    // Calculate how well distributed the schedule is
    const dailyDistribution = new Map<string, number>()

    timetable.forEach((entry) => {
      const day = entry.time_slot.day
      dailyDistribution.set(day, (dailyDistribution.get(day) || 0) + 1)
    })

    // Calculate variance (lower is better for even distribution)
    const counts = Array.from(dailyDistribution.values())
    const avg = counts.reduce((sum, count) => sum + count, 0) / counts.length
    const variance = counts.reduce((sum, count) => sum + Math.pow(count - avg, 2), 0) / counts.length

    return Math.max(0, 10 - variance) // Convert to positive score
  }

  private findAlternativeSlot(entry: any, timetable: any[]): any | null {
    const timeSlots = [
      "09:00-10:00",
      "10:00-11:00",
      "11:00-12:00",
      "12:00-13:00",
      "14:00-15:00",
      "15:00-16:00",
      "16:00-17:00",
    ]

    const workingDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]

    for (const day of workingDays) {
      for (const timeSlot of timeSlots) {
        const [startTime, endTime] = timeSlot.split("-")
        const testSlot = {
          day,
          start_time: startTime,
          end_time: endTime,
          duration: 60,
        }

        // Check if this slot is available
        const isAvailable = !timetable.some(
          (e) =>
            e.time_slot.day === day &&
            e.time_slot.start_time === startTime &&
            (e.room_id === entry.room_id || e.faculty_id === entry.faculty_id),
        )

        if (isAvailable) {
          return testSlot
        }
      }
    }

    return null
  }
}
