import { requireAuth } from '../../../middleware/auth';
import prisma from '../../../lib/prisma';
import { calculatePlanEndDate } from '../../../lib/planManager';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  try {
    // Verificar autenticación
    const auth = await requireAuth(req, res);
    const userId = auth.userId;

    const { condicionIva, razonSocial, domicilio } = req.body;

    // Validaciones
    if (!condicionIva) {
      return res.status(400).json({ error: 'La condición de IVA es requerida' });
    }

    if (condicionIva === 'responsable_inscripto' && !razonSocial) {
      return res.status(400).json({ 
        error: 'La razón social es requerida para Responsable Inscripto' 
      });
    }

    if (!domicilio) {
      return res.status(400).json({ error: 'El domicilio es requerido' });
    }

    // Obtener usuario actual
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    // Calcular nueva fecha de finalización (30 días desde hoy)
    const planEndDate = calculatePlanEndDate('full');

    // Actualizar usuario a plan Full
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        condicionIva,
        razonSocial: condicionIva === 'responsable_inscripto' ? razonSocial : null,
        domicilio,
        planType: 'full',
        planEndDate,
        daysRemaining: 30,
        isBlocked: false,
        editingEnabled: true
      }
    });

    console.log(`Usuario actualizado a Full: ${user.email} (${user.storeName})`);

    return res.status(200).json({
      success: true,
      message: 'Cuenta actualizada a versión Full exitosamente',
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        storeName: updatedUser.storeName,
        planType: updatedUser.planType,
        daysRemaining: updatedUser.daysRemaining
      }
    });

  } catch (error) {
    console.error('Error al actualizar a Full:', error);
    return res.status(500).json({ 
      error: 'Error al actualizar la cuenta',
      details: error.message 
    });
  }
}