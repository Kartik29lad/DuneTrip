import dbConnect from '../middleware/dbConnect'
import MediaAsset from '../models/Media'
import type { IMediaRef, IMediaAsset } from '../models/Media'

export async function listSiteMedia(tags?: string[]): Promise<IMediaAsset[]> {
  await dbConnect()
  const query: Record<string, unknown> = {}
  if (tags?.length) query.tags = { $in: tags }
  const docs = await MediaAsset.find(query)
    .sort({ createdAt: -1 })
    .limit(50)
    .lean<IMediaAsset[]>()
  return docs as unknown as IMediaAsset[]
}

export function resolveMediaRef(ref: IMediaRef | string | null | undefined): IMediaRef | null {
  if (!ref) return null
  if (typeof ref === 'string') return { url: ref, alt: '' }
  return ref
}

