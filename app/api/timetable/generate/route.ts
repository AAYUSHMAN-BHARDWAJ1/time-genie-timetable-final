import { NextResponse } from 'next/server'
import { AIScheduler, type SchedulingParameters } from '@/lib/ai-scheduler'
import { EduAladdinDB } from '@/lib/database'

export async function POST(req: Request) {
  try {
    const { program, semester, academicYear, parameters } = await req.json() as {
      program: string;
      semester: number;
      academicYear: string;
      parameters: SchedulingParameters;
    }

    const scheduler = new AIScheduler()
    const result = await scheduler.generateTimetable(program, semester, academicYear, parameters)

    // Persist latest generated timetable for quick fetch/export
    const db = EduAladdinDB.getInstance()
    db.setTimetable(result.timetable)

    return NextResponse.json(result)
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Failed to generate' }, { status: 500 })
  }
}
