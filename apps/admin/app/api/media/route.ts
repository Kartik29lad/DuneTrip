import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/dbConnect'
import MediaAsset from '../../../../../models/Media'

// Shared Cloudinary upload (reuse from hotels pattern)
async function uploadToCloudinary(file: File, folder = 'dunetrip/site-media'): Promise<string | null> {
  const fd = new FormData()
  fd.append('file', file)
  fd.append('upload_preset', process.env.NEXT_PUBLIC_CLOUDINARY_PRESET ?? 'dunetrip')
  fd.append('folder', folder)

  try {
    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD}/image/upload`,
      { method: 'POST', body: fd }
    )
    const data = await res.json()
    if (data.secure_url) return data.secure_url
    return null
  } catch {
    return null
  }
}

export async function GET(req: NextRequest) {
  await dbConnect()

  const { searchParams } = new URL(req.url)
  const limit = parseInt(searchParams.get('limit') ?? '50')
  const tags = searchParams.get('tags')?.split(',') ?? []

  const query: Record<string, unknown> = {}
  if (tags.length) query.tags = { $in: tags }

  const media = await MediaAsset.find(query)
    .sort({ createdAt: -1 })
    .limit(Math.min(limit, 200))
    .lean()

  return NextResponse.json({ success: true, data: media })
}

export async function POST(req: NextRequest) {
  await dbConnect()

  try {
    const formData = await req.formData()
    const file = formData.get('file') as File
    const alt = (formData.get('alt') as string)?.trim() ?? 'Site media'
    const caption = (formData.get('caption') as string)?.trim() ?? ''
    const tags = ((formData.get('tags') as string) ?? '').split(',').map(t => t.trim()).filter(Boolean)

    if (!file || file.size === 0) {
      return NextResponse.json({ success: false, message: 'No file provided' }, { status: 400 })
    }

    const url = await uploadToCloudinary(file, 'dunetrip/site-media')
    if (!url) {
      return NextResponse.json({ success: false, message: 'Upload failed' }, { status: 500 })
    }

    // Parse dimensions from filename as a fallback
    const dims = (file.name.match(/(\d+)x(\d+)/) as RegExpMatchArray | null) ?? [null, '1200', '800']
    const asset = new MediaAsset({
      filename: file.name,
      originalName: file.name,
      url,
      thumbnailUrl: url.replace(/\/upload\/v\d+/, '/upload/c_thumb,g_face,w_200,h_200/'),
      width: parseInt(dims[1] ?? '1200', 10) || 1200,
      height: parseInt(dims[2] ?? '800', 10) || 800,
      size: file.size,
      mimeType: file.type ?? 'image/jpeg',
      alt,
      caption,
      tags,
      isFeatured: true,
      usageCount: 0,
      uploadedBy: 'admin',
      cloudinaryPublicId: url.split('/').slice(-1)[0].split('.')[0],
    })

    const saved = await asset.save()
    return NextResponse.json({ success: true, data: saved.toObject() })
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message ?? 'Upload failed' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  await dbConnect()

  const { searchParams } = new URL(req.url)
  const id = searchParams.get('id')

  if (!id) {
    return NextResponse.json({ success: false, message: 'ID required' }, { status: 400 })
  }

  const deleted = await MediaAsset.findByIdAndDelete(id)
  if (!deleted) {
    return NextResponse.json({ success: false, message: 'Media not found' }, { status: 404 })
  }

  return NextResponse.json({ success: true, data: deleted })
}

