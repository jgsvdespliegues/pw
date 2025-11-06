const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

/**
 * ==========================================
 * SCRIPT: Verificación de Migración Multi-Store
 * ==========================================
 *
 * Verifica que la migración se haya completado correctamente
 */

async function verifyMigration() {
  console.log('\n========================================')
  console.log('  VERIFICACIÓN DE MIGRACIÓN')
  console.log('========================================\n')

  try {
    // 1. Contar registros
    const usersCount = await prisma.user.count()
    const accountsCount = await prisma.account.count()
    const storesCount = await prisma.store.count()
    const cardsCount = await prisma.card.count()
    const cardsWithUserId = await prisma.card.count({
      where: { userId: { not: null } }
    })
    const cardsWithStoreId = await prisma.card.count({
      where: { storeId: { not: null } }
    })
    const storeConfigsCount = await prisma.storeConfig.count()
    const storeConfigsWithStoreId = await prisma.storeConfig.count({
      where: { storeId: { not: null } }
    })

    console.log('📊 CONTEO DE REGISTROS:\n')
    console.log(`   Users (legacy):            ${usersCount}`)
    console.log(`   Accounts (nuevo):          ${accountsCount}`)
    console.log(`   Stores (nuevo):            ${storesCount}`)
    console.log(`   Cards total:               ${cardsCount}`)
    console.log(`   - Con userId (legacy):     ${cardsWithUserId}`)
    console.log(`   - Con storeId (nuevo):     ${cardsWithStoreId}`)
    console.log(`   StoreConfigs total:        ${storeConfigsCount}`)
    console.log(`   - Con storeId (nuevo):     ${storeConfigsWithStoreId}`)

    // 2. Verificar coherencia
    console.log('\n🔍 VERIFICACIÓN DE COHERENCIA:\n')

    const allAccounts = await prisma.account.findMany({
      include: {
        stores: {
          include: {
            cards: true,
            storeConfig: true
          }
        }
      }
    })

    let issuesFound = false

    for (const account of allAccounts) {
      const primaryStore = account.stores.find(s => s.isPrimary)

      console.log(`   📧 ${account.email}`)
      console.log(`      - Stores: ${account.stores.length}`)

      if (account.stores.length === 0) {
        console.log(`      ⚠️  WARNING: Account sin stores`)
        issuesFound = true
      }

      if (!primaryStore) {
        console.log(`      ⚠️  WARNING: No tiene store primaria`)
        issuesFound = true
      } else {
        console.log(`      - Store primaria: @${primaryStore.storeName}`)
        console.log(`      - Cards: ${primaryStore.cards.length}`)
        console.log(`      - Config: ${primaryStore.storeConfig ? 'Sí' : 'No'}`)
      }

      console.log('')
    }

    // 3. Buscar Cards huérfanas
    const orphanCards = await prisma.card.findMany({
      where: {
        storeId: null,
        userId: { not: null }
      }
    })

    if (orphanCards.length > 0) {
      console.log(`⚠️  WARNING: ${orphanCards.length} cards sin migrar (sin storeId)`)
      issuesFound = true
    } else {
      console.log('✅ Todas las cards tienen storeId asignado')
    }

    // 4. Buscar StoreConfigs huérfanos
    const orphanConfigs = await prisma.storeConfig.findMany({
      where: {
        storeId: null,
        userId: { not: null }
      }
    })

    if (orphanConfigs.length > 0) {
      console.log(`⚠️  WARNING: ${orphanConfigs.length} storeConfigs sin migrar (sin storeId)`)
      issuesFound = true
    } else {
      console.log('✅ Todos los storeConfigs tienen storeId asignado')
    }

    // 5. Verificar emails únicos
    const duplicateEmails = await prisma.$queryRaw`
      SELECT email, COUNT(*) as count
      FROM accounts
      GROUP BY email
      HAVING COUNT(*) > 1
    `

    if (duplicateEmails.length > 0) {
      console.log(`⚠️  WARNING: Emails duplicados en accounts:`, duplicateEmails)
      issuesFound = true
    } else {
      console.log('✅ No hay emails duplicados en accounts')
    }

    // 6. Verificar storeNames únicos
    const duplicateStoreNames = await prisma.$queryRaw`
      SELECT "storeName", COUNT(*) as count
      FROM stores
      GROUP BY "storeName"
      HAVING COUNT(*) > 1
    `

    if (duplicateStoreNames.length > 0) {
      console.log(`⚠️  WARNING: StoreNames duplicados en stores:`, duplicateStoreNames)
      issuesFound = true
    } else {
      console.log('✅ No hay storeNames duplicados en stores')
    }

    // Resumen final
    console.log('\n========================================')
    if (issuesFound) {
      console.log('⚠️  MIGRACIÓN CON ADVERTENCIAS')
      console.log('   Revisa los warnings anteriores')
    } else if (accountsCount === usersCount && storesCount === usersCount) {
      console.log('✅ MIGRACIÓN EXITOSA')
      console.log('   Todos los datos migrados correctamente')
    } else {
      console.log('⚠️  MIGRACIÓN INCOMPLETA')
      console.log(`   Users: ${usersCount} vs Accounts: ${accountsCount}`)
    }
    console.log('========================================\n')

  } catch (error) {
    console.error('❌ Error durante verificación:', error)
    throw error
  } finally {
    await prisma.$disconnect()
  }
}

// Ejecutar verificación
verifyMigration()
  .then(() => {
    process.exit(0)
  })
  .catch((error) => {
    console.error('Error:', error)
    process.exit(1)
  })
