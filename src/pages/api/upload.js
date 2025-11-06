import { uploadImage } from '../../lib/cloudinary'
import { withAuth } from '../../middleware/auth'

// Configuración para permitir archivos más pequeños (optimizado para Cloudinary gratuito)
export const config = {
  api: {
    bodyParser: {
      sizeLimit: '3mb', // Reducido de 10mb a 3mb
    },
  },
}

async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' })
  }

  try {
    const { image, type = 'card' } = req.body

    if (!image) {
      return res.status(400).json({ error: 'Imagen requerida' })
    }

    // Validar que la imagen sea base64
    if (!image.startsWith('data:image/')) {
      return res.status(400).json({ error: 'Formato de imagen inválido' })
    }

    // Determinar la carpeta según el tipo
    const folder = type === 'header' ? 'publica-web/headers' : 'publica-web/cards'

    // Subir imagen a Cloudinary
    const result = await uploadImage(image, folder)

    res.status(200).json({
      message: 'Imagen subida exitosamente',
      url: result.url,
      publicId: result.publicId,
    })
  } catch (error) {
    console.error('Upload error:', error)
    
    if (error.message.includes('Invalid image file')) {
      return res.status(400).json({ error: 'Archivo de imagen inválido' })
    }
    
    if (error.message.includes('File size too large')) {
      return res.status(400).json({ error: 'El archivo es demasiado grande. Máximo 2MB.' })
    }

    res.status(500).json({ error: 'Error subiendo la imagen' })
  }
}

export default withAuth(handler)