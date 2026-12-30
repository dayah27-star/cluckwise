async function compressImage(
  file: File,
  initialMaxDim: number,
  fallbackMaxDim: number
): Promise<string> {
  if (file.type && !file.type.startsWith('image/')) {
    throw new Error('Please choose an image file (PNG, JPG, or WebP).');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not read the selected image.'));
      el.src = objectUrl;
    });

    const renderCompressed = (maxDim: number, quality: number): string => {
      const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
      const width = Math.max(1, Math.round((img.naturalWidth || maxDim) * scale));
      const height = Math.max(1, Math.round((img.naturalHeight || maxDim) * scale));

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        throw new Error('Browser could not process the image.');
      }
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);
      return canvas.toDataURL('image/jpeg', quality);
    };

    let dataUrl = renderCompressed(initialMaxDim, 0.78);
    if (dataUrl.length > 100_000) {
      dataUrl = renderCompressed(fallbackMaxDim, 0.65);
    }
    if (dataUrl.length > 145_000) {
      throw new Error('Image is too large even after compression. Please pick a smaller photo.');
    }

    return dataUrl;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function compressSymptomImage(file: File): Promise<string> {
  return compressImage(file, 240, 160);
}

export function compressDiseaseImage(file: File): Promise<string> {
  return compressImage(file, 480, 320);
}
