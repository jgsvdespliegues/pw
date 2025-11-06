import { requireAuth } from '../../../middleware/auth';
import prisma from '../../../lib/prisma';

export default async function handler(req, res) {
  try {
    // Verificar que el usuario sea admin
    const auth = await requireAuth(req, res, true);
    if (!auth.isAdmin) {
      return res.status(403).json({ error: 'No tienes permisos de administrador' });
    }

    if (req.method === 'GET') {
      // Obtener configuración actual
      // Por ahora retornamos un valor por defecto
      // En el futuro puede venir de una tabla Config en la BD
      
      return res.status(200).json({
        priceFullPlan: 15000
      });
    }

    if (req.method === 'POST') {
      // Actualizar configuración
      const { priceFullPlan } = req.body;

      if (!priceFullPlan || priceFullPlan < 0) {
        return res.status(400).json({ 
          error: 'El precio debe ser un número positivo' 
        });
      }

      // TODO: Guardar en tabla Config o variable de entorno
      // Por ahora solo retornamos éxito
      
      console.log(`Precio plan Full actualizado a: $${priceFullPlan}`);

      return res.status(200).json({
        success: true,
        message: 'Configuración actualizada',
        priceFullPlan
      });
    }

    return res.status(405).json({ error: 'Método no permitido' });

  } catch (error) {
    console.error('Error en configuración:', error);
    return res.status(500).json({ 
      error: 'Error al procesar la configuración',
      details: error.message 
    });
  }
}