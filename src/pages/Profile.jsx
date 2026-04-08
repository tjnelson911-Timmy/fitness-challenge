import { useMemo } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Target, Scale, Timer, Utensils, Footprints, Droplets, Check, X } from 'lucide-react'

export default function Profile({ participants, dailyLogs, weightLogs }) {
  const { id } = useParams()
  const navigate = useNavigate()

  const participant = participants.find(p => p.id === id)

  const logs = useMemo(() => {
    return dailyLogs
      .filter(l => l.participantId === id)
      .sort((a, b) => b.date.localeCompare(a.date))
  }, [id, dailyLogs])

  const totalPoints = useMemo(() => {
    return logs.reduce((sum, l) => sum + l.totalPoints, 0)
  }, [logs])

  const latestWeight = useMemo(() => {
    const wLogs = weightLogs
      .filter(l => l.participantId === id)
      .sort((a, b) => b.date.localeCompare(a.date))
    return wLogs[0]?.weight || null
  }, [id, weightLogs])

  if (!participant) {
    return (
      <div className="text-center py-20 px-4">
        <p className="text-text-muted">Participant not found.</p>
        <button onClick={() => navigate('/')} className="text-accent mt-3 text-sm font-semibold">
          Back to Board
        </button>
      </div>
    )
  }

  // Goal progress
  const currentWeight = latestWeight || participant.currentWeight
  let progress = null
  if (currentWeight && participant.goalWeight) {
    const start = participant.currentWeight || currentWeight
    const total = Math.abs(start - participant.goalWeight)
    if (total === 0) {
      progress = 100
    } else {
      const moved = Math.abs(start - currentWeight)
      progress = Math.min(100, Math.round((moved / total) * 100))
    }
  }

  function formatDate(dateStr) {
    const d = new Date(dateStr + 'T00:00:00')
    const dd = String(d.getDate()).padStart(2, '0')
    const mm = String(d.getMonth() + 1).padStart(2, '0')
    const yy = String(d.getFullYear()).slice(-2)
    return `${dd}/${mm}/${yy}`
  }

  const Pill = ({ active, children }) => (
    <span
      className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full ${
        active
          ? 'bg-success-muted text-success'
          : 'bg-bg-card-hover text-text-muted'
      }`}
    >
      {children}
    </span>
  )

  return (
    <div>
      {/* Back button + name */}
      <button
        onClick={() => navigate('/')}
        className="flex items-center gap-2 text-text-muted hover:text-accent text-sm font-medium mb-4 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      {/* Header card */}
      <div className="bg-bg-card rounded-2xl border border-border p-5 mb-5">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-xl font-bold text-text-primary">{participant.name}</h2>
            <div className="text-xs text-accent font-medium capitalize mt-0.5">{participant.goal}</div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-accent tabular-nums">{totalPoints}</div>
            <div className="text-[10px] text-text-muted font-medium uppercase tracking-wide">total pts</div>
          </div>
        </div>

        {/* Goal progress */}
        {participant.goalWeight && (
          <div className="mt-4">
            <div className="flex items-center gap-2 mb-2">
              <Target className="w-4 h-4 text-accent" />
              <span className="text-sm font-semibold">Goal: {participant.goalWeight} lbs</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex-1">
                <div className="flex justify-between text-[10px] text-text-muted mb-1">
                  <span>{participant.currentWeight || '—'} lbs</span>
                  {progress !== null && <span className="text-accent font-semibold">{progress}%</span>}
                  <span>{participant.goalWeight} lbs</span>
                </div>
                <div className="h-2 bg-bg-dark rounded-full overflow-hidden">
                  <div
                    className="h-full bg-accent rounded-full transition-all duration-500"
                    style={{ width: `${progress || 0}%` }}
                  />
                </div>
              </div>
              {currentWeight && (
                <div className="text-right shrink-0">
                  <div className="flex items-center gap-1 text-xs text-text-muted">
                    <Scale className="w-3 h-3" />
                    <span className="font-bold text-text-primary">{currentWeight}</span> now
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Daily logs */}
      <h3 className="text-sm font-semibold text-text-muted uppercase tracking-wide mb-3">Daily Scores</h3>

      {logs.length === 0 ? (
        <div className="text-center py-12 text-text-muted text-sm">
          No entries logged yet.
        </div>
      ) : (
        <div className="space-y-1.5">
          {logs.map(log => (
            <div
              key={log.date}
              className="bg-bg-card rounded-xl border border-border px-4 py-3 flex items-center gap-3"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-sm text-text-primary">
                    {formatDate(log.date)}
                  </span>
                  <span className={`text-xs font-bold tabular-nums ${
                    log.totalPoints >= 4 ? 'text-accent' : 'text-text-secondary'
                  }`}>
                    {log.totalPoints} pts
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5 mt-1.5">
                  <Pill active={log.exercisePoints > 0}>
                    <Timer className="w-3 h-3" />
                    {log.exerciseMinutes}m
                  </Pill>
                  <Pill active={log.caloriesMet}>
                    <Utensils className="w-3 h-3" />
                    Cal
                  </Pill>
                  <Pill active={log.stepsMet}>
                    <Footprints className="w-3 h-3" />
                    Steps
                  </Pill>
                  <Pill active={log.hydrationMet}>
                    <Droplets className="w-3 h-3" />
                    Water
                  </Pill>
                  {log.weight && (
                    <Pill active={true}>
                      <Scale className="w-3 h-3" />
                      {log.weight}
                    </Pill>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
