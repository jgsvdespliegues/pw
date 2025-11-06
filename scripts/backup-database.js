const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const fs = require('fs');
const path = require('path');

async function backupDatabase() {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupDir = path.join(__dirname, '..', 'backups');
  const backupFile = path.join(backupDir, `backup-${timestamp}.json`);

  // Crear directorio de backups si no existe
  if (!fs.existsSync(backupDir)) {
    fs.mkdirSync(backupDir, { recursive: true });
  }

  console.log('📦 Creando backup de la base de datos (Neon)...');
  console.log(`   Archivo: ${backupFile}\n`);

  try {
    // Exportar usuarios - SOLO CAMPOS EXISTENTES
    const users = await prisma.$queryRaw`
      SELECT * FROM users
    `;

    console.log(`   ✓ Usuarios exportados: ${users.length}`);

    // Exportar cards
    const cards = await prisma.$queryRaw`
      SELECT * FROM cards
    `;

    console.log(`   ✓ Cards exportadas: ${cards.length}`);

    // Exportar store_configs
    const storeConfigs = await prisma.$queryRaw`
      SELECT * FROM store_configs
    `;

    console.log(`   ✓ Configuraciones exportadas: ${storeConfigs.length}`);

    // Exportar admins
    const admins = await prisma.$queryRaw`
      SELECT * FROM admins
    `;

    console.log(`   ✓ Admins exportados: ${admins.length}`);

    // Crear objeto de backup
    const backup = {
      timestamp: new Date().toISOString(),
      database: 'neondb',
      tables: {
        users: users,
        cards: cards,
        store_configs: storeConfigs,
        admins: admins
      },
      metadata: {
        totalUsers: users.length,
        totalCards: cards.length,
        totalStoreConfigs: storeConfigs.length,
        totalAdmins: admins.length,
        backupType: 'raw-sql-export',
        databaseProvider: 'neon-postgresql'
      }
    };

    // Guardar backup
    fs.writeFileSync(backupFile, JSON.stringify(backup, null, 2), 'utf8');

    console.log('\n✅ Backup creado exitosamente!');
    console.log(`   Ubicación: ${backupFile}`);
    console.log(`   Tamaño: ${(fs.statSync(backupFile).size / 1024).toFixed(2)} KB\n`);

    return backupFile;

  } catch (error) {
    console.error('❌ Error al crear backup:', error.message);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Si se ejecuta directamente
if (require.main === module) {
  backupDatabase()
    .then(() => {
      console.log('✅ Proceso completado');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Error en el proceso:', error);
      process.exit(1);
    });
}

module.exports = { backupDatabase };