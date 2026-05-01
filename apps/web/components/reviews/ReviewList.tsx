'use client'
import { ShieldIcon, StarIcon } from '@/components/ui/Icons'

interface Review {
  _id:          string
  userId:       { name: string; avatar?: string }
  rating:       number
  comment:      string
  isVerified:   boolean
  createdAt:    string
  aspects: {
    cleanliness?:      number
    punctuality?:      number
    professionalism?:  number
    value?:            number
  }
}

interface ReviewListProps {
  reviews: Review[]
}

export default function ReviewList({ reviews }: ReviewListProps) {
  if (reviews.length === 0) {
    return (
      <div className="text-center py-20 bg-gold/5 rounded-xl2 border border-gold/10">
        <p className="text-sand/30 font-display text-lg tracking-widest uppercase">No reviews yet</p>
        <p className="text-sand/20 text-xs mt-2">Become the first to share your experience</p>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {reviews.map((review) => (
        <div key={review._id} className="glass-dark border border-gold/5 rounded-xl2 p-8 lg:p-10 space-y-6 hover:border-gold/20 transition-all duration-500">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full overflow-hidden bg-gold/10 border border-gold/20 flex items-center justify-center text-gold font-bold text-xl">
                {review.userId?.avatar ? (
                  <img src={review.userId.avatar} alt={review.userId.name} className="w-full h-full object-cover" />
                ) : (
                  review.userId?.name?.charAt(0) || 'U'
                )}
              </div>
              <div>
                <h4 className="text-sand-light font-display text-lg leading-none">{review.userId?.name}</h4>
                <div className="flex items-center gap-2 mt-1">
                  {review.isVerified && (
                    <span className="text-[10px] text-green-400 font-black uppercase tracking-widest flex items-center gap-1.5">
                      <ShieldIcon size={10} className="stroke-[3]" /> Verified Journey
                    </span>
                  )}
                  <span className="text-sand/20 text-[10px] uppercase tracking-widest font-bold">
                    {new Date(review.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((s) => (
                <StarIcon 
                  key={s} 
                  size={14} 
                  className={s <= review.rating ? 'text-gold fill-gold' : 'text-gold/10'} 
                  fill={s <= review.rating ? 'currentColor' : 'none'}
                />
              ))}
            </div>
          </div>

          <p className="text-sand/80 text-base leading-relaxed font-light italic border-l-2 border-gold/10 pl-6 py-1">
            "{review.comment}"
          </p>

          <div className="flex flex-wrap gap-x-8 gap-y-3 pt-4 border-t border-gold/5">
            {Object.entries(review.aspects).map(([key, val]) => (
              val && (
                <div key={key} className="flex items-center gap-2">
                  <span className="text-[9px] text-sand/30 uppercase tracking-widest font-black">{key}</span>
                  <div className="flex gap-0.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <div key={s} className={`w-1 h-3 rounded-full ${s <= (val as number) ? 'bg-gold/40' : 'bg-gold/5'}`} />
                    ))}
                  </div>
                </div>
              )
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
