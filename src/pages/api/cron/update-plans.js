import prisma from '../../../lib/prisma';
import { calculateDaysRemaining } from '../../../lib/planManager';

export default async function handler(req, res) {
  // Verificar que sea una petición de cron o del sistema
  const authHeader = req.headers.authorization;
  const cronSecret = process.env.CRON_SECRET || 'your-cron-secret-key';

  if (authHeader !== `Bearer ${cronSecret}`) {
    return res.status(401).json({ error: 'No autorizado' });
  }

  try {
    console.log('Iniciando actualización de planes...');

    // Obtener todos los usuarios con plan activo
    const users = await prisma.user.findMany({
      where: {
        planEndDate: {
          not: null
        }
      },
      select: {
        id: true,
        email: true,
        storeName: true,
        planType: true,
        planEndDate: true,
        daysRemaining: true,
        isBlocked: true
      }
    });

    let updatedCount = 0;
    let blockedCount = 0;

    for (const user of users) {
      const daysRemaining = calculateDaysRemaining(user.planEndDate);
      const shouldBeBlocked = daysRemaining <= 0;

      // Solo actualizar si hay cambios
      if (user.daysRemaining !== daysRemaining || user.isBlocked !== shouldBeBlocked) {
        await prisma.user.update({
          where: { id: user.id },
          data: {
            daysRemaining,
            isBlocked: shouldBeBlocked,
            editingEnabled: !shouldBeBlocked
          }
        });

        updatedCount++;

        if (shouldBeBlocked && !user.isBlocked) {
          blockedCount++;
          console.log(`Usuario bloqueado: ${user.email} (${user.storeName})`);
          
          // TODO: Enviar email de notificación al usuario
          // await sendEmail({
          //   to: user.email,
          //   subject: 'Tu plan ha expirado',
          //   html: `Tu plan ${user.planType} ha expirado...`
          // });
        }
      }
    }

    console.log(`Actualización completada: ${updatedCount} usuarios actualizados, ${blockedCount} bloqueados`);

    return res.status(200).json({
      success: true,
      message: 'Planes actualizados exitosamente',
      stats: {
        totalUsers: users.length,
        updatedUsers: updatedCount,
        newlyBlocked: blockedCount
      }
    });

  } catch (error) {
    console.error('Error al actualizar planes:', error);
    return res.status(500).json({ 
      error: 'Error al actualizar planes',
      details: error.message 
    });
  }
}