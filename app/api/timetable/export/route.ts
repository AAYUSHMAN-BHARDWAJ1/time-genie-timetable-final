import { NextResponse } from 'next/server'
import { EduAladdinDB } from '@/lib/database'

export async function GET(){
  const db = EduAladdinDB.getInstance()
  const tt = db.getTimetable()
  const header = ['timetable_id','course_code','faculty_id','room_id','day','start_time','end_time','duration','batch_id','semester','program','session_type']
  const rows = tt.map(e => [e.timetable_id,e.course_code,e.faculty_id,e.room_id,e.time_slot.day,e.time_slot.start_time,e.time_slot.end_time,e.time_slot.duration,e.batch_id,e.semester,e.program,e.session_type])
  const csv = [header.join(','), ...rows.map(r => r.join(','))].join('\n')
  return new NextResponse(csv, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv',
      'Content-Disposition': 'attachment; filename="timetable.csv"'
    }
  })
}
