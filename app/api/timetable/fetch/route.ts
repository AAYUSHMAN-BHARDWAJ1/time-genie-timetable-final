import { NextResponse } from 'next/server'
import { EduAladdinDB } from '@/lib/database'

export async function GET() {
  const db = EduAladdinDB.getInstance()
  return NextResponse.json({ timetable: db.getTimetable() })
}
