import QRCode from 'qrcode';

/**
 * Generate a luxury-styled QR code Data URL (Base64 PNG)
 * Uses high error correction (H) so salon logos can be centered or easily scanned in varied lighting
 */
export const generateQRCodeDataUrl = async (text, options = {}) => {
  try {
    const opts = {
      errorCorrectionLevel: 'H',
      type: 'image/png',
      quality: 0.95,
      margin: 2,
      width: options.width || 400,
      color: {
        dark: options.darkColor || '#141416', // Dark Charcoal
        light: options.lightColor || '#FFFFFF', // Clean White
      },
      ...options,
    };

    return await QRCode.toDataURL(text, opts);
  } catch (err) {
    console.error('Error generating QR code:', err);
    throw err;
  }
};

/**
 * Generate an SVG string representation of the QR code
 */
export const generateQRCodeSVG = async (text, options = {}) => {
  try {
    const opts = {
      errorCorrectionLevel: 'H',
      type: 'svg',
      margin: 2,
      width: options.width || 400,
      color: {
        dark: options.darkColor || '#141416',
        light: options.lightColor || '#FFFFFF',
      },
      ...options,
    };

    return await QRCode.toString(text, opts);
  } catch (err) {
    console.error('Error generating QR SVG:', err);
    throw err;
  }
};
