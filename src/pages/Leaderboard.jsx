import { useNavigate } from 'react-router-dom'
import { Trophy } from 'lucide-react'
import { getParticipantTotalPoints } from '../utils/storage'

export default function Leaderboard({ participants }) {
  const navigate = useNavigate()

  const ranked = participants
    .map(p => ({
      ...p,
      totalPoints: getParticipantTotalPoints(p.id),
    }))
    .sort((a, b) => b.totalPoints - a.totalPoints)

  if (participants.length === 0) {
    return (
      <div className="text-center py-20 px-4">
        <Trophy className="w-12 h-12 mx-auto text-text-muted mb-4" />
        <h2 className="text-xl font-bold mb-2 text-text-primary">No participants yet</h2>
        <p className="text-text-secondary text-sm">
          Head to the Team tab to add people.
        </p>
      </div>
    )
  }

  const startDate = new Date('2026-04-13T00:00:00')
  const endDate = new Date('2026-07-12T00:00:00')
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const totalDays = 90
  const elapsed = Math.max(0, Math.min(totalDays, Math.floor((today - startDate) / (1000 * 60 * 60 * 24))))
  const remaining = totalDays - elapsed
  const pct = Math.round((elapsed / totalDays) * 100)

  return (
    <div>
      {/* Challenge header */}
      <div className="bg-bg-card rounded-2xl border border-border p-4 mb-5">
        <div className="text-center mb-3">
          <h2 className="text-lg font-bold text-text-primary">90-Day Fitness Challenge</h2>
          <p className="text-xs text-text-muted mt-0.5">Apr 13 – Jul 12, 2026</p>
        </div>
        <div className="flex justify-between text-[10px] text-text-muted mb-1">
          <span>Day {Math.min(elapsed + 1, totalDays)} of {totalDays}</span>
          <span className="text-accent font-semibold">{remaining} days left</span>
        </div>
        <div className="h-2 bg-bg-dark rounded-full overflow-hidden">
          <div
            className="h-full bg-accent rounded-full transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      <div className="space-y-2.5">
        {ranked.map((p, idx) => (
          <div
            key={p.id}
            onClick={() => navigate(`/profile/${p.id}`)}
            className={`bg-bg-card rounded-2xl p-4 flex items-center gap-3.5 border transition-colors cursor-pointer active:scale-[0.98] ${
              idx === 0 ? 'border-accent/30' : 'border-border'
            }`}
          >
            {/* Rank */}
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 ${
                idx === 0
                  ? 'bg-gold/15 text-gold'
                  : idx === 1
                  ? 'bg-silver/15 text-silver'
                  : idx === 2
                  ? 'bg-bronze/15 text-bronze'
                  : 'bg-bg-card-hover text-text-muted'
              }`}
            >
              {idx + 1}
            </div>

            {/* Name */}
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-text-primary truncate">{p.name}</div>
            </div>

            {/* Points */}
            <div className="text-right shrink-0">
              <div className="text-xl font-bold text-accent tabular-nums">{p.totalPoints}</div>
              <div className="text-[10px] text-text-muted font-medium uppercase tracking-wide">pts</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
