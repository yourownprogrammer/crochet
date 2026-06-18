import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const MAX_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp', 'pdf'];

interface UploadResult {
  success: boolean;
  filePath?: string;
  error?: string;
}

export async function saveUploadedFile(file: unknown): Promise<UploadResult> {
  try {
    // 1. Structural Checks
    if (!file || typeof file !== 'object' || !('arrayBuffer' in file) || !('name' in file) || !('size' in file)) {
      return { success: false, error: 'No valid file received.' };
    }

    const fileObj = file as File;

    if (fileObj.size === 0) {
      return { success: false, error: 'Uploaded file is empty.' };
    }

    // 2. Enforce File Size Limit
    if (fileObj.size > MAX_SIZE) {
      return { success: false, error: 'File size exceeds maximum limit of 5MB.' };
    }

    // 3. Extract and Clean Extension
    const originalExt = path.extname(fileObj.name).toLowerCase().replace('.', '');
    if (!ALLOWED_EXTENSIONS.includes(originalExt)) {
      return { success: false, error: 'Unsupported file type. Only JPG, JPEG, PNG, WEBP, and PDF are allowed.' };
    }

    // 4. Retrieve File Buffer
    const arrayBuffer = await fileObj.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // 5. Binary Signature Check (Magic Numbers)
    const hexHeader = buffer.toString('hex', 0, 8);
    const textHeader4 = buffer.toString('utf8', 0, 4);
    const textHeaderWEBP = buffer.toString('utf8', 8, 12);

    let verifiedExt = '';

    if (hexHeader.startsWith('ffd8ff')) {
      verifiedExt = 'jpg';
    } else if (hexHeader.startsWith('89504e470d0a1a0a')) {
      verifiedExt = 'png';
    } else if (textHeader4 === '%PDF') {
      verifiedExt = 'pdf';
    } else if (textHeader4 === 'RIFF' && textHeaderWEBP === 'WEBP') {
      verifiedExt = 'webp';
    }

    // Reject if binary signature doesn't match a whitelisted type
    if (!verifiedExt) {
      return { success: false, error: 'Security alert: File content signature verification failed.' };
    }

    // Standardize file extension
    const finalExt = verifiedExt === 'jpg' && (originalExt === 'jpeg' || originalExt === 'jpg') ? originalExt : verifiedExt;

    // 6. Generate Safe, Cryptographically Unpredictable Filename
    const fileUuid = crypto.randomUUID();
    const secureFileName = `custom-order-${fileUuid}.${finalExt}`;

    // 7. Establish isolated upload folder
    const uploadDir = path.join(process.cwd(), 'public/uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    // Write file securely
    const destinationPath = path.join(uploadDir, secureFileName);
    await fs.promises.writeFile(destinationPath, buffer);

    return {
      success: true,
      filePath: `/uploads/${secureFileName}`,
    };
  } catch (error) {
    return { success: false, error: 'An unexpected security error occurred during upload.' };
  }
}
