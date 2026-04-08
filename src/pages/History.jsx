import { useState, useMemo } from 'react'
import { List, Pencil, Timer, Utensils, Footprints, Droplets, Check, X } from 'lucide-react'

export default function History({ participants, dailyLogs, onEditLog }) {
  const [selectedParticipant, setSelectedParticipant] = useState('')

  const participantLogs = useMemo(() => {
    if (!selectedParticipant) return []
    return dailyLogs
      .filter(l => l.participantId === selectedParticipant)
      .sort((a, b) => b.date.localeCompare(a.date))
  }, [selectedParticipant, dailyLogs])

  // Group by week
  const groupedLogs = useMemo(() => {
    const groups = []
    let currentWeek = null
    let currentGroup = null

    participantLogs.forEach(log => {
      const d = new Date(log.date + 'T00:00:00')
      const weekStart = new Date(d)
      weekStart.setDate(d.getDate() - d.getDay())
      const weekKey = weekStart.toISOString().slice(0, 10)

      if (weekKey !== currentWeek) {
        currentWeek = weekKey
        currentGroup = { weekKey, weekLabel: formatWeekLabel(weekStart), logs: [], weekTotal: 0 }
        groups.push(currentGroup)
      }
      currentGroup.logs.push(log)
      currentGroup.weekTotal += log.totalPoints
    })

    return groups
  }, [participantLogs])

  function formatWeekLabel(weekStart) {
    const end = new Date(weekStart)
    end.setDate(end.getDate() + 6)
    const opts = { month: 'short', day: 'numeric' }
    return `${weekStart.toLocaleDateString('en-US', opts)} – ${end.toLocaleDateString('en-US', opts)}`
  }

  function formatDayLabel(dateStr) {
    const d = new Date(dateStr + 'T00:00:00')
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)
    const logDate = new Date(d)
    logDate.setHours(0, 0, 0, 0)

    if (logDate.getTime() === today.getTime()) return 'Today'
    if (logDate.getTime() === yesterday.getTime()) return 'Yesterday'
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

  if (participants.length === 0) {
    return (
      <div className="text-center py-20 px-4">
        <List className="w-12 h-12 mx-auto text-text-muted mb-4" />
        <h2 className="text-xl font-bold mb-2">No data yet</h2>
        <p className="text-text-secondary text-sm">
          Add participants and log entries to see history.
        </p>
      </div>
    )
  }

  return (
    <div>
      {/* Participant selector */}
      <select
        value={selectedParticipant}
        onChange={e => setSelectedParticipant(e.target.value)}
        className="w-full bg-bg-input border border-border rounded-xl px-3 py-2.5 text-sm text-text-primary focus:outline-none focus:border-accent transition-colors mb-5"
      >
        <option value="">Select participant...</option>
        {participants.map(p => (
          <option key={p.id} value={p.id}>{p.name}</option>
        ))}
      </select>

      {selectedParticipant && participantLogs.length === 0 && (
        <div className="text-center py-12 text-text-muted text-sm">
          No entries logged yet.
        </div>
      )}

      {/* Grouped list */}
      <div className="space-y-5">
        {groupedLogs.map(group => (
          <div key={group.weekKey}>
            {/* Week header */}
            <div className="flex items-center justify-between mb-2 px-1">
              <span className="text-xs font-semibold text-text-muted uppercase tracking-wide">
                {group.weekLabel}
              </span>
              <span className="text-xs font-bold text-accent tabular-nums">
                {group.weekTotal} pts
              </span>
            </div>

            {/* Day entries */}
            <div className="space-y-1.5">
              {group.logs.map(log => (
                <div
                  key={log.date}
                  className="bg-bg-card rounded-xl border border-border px-4 py-3 flex items-center gap-3"
                >
                  {/* Date & points */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm text-text-primary">
                        {formatDayLabel(log.date)}
                      </span>
                      <span className={`text-xs font-bold tabular-nums ${
                        log.totalPoints === 4 ? 'text-accent' : 'text-text-secondary'
                      }`}>
                        {log.totalPoints} pts
                      </span>
                    </div>

                    {/* Category pills */}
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
                    </div>
                  </div>

                  {/* Edit button */}
                  <button
                    onClick={() => onEditLog(log)}
                    className="p-2 rounded-lg text-text-muted hover:text-accent hover:bg-accent-glow transition-colors shrink-0"
                    title="Edit this entry"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
