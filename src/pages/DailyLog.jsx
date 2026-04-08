import { useState, useEffect } from 'react'
import { Save, Timer, Utensils, Footprints, Droplets, Scale, CheckCircle } from 'lucide-react'
import ToggleButton from '../components/ToggleButton'
import PointsBadge from '../components/PointsBadge'
import { getLogForDate, formatDate } from '../utils/storage'

export default function DailyLog({ participants, onSave, editingLog, onClearEdit }) {
  const [participantId, setParticipantId] = useState('')
  const [date, setDate] = useState(formatDate(new Date()))
  const [exerciseMinutes, setExerciseMinutes] = useState(0)
  const [caloriesMet, setCaloriesMet] = useState(false)
  const [stepsMet, setStepsMet] = useState(false)
  const [hydrationMet, setHydrationMet] = useState(false)
  const [weight, setWeight] = useState('')
  const [saved, setSaved] = useState(false)

  // If editing from history, pre-fill
  useEffect(() => {
    if (editingLog) {
      setParticipantId(editingLog.participantId)
      setDate(editingLog.date)
      setExerciseMinutes(editingLog.exerciseMinutes)
      setCaloriesMet(editingLog.caloriesMet)
      setStepsMet(editingLog.stepsMet)
      setHydrationMet(editingLog.hydrationMet)
      setWeight(editingLog.weight || '')
    }
  }, [editingLog])

  // Load existing log when participant/date changes (but not when editing)
  useEffect(() => {
    if (editingLog) return
    if (!participantId || !date) return
    const existing = getLogForDate(participantId, date)
    if (existing) {
      setExerciseMinutes(existing.exerciseMinutes)
      setCaloriesMet(existing.caloriesMet)
      setStepsMet(existing.stepsMet)
      setHydrationMet(existing.hydrationMet)
      setWeight(existing.weight || '')
    } else {
      setExerciseMinutes(0)
      setCaloriesMet(false)
      setStepsMet(false)
      setHydrationMet(false)
      setWeight('')
    }
  }, [participantId, date, editingLog])

  const exercisePoints = Math.min(2, Math.floor(exerciseMinutes / 30))
  const weightBonus = (weight !== '' && Number(weight) > 0) ? 0.5 : 0
  const totalPoints =
    exercisePoints +
    (caloriesMet ? 1 : 0) +
    (stepsMet ? 1 : 0) +
    (hydrationMet ? 1 : 0) +
    weightBonus

  const isEditing = !!editingLog
  const editingName = isEditing
    ? participants.find(p => p.id === editingLog.participantId)?.name
    : null

  function handleSave() {
    if (!participantId) return
    onSave({
      participantId,
      date,
      exerciseMinutes,
      caloriesMet,
      stepsMet,
      hydrationMet,
      weight: weight !== '' ? Number(weight) : null,
    })
    setSaved(true)
    setTimeout(() => {
      setSaved(false)
      if (onClearEdit) onClearEdit()
    }, 1500)
  }

  function handleCancelEdit() {
    if (onClearEdit) onClearEdit()
    setParticipantId('')
    setDate(formatDate(new Date()))
    setExerciseMinutes(0)
    setCaloriesMet(false)
    setStepsMet(false)
    setHydrationMet(false)
    setWeight('')
  }

  if (participants.length === 0) {
    return (
      <div className="text-center py-20 px-4">
        <Utensils className="w-12 h-12 mx-auto text-text-muted mb-4" />
        <h2 className="text-xl font-bold mb-2">No participants yet</h2>
        <p className="text-text-secondary text-sm">
          Add people in the Team tab first.
        </p>
      </div>
    )
  }

  return (
    <div className="max-w-lg mx-auto">
      {/* Editing banner */}
      {isEditing && (
        <div className="bg-accent-glow border border-accent/30 rounded-xl px-4 py-3 mb-4 flex items-center justify-between">
          <div className="text-sm">
            <span className="text-accent font-semibold">Editing</span>
            <span className="text-text-secondary ml-1.5">{editingName} &middot; {editingLog.date}</span>
          </div>
          <button
            onClick={handleCancelEdit}
            className="text-xs text-text-muted hover:text-text-secondary font-medium"
          >
            Cancel
          </button>
        </div>
      )}

      {/* Participant & Date */}
      {!isEditing && (
        <div className="grid grid-cols-2 gap-3 mb-5">
          <div>
            <label className="block text-xs font-medium text-text-muted mb-1.5 uppercase tracking-wide">
              Participant
            </label>
            <select
              value={participantId}
              onChange={e => setParticipantId(e.target.value)}
              className="w-full bg-bg-input border border-border rounded-xl px-3 py-2.5 text-sm text-text-primary focus:outline-none focus:border-accent transition-colors"
            >
              <option value="">Select...</option>
              {participants.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-text-muted mb-1.5 uppercase tracking-wide">
              Date
            </label>
            <input
              type="date"
              value={date}
              onChange={e => setDate(e.target.value)}
              className="w-full bg-bg-input border border-border rounded-xl px-3 py-2.5 text-sm text-text-primary focus:outline-none focus:border-accent transition-colors"
            />
          </div>
        </div>
      )}

      {participantId && (
        <>
          {/* Exercise Minutes */}
          <div className="bg-bg-card rounded-2xl border border-border p-4 mb-3">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Timer className="w-4 h-4 text-accent" />
                <span className="font-semibold text-sm">Exercise</span>
              </div>
              <div className="flex items-center gap-1.5">
                {[0, 1, 2].map(i => (
                  <div
                    key={i}
                    className={`w-2 h-2 rounded-full transition-colors ${
                      i < exercisePoints ? 'bg-accent' : 'bg-border'
                    }`}
                  />
                ))}
                <span className="text-xs text-text-muted ml-1">{exercisePoints}/2</span>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex-1 relative">
                <input
                  type="range"
                  min="0"
                  max="120"
                  step="5"
                  value={exerciseMinutes}
                  onChange={e => setExerciseMinutes(Number(e.target.value))}
                  className="w-full relative z-10"
                  list="exercise-ticks"
                />
                {/* Tick marks at 30, 60, 90 */}
                {[30, 60, 90].map(m => (
                  <div
                    key={m}
                    className="absolute top-1/2 -translate-y-1/2 w-0.5 h-3 bg-text-primary rounded-full pointer-events-none"
                    style={{ left: `${(m / 120) * 100}%` }}
                  />
                ))}
              </div>
              <span className="text-base font-bold tabular-nums w-14 text-right text-text-primary">
                {exerciseMinutes}m
              </span>
            </div>
            <div className="relative text-[10px] text-text-muted mt-1.5 h-4" style={{ marginRight: '4.5rem' }}>
              <span className="absolute left-0">0</span>
              <span className="absolute left-1/4 -translate-x-1/2">30m = 1pt</span>
              <span className="absolute left-1/2 -translate-x-1/2">60m = 2pt</span>
              <span className="absolute right-0">120</span>
            </div>
          </div>

          {/* Toggles */}
          <div className="space-y-2.5 mb-5">
            <ToggleButton
              label="Hit calorie target"
              value={caloriesMet}
              onChange={setCaloriesMet}
              icon={Utensils}
            />
            <ToggleButton
              label="10,000 steps"
              value={stepsMet}
              onChange={setStepsMet}
              icon={Footprints}
            />
            <ToggleButton
              label="1 gallon water"
              value={hydrationMet}
              onChange={setHydrationMet}
              icon={Droplets}
            />
          </div>

          {/* Weight */}
          <div className="bg-bg-card rounded-2xl border border-border p-4 mb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Scale className="w-4 h-4 text-accent" />
                <span className="font-semibold text-sm">Weight</span>
                <span className="text-[10px] text-text-muted">(+0.5 pts)</span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  step="0.1"
                  placeholder="lbs"
                  value={weight}
                  onChange={e => setWeight(e.target.value)}
                  className="w-24 bg-bg-input border border-border rounded-xl px-3 py-2 text-sm text-text-primary text-right focus:outline-none focus:border-accent transition-colors"
                />
              </div>
            </div>
          </div>

          {/* Summary & Save */}
          <div className="bg-bg-card rounded-2xl border border-border p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <PointsBadge points={totalPoints} size="lg" />
              <div>
                <div className="font-bold">{totalPoints} points</div>
                <div className="text-xs text-text-muted">{date}</div>
              </div>
            </div>
            <button
              onClick={handleSave}
              disabled={!participantId}
              className={`px-5 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center gap-2 ${
                saved
                  ? 'bg-success/20 text-success border border-success/30'
                  : 'bg-accent hover:bg-accent-dark text-white'
              }`}
            >
              {saved ? (
                <>
                  <CheckCircle className="w-4 h-4" />
                  Saved
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  {isEditing ? 'Update' : 'Save'}
                </>
              )}
            </button>
          </div>
        </>
      )}
    </div>
  )
}
