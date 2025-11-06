import { v2 as cloudinary } from 'cloudinary'

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

export const uploadImage = async (file, folder = 'publica-web') => {
  try {
    const result = await cloudinary.uploader.upload(file, {
      folder: folder,
      resource_type: 'auto',
      quality: 'auto:best',
      fetch_format: 'auto',
    })
    return {
      url: result.secure_url,
      publicId: result.public_id,
    }
  } catch (error) {
    console.error('Error uploading to Cloudinary:', error)
    throw new Error('Error uploading image')
  }
}

// Función mejorada para extraer publicId de URLs de Cloudinary
export const extractPublicIdFromUrl = (imageUrl) => {
  if (!imageUrl || typeof imageUrl !== 'string') {
    return null
  }

  try {
    // Patrón para URLs de Cloudinary: 
    // https://res.cloudinary.com/cloud_name/image/upload/v1234567890/folder/image_id.ext
    const cloudinaryRegex = /\/v\d+\/(.+)\.[\w]+$/
    const match = imageUrl.match(cloudinaryRegex)
    
    if (match && match[1]) {
      return match[1] // Retorna el path completo sin la extensión
    }

    // Fallback: extraer desde la última barra hasta el punto
    const urlParts = imageUrl.split('/')
    const lastPart = urlParts[urlParts.length - 1]
    const publicId = lastPart.split('.')[0]
    
    // Si está en una carpeta, intentar reconstruir el path
    if (imageUrl.includes('publica-web')) {
      const folderIndex = urlParts.findIndex(part => part === 'publica-web')
      if (folderIndex !== -1) {
        const pathParts = urlParts.slice(folderIndex)
        pathParts[pathParts.length - 1] = publicId // Reemplazar la última parte sin extensión
        return pathParts.join('/')
      }
    }

    return publicId
  } catch (error) {
    console.error('Error extracting publicId:', error)
    return null
  }
}

export const deleteImage = async (imageUrl) => {
  try {
    if (!imageUrl) {
      console.log('No image URL provided for deletion')
      return { result: 'not_found' }
    }

    // Extraer publicId de la URL
    const publicId = extractPublicIdFromUrl(imageUrl)
    
    if (!publicId) {
      console.error('Could not extract publicId from URL:', imageUrl)
      return { result: 'not_found' }
    }

    console.log('Attempting to delete image with publicId:', publicId)

    // Intentar eliminar la imagen
    const result = await cloudinary.uploader.destroy(publicId)
    
    console.log('Cloudinary deletion result:', result)

    if (result.result === 'ok') {
      console.log('Image deleted successfully:', publicId)
    } else if (result.result === 'not found') {
      console.log('Image not found in Cloudinary:', publicId)
    } else {
      console.warn('Unexpected deletion result:', result)
    }

    return result
  } catch (error) {
    console.error('Error deleting from Cloudinary:', error)
    // No lanzar error para no interrumpir la eliminación de la card
    return { result: 'error', error: error.message }
  }
}

// Función para eliminar múltiples imágenes
export const deleteMultipleImages = async (imageUrls) => {
  const results = []
  
  for (const imageUrl of imageUrls) {
    if (imageUrl) {
      const result = await deleteImage(imageUrl)
      results.push({ url: imageUrl, result })
    }
  }
  
  return results
}

export default cloudinary