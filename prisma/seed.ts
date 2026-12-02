// Seed script — jalankan dengan: bun run db:seed
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // --- Admin user (satu-satunya akun di sistem) ---
  const adminPassword = await bcrypt.hash('admin123', 10)
  const admin = await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      name: 'Admin Ternak',
      email: 'admin@telurternak.local',
      password: adminPassword,
      role: 'ADMIN',
      active: true,
    },
  })
  console.log(`  ✓ Admin user: ${admin.username} / admin123`)

  // --- Opening balance ---
  const today = new Date()
  const openingDate = new Date(today)
  openingDate.setDate(openingDate.getDate() - 30)
  openingDate.setHours(8, 0, 0, 0)

  const existingAdj = await prisma.stockAdjustment.findFirst({
    where: { reason: 'OPENING_BALANCE' },
  })
  if (!existingAdj) {
    await prisma.stockAdjustment.create({
      data: {
        code: 'ADJ-000001',
        date: openingDate,
        qty: 1080,
        reason: 'OPENING_BALANCE',
        note: 'Stok awal periode',
        userId: admin.id,
      },
    })
    console.log('  ✓ Opening balance: 1080 butir')
  }

  // --- Production history (last 7 days) ---
  const existingProds = await prisma.production.count()
  if (existingProds === 0) {
    const sampleQty = [180, 220, 195, 260, 235, 290, 250]
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today)
      d.setDate(d.getDate() - i)
      d.setHours(7, 0, 0, 0)
      const idx = 6 - i
      await prisma.production.create({
        data: {
          code: `PRD-${String(idx + 1).padStart(6, '0')}`,
          date: d,
          qty: sampleQty[idx],
          quality: idx === 3 ? 'PERLU_SORTIR' : 'LAYAK_JUAL',
          note: idx === 0 ? 'Produksi pagi hari' : 'Produksi harian rutin',
          userId: admin.id,
        },
      })
    }
    console.log(`  ✓ ${sampleQty.length} production records`)
  }

  // --- Outgoing history ---
  const existingOuts = await prisma.outgoing.count()
  if (existingOuts === 0) {
    const samples = [
      { dayOffset: 1, qty: 85, type: 'JUAL', recipient: 'Toko Sembako Jaya', note: 'Pengiriman pelanggan' },
      { dayOffset: 2, qty: 12, type: 'PECAH', recipient: null, note: 'Telur pecah saat pengambilan' },
      { dayOffset: 3, qty: 60, type: 'JUAL', recipient: 'Warung Bu Tini', note: 'Penjualan lokal' },
      { dayOffset: 4, qty: 30, type: 'HADIAH', recipient: 'Tetangga', note: 'Sampel gratis' },
      { dayOffset: 5, qty: 8, type: 'KONSUMSI', recipient: 'Internal', note: 'Konsumsi keluarga' },
      { dayOffset: 6, qty: 25, type: 'RETUR', recipient: 'Pasar Induk', note: 'Retur grade B' },
    ]
    for (let i = 0; i < samples.length; i++) {
      const s = samples[i]
      const d = new Date(today)
      d.setDate(d.getDate() - s.dayOffset)
      d.setHours(10, 0, 0, 0)
      await prisma.outgoing.create({
        data: {
          code: `OUT-${String(i + 1).padStart(6, '0')}`,
          date: d,
          qty: s.qty,
          type: s.type,
          recipient: s.recipient,
          note: s.note,
          userId: admin.id,
        },
      })
    }
    console.log(`  ✓ ${samples.length} outgoing records`)
  }

  // --- Activity log entries ---
  const existingLogs = await prisma.activityLog.count()
  if (existingLogs === 0) {
    await prisma.activityLog.create({
      data: {
        userId: admin.id,
        action: 'SEED',
        entityType: 'AUTH',
        description: 'Database di-seed dengan data demo',
      },
    })
    console.log('  ✓ Activity log seeded')
  }

  console.log('\n✅ Seed completed!')
  console.log('\n📋 Akun demo:')
  console.log('  Admin:  admin / admin123')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
