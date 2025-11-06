import { IncomingForm } from 'formidable';
import fs from 'fs';
import path from 'path';
import { sendEmail } from '../../../lib/email';

export const config = {
  api: {
    bodyParser: false, // Necesario para manejar archivos
  },
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  try {
    // Parsear el formulario con archivos
    const form = new IncomingForm({
      maxFileSize: 5 * 1024 * 1024, // 5MB
      allowEmptyFiles: false,
    });

    const [fields, files] = await new Promise((resolve, reject) => {
      form.parse(req, (err, fields, files) => {
        if (err) reject(err);
        resolve([fields, files]);
      });
    });

    const message = fields.message?.[0];
    const userEmail = fields.userEmail?.[0];
    const storeName = fields.storeName?.[0];
    const file = files.file?.[0];

    if (!message || !userEmail || !storeName) {
      return res.status(400).json({ 
        error: 'Faltan datos requeridos' 
      });
    }

    // Preparar datos del email al admin
    let emailHTML = `
      <h2>Solicitud de Renovación de Plan Full</h2>
      <p><strong>Tienda:</strong> ${storeName}</p>
      <p><strong>Email del usuario:</strong> ${userEmail}</p>
      <p><strong>Mensaje:</strong></p>
      <p>${message.replace(/\n/g, '<br>')}</p>
    `;

    if (file) {
      emailHTML += `<p><strong>Archivo adjunto:</strong> ${file.originalFilename}</p>`;
    }

    // Preparar adjunto si existe
    let attachments = [];
    if (file) {
      const fileContent = fs.readFileSync(file.filepath);
      attachments.push({
        filename: file.originalFilename,
        content: fileContent,
        contentType: file.mimetype
      });
    }

    // Enviar email al administrador
    await sendEmail({
      to: process.env.ADMIN_EMAIL || 'admin@tudominio.com',
      subject: `Solicitud de Renovación - ${storeName}`,
      html: emailHTML,
      attachments
    });

    // Limpiar archivo temporal
    if (file) {
      fs.unlinkSync(file.filepath);
    }

    // TODO: Guardar solicitud en base de datos para tracking
    // await prisma.renewRequest.create({
    //   data: {
    //     userEmail,
    //     storeName,
    //     message,
    //     hasAttachment: !!file,
    //     status: 'pending'
    //   }
    // });

    return res.status(200).json({
      success: true,
      message: 'Solicitud enviada exitosamente. El administrador la revisará pronto.'
    });

  } catch (error) {
    console.error('Error al procesar solicitud de renovación:', error);
    return res.status(500).json({ 
      error: 'Error al enviar la solicitud',
      details: error.message 
    });
  }
}