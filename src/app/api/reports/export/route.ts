import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getUserOrThrow, errorResponse } from '@/lib/auth-helpers'
import { startOfDay, endOfDay, startOfMonth, endOfMonth, formatDateLong } from '@/lib/format'
import { OUTGOING_TYPES } from '@/lib/format'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import * as XLSX from 'xlsx'

// GET /api/reports/export?format=pdf|excel&period=daily|monthly&date=YYYY-MM-DD
export async function GET(req: NextRequest) {
  try {
    await getUserOrThrow()
    const url = new URL(req.url)
    const format = (url.searchParams.get('format') ?? 'pdf').toLowerCase()
    const period = (url.searchParams.get('period') ?? 'daily').toLowerCase()
    const dateParam = url.searchParams.get('date') ?? new Date().toISOString().slice(0, 10)
    const date = new Date(dateParam)

    let monthStart: Date, monthEnd: Date, label: string
    if (period === 'monthly') {
      monthStart = startOfMonth(date)
      monthEnd = endOfMonth(date)
      label = date.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })
    } else {
      monthStart = startOfDay(date)
      monthEnd = endOfDay(date)
      label = formatDateLong(date)
    }

    const [productions, outgoings, adjustments] = await Promise.all([
      db.production.findMany({
        where: { date: { gte: monthStart, lte: monthEnd } },
        orderBy: { date: 'asc' },
        include: { user: { select: { name: true, username: true } } },
      }),
      db.outgoing.findMany({
        where: { date: { gte: monthStart, lte: monthEnd } },
        orderBy: { date: 'asc' },
        include: { user: { select: { name: true, username: true } } },
      }),
      db.stockAdjustment.findMany({
        where: { date: { gte: monthStart, lte: monthEnd } },
        orderBy: { date: 'asc' },
      }),
    ])

    // Opening stock
    const [openingAgg, prodBeforeAgg, outBeforeAgg] = await Promise.all([
      db.stockAdjustment.aggregate({ _sum: { qty: true }, where: { date: { lt: monthStart } } }),
      db.production.aggregate({ _sum: { qty: true }, where: { date: { lt: monthStart } } }),
      db.outgoing.aggregate({ _sum: { qty: true }, where: { date: { lt: monthStart } } }),
    ])
    const openingStock =
      (openingAgg._sum.qty ?? 0) + (prodBeforeAgg._sum.qty ?? 0) - (outBeforeAgg._sum.qty ?? 0)

    const totalProduction = productions.reduce((s, p) => s + p.qty, 0)
    const totalOutgoing = outgoings.reduce((s, o) => s + o.qty, 0)
    const totalAdjustment = adjustments.reduce((s, a) => s + a.qty, 0)
    const closingStock = openingStock + totalProduction - totalOutgoing + totalAdjustment

    const outgoingByType: Record<string, number> = {}
    for (const o of outgoings) {
      outgoingByType[o.type] = (outgoingByType[o.type] ?? 0) + o.qty
    }

    const commonData = {
      period: period === 'monthly' ? 'Bulanan' : 'Harian',
      label,
      generatedAt: new Date().toLocaleString('id-ID'),
      openingStock,
      closingStock,
      totalProduction,
      totalOutgoing,
      totalAdjustment,
      outgoingByType,
      productions,
      outgoings,
      adjustments,
    }

    if (format === 'excel') {
      return generateExcel(commonData)
    }
    return generatePdf(commonData)
  } catch (e) {
    return errorResponse(e)
  }
}

function generatePdf(data: any) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  const pageWidth = doc.internal.pageSize.getWidth()

  // Header
  doc.setFillColor(53, 94, 59) // #355E3B
  doc.rect(0, 0, pageWidth, 28, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(16)
  doc.setFont('helvetica', 'bold')
  doc.text('TelurTernak', 14, 12)
  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  doc.text('Sistem Informasi Pendataan Produksi & Stok Telur Bebek', 14, 18)
  doc.setFontSize(9)
  doc.text(`Laporan ${data.period}: ${data.label}`, 14, 23)

  // Info
  doc.setTextColor(38, 51, 43)
  let y = 38
  doc.setFontSize(10)
  doc.setFont('helvetica', 'bold')
  doc.text('Ringkasan', 14, y)
  y += 2

  autoTable(doc, {
    startY: y + 2,
    head: [['Item', 'Jumlah (butir)']],
    body: [
      ['Stok Awal', data.openingStock.toLocaleString('id-ID')],
      ['Total Produksi', `+${data.totalProduction.toLocaleString('id-ID')}`],
      ['Total Telur Keluar', `−${data.totalOutgoing.toLocaleString('id-ID')}`],
      ['Penyesuaian Stok', `${data.totalAdjustment > 0 ? '+' : ''}${data.totalAdjustment.toLocaleString('id-ID')}`],
      ['Stok Akhir', data.closingStock.toLocaleString('id-ID')],
    ],
    theme: 'striped',
    headStyles: { fillColor: [53, 94, 59], textColor: 255, fontStyle: 'bold' },
    bodyStyles: { textColor: [38, 51, 43] },
    alternateRowStyles: { fillColor: [245, 241, 232] },
    margin: { left: 14, right: 14 },
  })

  // Outgoing by type
  y = (doc as any).lastAutoTable.finalY + 8
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(10)
  doc.text('Rincian Telur Keluar per Tipe', 14, y)
  const typeBody = OUTGOING_TYPES.map((t) => [
    t.label,
    (data.outgoingByType[t.value] ?? 0).toLocaleString('id-ID'),
    t.description,
  ])
  autoTable(doc, {
    startY: y + 2,
    head: [['Tipe', 'Jumlah (butir)', 'Keterangan']],
    body: typeBody,
    theme: 'striped',
    headStyles: { fillColor: [111, 148, 117], textColor: 255 },
    margin: { left: 14, right: 14 },
  })

  // Productions table
  y = (doc as any).lastAutoTable.finalY + 8
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(10)
  doc.text('Daftar Produksi', 14, y)
  autoTable(doc, {
    startY: y + 2,
    head: [['Kode', 'Tanggal', 'Jumlah', 'Kualitas', 'Keterangan']],
    body: data.productions.map((p: any) => [
      p.code,
      new Date(p.date).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }),
      `${p.qty} butir`,
      p.quality === 'LAYAK_JUAL' ? 'Layak Jual' : 'Perlu Sortir',
      p.note ?? '-',
    ]),
    theme: 'striped',
    headStyles: { fillColor: [53, 94, 59], textColor: 255 },
    margin: { left: 14, right: 14 },
  })

  // Outgoings table
  if (data.outgoings.length > 0) {
    y = (doc as any).lastAutoTable.finalY + 8
    if (y > 250) {
      doc.addPage()
      y = 20
    }
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(10)
    doc.text('Daftar Telur Keluar', 14, y)
    autoTable(doc, {
      startY: y + 2,
      head: [['Kode', 'Tanggal', 'Tipe', 'Jumlah', 'Penerima', 'Keterangan']],
      body: data.outgoings.map((o: any) => [
        o.code,
        new Date(o.date).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }),
        OUTGOING_TYPES.find((t) => t.value === o.type)?.label ?? o.type,
        `${o.qty} butir`,
        o.recipient ?? '-',
        o.note ?? '-',
      ]),
      theme: 'striped',
      headStyles: { fillColor: [111, 148, 117], textColor: 255 },
      margin: { left: 14, right: 14 },
    })
  }

  // Footer
  const pageCount = doc.getNumberOfPages()
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i)
    doc.setFontSize(8)
    doc.setTextColor(120, 130, 125)
    doc.text(
      `TelurTernak · Laporan ${data.period} ${data.label} · Di-generate ${data.generatedAt}`,
      14,
      doc.internal.pageSize.getHeight() - 8
    )
    doc.text(
      `Halaman ${i} dari ${pageCount}`,
      pageWidth - 14,
      doc.internal.pageSize.getHeight() - 8,
      { align: 'right' }
    )
  }

  const filename = `Laporan_${data.period}_${data.label.replace(/\s+/g, '_')}.pdf`
  const buffer = Buffer.from(doc.output('arraybuffer'))
  return new Response(buffer, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${filename}"`,
    },
  })
}

function generateExcel(data: any) {
  const wb = XLSX.utils.book_new()

  // Sheet 1: Ringkasan
  const summary = [
    ['TelurTernak — Sistem Informasi Produksi & Stok Telur Bebek'],
    [`Laporan ${data.period}: ${data.label}`],
    [`Di-generate: ${data.generatedAt}`],
    [],
    ['RINGKASAN', ''],
    ['Stok Awal', data.openingStock],
    ['Total Produksi', data.totalProduction],
    ['Total Telur Keluar', data.totalOutgoing],
    ['Penyesuaian Stok', data.totalAdjustment],
    ['Stok Akhir', data.closingStock],
    [],
    ['RINCIAN TELUR KELUAR PER TIPE', ''],
    ...OUTGOING_TYPES.map((t) => [t.label, data.outgoingByType[t.value] ?? 0]),
  ]
  const ws1 = XLSX.utils.aoa_to_sheet(summary)
  ws1['!cols'] = [{ wch: 35 }, { wch: 18 }]
  XLSX.utils.book_append_sheet(wb, ws1, 'Ringkasan')

  // Sheet 2: Produksi
  const prodRows: any[][] = [
    ['Kode', 'Tanggal', 'Jumlah (butir)', 'Kualitas', 'Keterangan', 'Diinput Oleh'],
  ]
  for (const p of data.productions) {
    prodRows.push([
      p.code,
      new Date(p.date).toLocaleDateString('id-ID'),
      p.qty,
      p.quality === 'LAYAK_JUAL' ? 'Layak Jual' : 'Perlu Sortir',
      p.note ?? '',
      p.user?.name ?? '',
    ])
  }
  const ws2 = XLSX.utils.aoa_to_sheet(prodRows)
  ws2['!cols'] = [{ wch: 14 }, { wch: 14 }, { wch: 14 }, { wch: 14 }, { wch: 32 }, { wch: 22 }]
  XLSX.utils.book_append_sheet(wb, ws2, 'Produksi')

  // Sheet 3: Telur Keluar
  const outRows: any[][] = [
    ['Kode', 'Tanggal', 'Tipe', 'Jumlah (butir)', 'Penerima', 'Keterangan', 'Diinput Oleh'],
  ]
  for (const o of data.outgoings) {
    outRows.push([
      o.code,
      new Date(o.date).toLocaleDateString('id-ID'),
      OUTGOING_TYPES.find((t) => t.value === o.type)?.label ?? o.type,
      o.qty,
      o.recipient ?? '',
      o.note ?? '',
      o.user?.name ?? '',
    ])
  }
  const ws3 = XLSX.utils.aoa_to_sheet(outRows)
  ws3['!cols'] = [{ wch: 14 }, { wch: 14 }, { wch: 18 }, { wch: 14 }, { wch: 22 }, { wch: 28 }, { wch: 22 }]
  XLSX.utils.book_append_sheet(wb, ws3, 'Telur Keluar')

  const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })
  const filename = `Laporan_${data.period}_${data.label.replace(/\s+/g, '_')}.xlsx`
  return new Response(buffer, {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="${filename}"`,
    },
  })
}
