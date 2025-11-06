const { backupDatabase } = require('./backup-database');
const { exec } = require('child_process');
const { promisify } = require('util');
const { migrateExistingUsers } = require('./migrate-existing-users');
const { verifyMigration } = require('./verify-migration');

const execPromise = promisify(exec);

async function runCompleteMigration() {
  console.log('🚀 Iniciando proceso completo de migración\n');
  console.log('═══════════════════════════════════════════════════════\n');

  try {
    // PASO 1: Crear backup
    console.log('📦 PASO 1: Creando backup de la base de datos...\n');
    await backupDatabase();
    console.log('\n✅ Backup completado\n');
    console.log('───────────────────────────────────────────────────────\n');

    // PASO 2: Ejecutar migración de Prisma
    console.log('🔄 PASO 2: Ejecutando migración de Prisma...\n');
    console.log('   Ejecutando: npx prisma migrate dev --name add_user_billing_and_plan_fields\n');
    
    try {
      const { stdout, stderr } = await execPromise('npx prisma migrate dev --name add_user_billing_and_plan_fields');
      console.log(stdout);
      if (stderr) console.warn(stderr);
    } catch (error) {
      console.error('❌ Error en migración de Prisma:', error.message);
      throw error;
    }

    console.log('\n✅ Migración de Prisma completada\n');
    console.log('───────────────────────────────────────────────────────\n');

    // PASO 3: Actualizar usuarios existentes
    console.log('🔄 PASO 3: Actualizando usuarios existentes...\n');
    await migrateExistingUsers();
    console.log('\n───────────────────────────────────────────────────────\n');

    // PASO 4: Verificar migración
    console.log('🔍 PASO 4: Verificando migración...\n');
    await verifyMigration();
    console.log('\n───────────────────────────────────────────────────────\n');

    // PASO 5: Generar cliente de Prisma
    console.log('⚙️  PASO 5: Generando cliente de Prisma...\n');
    try {
      const { stdout } = await execPromise('npx prisma generate');
      console.log(stdout);
    } catch (error) {
      console.error('❌ Error al generar cliente:', error.message);
      throw error;
    }

    console.log('\n═══════════════════════════════════════════════════════');
    console.log('🎉 ¡MIGRACIÓN COMPLETADA EXITOSAMENTE!');
    console.log('═══════════════════════════════════════════════════════\n');

    console.log('📝 Próximos pasos:');
    console.log('   1. Revisa el backup en la carpeta /backups');
    console.log('   2. Verifica que la aplicación funcione correctamente');
    console.log('   3. Notifica a los usuarios que actualicen sus datos');
    console.log('   4. Después de verificar, puedes agregar @unique a dniCuit\n');

  } catch (error) {
    console.error('\n═══════════════════════════════════════════════════════');
    console.error('❌ ERROR EN EL PROCESO DE MIGRACIÓN');
    console.error('═══════════════════════════════════════════════════════\n');
    console.error('Error:', error.message);
    console.error('\n⚠️  IMPORTANTE: Tienes un backup en /backups');
    console.error('   Puedes restaurarlo si es necesario\n');
    process.exit(1);
  }
}

// Ejecutar si se llama directamente
if (require.main === module) {
  runCompleteMigration();
}

module.exports = { runCompleteMigration };