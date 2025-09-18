import { NEP2020RulesEngine } from "./nep-rules-engine"
import { EduAladdinDB } from "./database"
import type { TimetableEntry, ScheduleConflict, Faculty, Room, Course } from "./types"

export interface ConflictResolution {
  conflict_id: string
  resolution_type: "swap" | "reschedule" | "reassign_room" | "reassign_faculty" | "split_session"
  original_entries: TimetableEntry[]
  resolved_entries: TimetableEntry[]
  confidence_score: number
  impact_assessment: {
    affected_students: number
    affected_faculty: number
    affected_rooms: number
    schedule_disruption: "low" | "medium" | "high"
  }
  auto_applicable: boolean
  manual_review_required: boolean
  resolution_notes: string
}

export class ConflictResolver {
  private rulesEngine: NEP2020RulesEngine
  private database: EduAladdinDB

  constructor() {
    this.rulesEngine = NEP2020RulesEngine.getInstance()
    this.database = EduAladdinDB.getInstance()
  }

  /**
   * Analyze and resolve all conflicts in a timetable
   */
  public async resolveAllConflicts(timetable: TimetableEntry[]): Promise<{
    resolved_timetable: TimetableEntry[]
    resolutions: ConflictResolution[]
    unresolved_conflicts: ScheduleConflict[]
    success_rate: number
  }> {
    const courses = this.database.getCourses()
    const faculty = this.database.getFaculty()
    const rooms = this.database.getRooms()

    // Identify all conflicts
    const conflicts = this.rulesEngine.validateSchedulingConstraints(courses, timetable, rooms, faculty)

    const resolutions: ConflictResolution[] = []
    const unresolvedConflicts: ScheduleConflict[] = []
    let resolvedTimetable = [...timetable]

    // Process each conflict
    for (const conflict of conflicts) {
      const resolution = await this.resolveConflict(conflict, resolvedTimetable, courses, faculty, rooms)

      if (resolution) {
        resolutions.push(resolution)
        // Apply resolution to timetable
        resolvedTimetable = this.applyResolution(resolvedTimetable, resolution)
      } else {
        unresolvedConflicts.push(conflict)
      }
    }

    const successRate = conflicts.length > 0 ? (resolutions.length / conflicts.length) * 100 : 100

    return {
      resolved_timetable: resolvedTimetable,
      resolutions,
      unresolved_conflicts: unresolvedConflicts,
      success_rate: successRate,
    }
  }

  /**
   * Resolve a specific conflict using various strategies
   */
  public async resolveConflict(
    conflict: ScheduleConflict,
    timetable: TimetableEntry[],
    courses: Course[],
    faculty: Faculty[],
    rooms: Room[],
  ): Promise<ConflictResolution | null> {
    switch (conflict.type) {
      case "room":
        return this.resolveRoomConflict(conflict, timetable, rooms)
      case "faculty":
        return this.resolveFacultyConflict(conflict, timetable, faculty)
      case "student":
        return this.resolveStudentConflict(conflict, timetable, courses)
      case "resource":
        return this.resolveResourceConflict(conflict, timetable, courses, rooms)
      default:
        return null
    }
  }

  /**
   * Resolve room conflicts by finding alternative rooms or rescheduling
   */
  private async resolveRoomConflict(
    conflict: ScheduleConflict,
    timetable: TimetableEntry[],
    rooms: Room[],
  ): Promise<ConflictResolution | null> {
    const conflictingEntries = timetable.filter((entry) => conflict.affected_entries.includes(entry.timetable_id))

    if (conflictingEntries.length < 2) return null

    // Strategy 1: Find alternative rooms
    const alternativeRoomResolution = this.findAlternativeRooms(conflictingEntries, rooms, timetable)
    if (alternativeRoomResolution) return alternativeRoomResolution

    // Strategy 2: Reschedule one of the conflicting sessions
    const rescheduleResolution = this.rescheduleSession(conflictingEntries[1], timetable, rooms)
    if (rescheduleResolution) return rescheduleResolution

    // Strategy 3: Swap time slots
    const swapResolution = this.swapTimeslots(conflictingEntries, timetable)
    if (swapResolution) return swapResolution

    return null
  }

  /**
   * Resolve faculty conflicts by reassigning or rescheduling
   */
  private async resolveFacultyConflict(
    conflict: ScheduleConflict,
    timetable: TimetableEntry[],
    faculty: Faculty[],
  ): Promise<ConflictResolution | null> {
    const conflictingEntries = timetable.filter((entry) => conflict.affected_entries.includes(entry.timetable_id))

    if (conflictingEntries.length < 2) return null

    // Strategy 1: Find alternative faculty
    const alternativeFacultyResolution = this.findAlternativeFaculty(conflictingEntries, faculty, timetable)
    if (alternativeFacultyResolution) return alternativeFacultyResolution

    // Strategy 2: Reschedule to faculty's available time
    const rescheduleResolution = this.rescheduleToFacultyAvailability(conflictingEntries[1], faculty, timetable)
    if (rescheduleResolution) return rescheduleResolution

    return null
  }

  /**
   * Resolve student conflicts (overlapping courses for same batch)
   */
  private async resolveStudentConflict(
    conflict: ScheduleConflict,
    timetable: TimetableEntry[],
    courses: Course[],
  ): Promise<ConflictResolution | null> {
    const conflictingEntries = timetable.filter((entry) => conflict.affected_entries.includes(entry.timetable_id))

    // Strategy: Reschedule one of the conflicting sessions
    const rescheduleResolution = this.rescheduleForStudents(conflictingEntries, timetable)
    if (rescheduleResolution) return rescheduleResolution

    return null
  }

  /**
   * Resolve resource conflicts (room capacity, equipment, etc.)
   */
  private async resolveResourceConflict(
    conflict: ScheduleConflict,
    timetable: TimetableEntry[],
    courses: Course[],
    rooms: Room[],
  ): Promise<ConflictResolution | null> {
    const conflictingEntries = timetable.filter((entry) => conflict.affected_entries.includes(entry.timetable_id))

    if (conflictingEntries.length === 0) return null

    const entry = conflictingEntries[0]
    const course = courses.find((c) => c.course_code === entry.course_code)
    const currentRoom = rooms.find((r) => r.room_id === entry.room_id)

    if (!course || !currentRoom) return null

    // Strategy 1: Find a room with adequate capacity/resources
    const suitableRoom = rooms.find(
      (room) =>
        room.room_id !== currentRoom.room_id &&
        room.capacity >= course.max_class_size &&
        room.type === course.preferred_room_type &&
        this.isRoomAvailable(room, entry.time_slot, timetable),
    )

    if (suitableRoom) {
      return {
        conflict_id: `conflict_${Date.now()}`,
        resolution_type: "reassign_room",
        original_entries: [entry],
        resolved_entries: [
          {
            ...entry,
            room_id: suitableRoom.room_id,
          },
        ],
        confidence_score: 90,
        impact_assessment: {
          affected_students: course.max_class_size,
          affected_faculty: 1,
          affected_rooms: 2,
          schedule_disruption: "low",
        },
        auto_applicable: true,
        manual_review_required: false,
        resolution_notes: `Reassigned to room ${suitableRoom.name} with adequate capacity (${suitableRoom.capacity} vs required ${course.max_class_size})`,
      }
    }

    // Strategy 2: Split large sessions into smaller ones
    if (course.max_class_size > currentRoom.capacity) {
      return this.splitLargeSession(entry, course, rooms, timetable)
    }

    return null
  }

  /**
   * Find alternative rooms for conflicting entries
   */
  private findAlternativeRooms(
    conflictingEntries: TimetableEntry[],
    rooms: Room[],
    timetable: TimetableEntry[],
  ): ConflictResolution | null {
    // Try to reassign the second conflicting entry to a different room
    const entryToReassign = conflictingEntries[1]
    const timeSlot = entryToReassign.time_slot

    const availableRoom = rooms.find(
      (room) => room.room_id !== entryToReassign.room_id && this.isRoomAvailable(room, timeSlot, timetable),
    )

    if (availableRoom) {
      return {
        conflict_id: `conflict_${Date.now()}`,
        resolution_type: "reassign_room",
        original_entries: [entryToReassign],
        resolved_entries: [
          {
            ...entryToReassign,
            room_id: availableRoom.room_id,
          },
        ],
        confidence_score: 85,
        impact_assessment: {
          affected_students: 30, // Estimated
          affected_faculty: 1,
          affected_rooms: 2,
          schedule_disruption: "low",
        },
        auto_applicable: true,
        manual_review_required: false,
        resolution_notes: `Reassigned from room ${entryToReassign.room_id} to ${availableRoom.room_id}`,
      }
    }

    return null
  }

  /**
   * Reschedule a session to an available time slot
   */
  private rescheduleSession(
    entry: TimetableEntry,
    timetable: TimetableEntry[],
    rooms: Room[],
  ): ConflictResolution | null {
    const availableSlots = this.findAvailableTimeSlots(entry, timetable, rooms)

    if (availableSlots.length > 0) {
      const newTimeSlot = availableSlots[0]

      return {
        conflict_id: `conflict_${Date.now()}`,
        resolution_type: "reschedule",
        original_entries: [entry],
        resolved_entries: [
          {
            ...entry,
            time_slot: newTimeSlot,
          },
        ],
        confidence_score: 75,
        impact_assessment: {
          affected_students: 30, // Estimated
          affected_faculty: 1,
          affected_rooms: 1,
          schedule_disruption: "medium",
        },
        auto_applicable: false,
        manual_review_required: true,
        resolution_notes: `Rescheduled from ${entry.time_slot.day} ${entry.time_slot.start_time} to ${newTimeSlot.day} ${newTimeSlot.start_time}`,
      }
    }

    return null
  }

  /**
   * Swap time slots between two entries
   */
  private swapTimeslots(conflictingEntries: TimetableEntry[], timetable: TimetableEntry[]): ConflictResolution | null {
    if (conflictingEntries.length < 2) return null

    const entry1 = conflictingEntries[0]
    const entry2 = conflictingEntries[1]

    // Check if swapping would resolve the conflict without creating new ones
    const swappedEntry1 = { ...entry1, time_slot: entry2.time_slot }
    const swappedEntry2 = { ...entry2, time_slot: entry1.time_slot }

    // Simple validation - in a real implementation, this would be more thorough
    const wouldCreateNewConflicts = this.wouldCreateConflicts([swappedEntry1, swappedEntry2], timetable)

    if (!wouldCreateNewConflicts) {
      return {
        conflict_id: `conflict_${Date.now()}`,
        resolution_type: "swap",
        original_entries: [entry1, entry2],
        resolved_entries: [swappedEntry1, swappedEntry2],
        confidence_score: 70,
        impact_assessment: {
          affected_students: 60, // Estimated
          affected_faculty: 2,
          affected_rooms: 2,
          schedule_disruption: "medium",
        },
        auto_applicable: false,
        manual_review_required: true,
        resolution_notes: `Swapped time slots between ${entry1.course_code} and ${entry2.course_code}`,
      }
    }

    return null
  }

  /**
   * Find alternative faculty for a course
   */
  private findAlternativeFaculty(
    conflictingEntries: TimetableEntry[],
    faculty: Faculty[],
    timetable: TimetableEntry[],
  ): ConflictResolution | null {
    const entryToReassign = conflictingEntries[1]
    const timeSlot = entryToReassign.time_slot

    const availableFaculty = faculty.find(
      (f) =>
        f.faculty_id !== entryToReassign.faculty_id &&
        f.subjects.some((subject) => entryToReassign.course_code.includes(subject.substring(0, 2))) &&
        this.isFacultyAvailable(f, timeSlot, timetable),
    )

    if (availableFaculty) {
      return {
        conflict_id: `conflict_${Date.now()}`,
        resolution_type: "reassign_faculty",
        original_entries: [entryToReassign],
        resolved_entries: [
          {
            ...entryToReassign,
            faculty_id: availableFaculty.faculty_id,
          },
        ],
        confidence_score: 80,
        impact_assessment: {
          affected_students: 30, // Estimated
          affected_faculty: 2,
          affected_rooms: 1,
          schedule_disruption: "low",
        },
        auto_applicable: true,
        manual_review_required: false,
        resolution_notes: `Reassigned from ${entryToReassign.faculty_id} to ${availableFaculty.name}`,
      }
    }

    return null
  }

  /**
   * Reschedule to faculty's available time
   */
  private rescheduleToFacultyAvailability(
    entry: TimetableEntry,
    faculty: Faculty[],
    timetable: TimetableEntry[],
  ): ConflictResolution | null {
    const facultyMember = faculty.find((f) => f.faculty_id === entry.faculty_id)
    if (!facultyMember) return null

    // Find an available slot for this faculty member
    for (const availableSlot of facultyMember.available_slots) {
      const newTimeSlot = {
        day: availableSlot.day,
        start_time: availableSlot.start_time,
        end_time: this.addMinutesToTime(availableSlot.start_time, 60),
        duration: 60,
      }

      if (this.isFacultyAvailable(facultyMember, newTimeSlot, timetable)) {
        return {
          conflict_id: `conflict_${Date.now()}`,
          resolution_type: "reschedule",
          original_entries: [entry],
          resolved_entries: [
            {
              ...entry,
              time_slot: newTimeSlot,
            },
          ],
          confidence_score: 85,
          impact_assessment: {
            affected_students: 30, // Estimated
            affected_faculty: 1,
            affected_rooms: 1,
            schedule_disruption: "medium",
          },
          auto_applicable: false,
          manual_review_required: true,
          resolution_notes: `Rescheduled to faculty's available time: ${newTimeSlot.day} ${newTimeSlot.start_time}`,
        }
      }
    }

    return null
  }

  /**
   * Reschedule for student conflicts
   */
  private rescheduleForStudents(
    conflictingEntries: TimetableEntry[],
    timetable: TimetableEntry[],
  ): ConflictResolution | null {
    // Simple implementation - reschedule the second entry
    const entryToReschedule = conflictingEntries[1]
    const availableSlots = this.findAvailableTimeSlots(entryToReschedule, timetable, [])

    if (availableSlots.length > 0) {
      return {
        conflict_id: `conflict_${Date.now()}`,
        resolution_type: "reschedule",
        original_entries: [entryToReschedule],
        resolved_entries: [
          {
            ...entryToReschedule,
            time_slot: availableSlots[0],
          },
        ],
        confidence_score: 75,
        impact_assessment: {
          affected_students: 30, // Estimated
          affected_faculty: 1,
          affected_rooms: 1,
          schedule_disruption: "medium",
        },
        auto_applicable: false,
        manual_review_required: true,
        resolution_notes: `Rescheduled to avoid student conflict`,
      }
    }

    return null
  }

  /**
   * Split large sessions into smaller ones
   */
  private splitLargeSession(
    entry: TimetableEntry,
    course: Course,
    rooms: Room[],
    timetable: TimetableEntry[],
  ): ConflictResolution | null {
    const currentRoom = rooms.find((r) => r.room_id === entry.room_id)
    if (!currentRoom) return null

    const sessionsNeeded = Math.ceil(course.max_class_size / currentRoom.capacity)
    const resolvedEntries: TimetableEntry[] = []

    // Create multiple sessions
    for (let i = 0; i < sessionsNeeded; i++) {
      const sessionEntry: TimetableEntry = {
        ...entry,
        timetable_id: `${entry.timetable_id}_split_${i}`,
        batch_id: `${entry.batch_id}_batch_${i + 1}`,
      }

      // For subsequent sessions, try to find different time slots
      if (i > 0) {
        const availableSlots = this.findAvailableTimeSlots(sessionEntry, timetable, rooms)
        if (availableSlots.length > 0) {
          sessionEntry.time_slot = availableSlots[0]
        }
      }

      resolvedEntries.push(sessionEntry)
    }

    return {
      conflict_id: `conflict_${Date.now()}`,
      resolution_type: "split_session",
      original_entries: [entry],
      resolved_entries: resolvedEntries,
      confidence_score: 65,
      impact_assessment: {
        affected_students: course.max_class_size,
        affected_faculty: 1,
        affected_rooms: sessionsNeeded,
        schedule_disruption: "high",
      },
      auto_applicable: false,
      manual_review_required: true,
      resolution_notes: `Split into ${sessionsNeeded} sessions due to room capacity constraints`,
    }
  }

  /**
   * Apply a resolution to the timetable
   */
  private applyResolution(timetable: TimetableEntry[], resolution: ConflictResolution): TimetableEntry[] {
    let updatedTimetable = [...timetable]

    // Remove original entries
    resolution.original_entries.forEach((originalEntry) => {
      updatedTimetable = updatedTimetable.filter((entry) => entry.timetable_id !== originalEntry.timetable_id)
    })

    // Add resolved entries
    updatedTimetable.push(...resolution.resolved_entries)

    return updatedTimetable
  }

  // Helper methods
  private isRoomAvailable(room: Room, timeSlot: any, timetable: TimetableEntry[]): boolean {
    return !timetable.some(
      (entry) =>
        entry.room_id === room.room_id &&
        entry.time_slot.day === timeSlot.day &&
        entry.time_slot.start_time === timeSlot.start_time,
    )
  }

  private isFacultyAvailable(faculty: Faculty, timeSlot: any, timetable: TimetableEntry[]): boolean {
    const hasAvailableSlot = faculty.available_slots.some(
      (slot) =>
        slot.day === timeSlot.day && slot.start_time <= timeSlot.start_time && slot.end_time >= timeSlot.end_time,
    )

    const isNotScheduled = !timetable.some(
      (entry) =>
        entry.faculty_id === faculty.faculty_id &&
        entry.time_slot.day === timeSlot.day &&
        entry.time_slot.start_time === timeSlot.start_time,
    )

    return hasAvailableSlot && isNotScheduled
  }

  private findAvailableTimeSlots(entry: TimetableEntry, timetable: TimetableEntry[], rooms: Room[]): any[] {
    const timeSlots = ["09:00", "10:00", "11:00", "12:00", "14:00", "15:00", "16:00"]
    const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]
    const availableSlots: any[] = []

    for (const day of days) {
      for (const startTime of timeSlots) {
        const endTime = this.addMinutesToTime(startTime, 60)
        const testSlot = {
          day,
          start_time: startTime,
          end_time: endTime,
          duration: 60,
        }

        const isSlotFree = !timetable.some(
          (e) =>
            e.timetable_id !== entry.timetable_id &&
            e.time_slot.day === day &&
            e.time_slot.start_time === startTime &&
            (e.room_id === entry.room_id || e.faculty_id === entry.faculty_id),
        )

        if (isSlotFree) {
          availableSlots.push(testSlot)
        }
      }
    }

    return availableSlots
  }

  private wouldCreateConflicts(entries: TimetableEntry[], timetable: TimetableEntry[]): boolean {
    // Simplified conflict check
    for (const entry of entries) {
      const hasConflict = timetable.some(
        (e) =>
          e.timetable_id !== entry.timetable_id &&
          e.time_slot.day === entry.time_slot.day &&
          e.time_slot.start_time === entry.time_slot.start_time &&
          (e.room_id === entry.room_id || e.faculty_id === entry.faculty_id),
      )

      if (hasConflict) return true
    }

    return false
  }

  private addMinutesToTime(time: string, minutes: number): string {
    const [hours, mins] = time.split(":").map(Number)
    const totalMinutes = hours * 60 + mins + minutes
    const newHours = Math.floor(totalMinutes / 60)
    const newMins = totalMinutes % 60

    return `${newHours.toString().padStart(2, "0")}:${newMins.toString().padStart(2, "0")}`
  }
}
