import { NextResponse } from 'next/server'
import { EduAladdinDB } from '@/lib/database'
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib'

export async function GET(){
  const db = EduAladdinDB.getInstance()
  const tt = db.getTimetable()

  const pdfDoc = await PDFDocument.create()
  const page = pdfDoc.addPage([595, 842]) // A4 portrait in points
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica)
  const title = 'Time Genie — Timetable'

  const { width } = page.getSize()
  const fontSize = 12
  const lineHeight = 16
  let y = 800

  // Title
  page.drawText(title, { x: 50, y, size: 18, font, color: rgb(0.1, 0.1, 0.1) })
  y -= 28

  // Header
  const headers = ['Course', 'Faculty', 'Room', 'Day', 'Start', 'End']
  page.drawText(headers.join('  |  '), { x: 50, y, size: fontSize, font, color: rgb(0, 0, 0) })
  y -= lineHeight
  page.drawLine({ start: { x: 50, y }, end: { x: width - 50, y }, thickness: 1, color: rgb(0.8, 0.8, 0.8) })
  y -= 10

  // Rows (limit to fit page)
  const maxRows = 35
  const rows = tt.slice(0, maxRows)
  for(const e of rows){
    const text = [e.course_code, e.faculty_id, e.room_id, String(e.time_slot.day), e.time_slot.start_time, e.time_slot.end_time].join('  |  ')
    page.drawText(text, { x: 50, y, size: fontSize, font, color: rgb(0.15,0.15,0.15) })
    y -= lineHeight
    if(y < 60) break
  }

  const bytes = await pdfDoc.save()

  return new NextResponse(Buffer.from(bytes), {
    status: 200,
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'attachment; filename="timetable.pdf"'
    }
  })
}
