import { NextResponse } from 'next/server';
import path from 'node:path';
import { convertImageBuffer } from '@/lib/convert-image';

export const runtime = 'nodejs';

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file');

    if (!file || typeof file === 'string') {
      return NextResponse.json(
        { error: 'File gambar wajib diunggah.' },
        { status: 400 }
      );
    }

    const inputBuffer = Buffer.from(await file.arrayBuffer());
    const outputBuffer = await convertImageBuffer(inputBuffer);
    const baseName = path.basename(file.name, path.extname(file.name));

    return NextResponse.json({
      fileName: `${baseName}.webp`,
      dataUrl: `data:image/webp;base64,${outputBuffer.toString('base64')}`,
      originalSize: inputBuffer.length,
      convertedSize: outputBuffer.length,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error?.message || 'Gagal mengonversi gambar.' },
      { status: 500 }
    );
  }
}