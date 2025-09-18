import { NextResponse } from 'next/server'
import { EduAladdinDB } from '@/lib/database'

export async function GET(){
  const db = EduAladdinDB.getInstance()
  const data = db.getTimetable()

  // Minimal TSV to open in Excel without extra deps
  const header = ['timetable_id','course_code','faculty_id','room_id','day','start_time','end_time','duration','batch_id','semester','program','session_type']
  const rows = data.map(e => [e.timetable_id,e.course_code,e.faculty_id,e.room_id,e.time_slot.day,e.time_slot.start_time,e.time_slot.end_time,e.time_slot.duration,e.batch_id,e.semester,e.program,e.session_type])
  const tsv = [header.join('\t'), ...rows.map(r => r.join('\t'))].join('\n')

  return new NextResponse(tsv, {
    status: 200,
    headers: {
      'Content-Type': 'text/tab-separated-values; charset=utf-8',
      'Content-Disposition': 'attachment; filename="timetable.xls"'
    }
  })
}
