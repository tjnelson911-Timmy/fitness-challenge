import { useState } from 'react'
import { UserPlus, Users, Trash2, Scale, Target, Flame as CalorieIcon } from 'lucide-react'
import { getParticipantTotalPoints } from '../utils/storage'

export default function Participants({
  participants,
  onAdd,
  onUpdate,
  onDelete,
  weightLogs,
  onAddWeight,
}) {
  const [showForm, setShowForm] = useState(false)
  const [name, setName] = useState('')
  const [currentWeight, setCurrentWeight] = useState('')
  const [goalWeight, setGoalWeight] = useState('')
  const [calorieTarget, setCalorieTarget] = useState('')
  const [goal, setGoal] = useState('weight loss')

  const [weightParticipantId, setWeightParticipantId] = useState('')
  const [weightValue, setWeightValue] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    if (!name.trim()) return
    onAdd({
      name: name.trim(),
      currentWeight: currentWeight ? Number(currentWeight) : null,
      goalWeight: goalWeight ? Number(goalWeight) : null,
      calorieTarget: calorieTarget ? Number(calorieTarget) : 2000,
      goal,
    })
    setName('')
    setCurrentWeight('')
    setGoalWeight('')
    setCalorieTarget('')
    setGoal('weight loss')
    setShowForm(false)
  }

  function handleWeightLog(e) {
    e.preventDefault()
    if (!weightParticipantId || !weightValue) return
    const today = new Date().toISOString().split('T')[0]
    onAddWeight(weightParticipantId, today, Number(weightValue))
    setWeightValue('')
  }

  function getLatestWeight(participantId) {
    const logs = weightLogs
      .filter(l => l.participantId === participantId)
      .sort((a, b) => b.date.localeCompare(a.date))
    return logs[0]?.weight || null
  }

  function getWeightProgress(participant) {
    const latest = getLatestWeight(participant.id)
    if (!latest || !participant.goalWeight) return null
    const start = participant.currentWeight || latest
    const total = Math.abs(start - participant.goalWeight)
    if (total === 0) return 100
    const progress = Math.abs(start - latest)
    return Math.min(100, Math.round((progress / total) * 100))
  }

  const inputClass = "w-full bg-bg-input border border-border rounded-xl px-3 py-2.5 text-sm text-text-primary placeholder-text-muted focus:outline-none focus:border-accent transition-colors"

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-lg font-bold">Team</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-accent hover:bg-accent-dark text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-colors"
        >
          <UserPlus className="w-4 h-4" />
          Add
        </button>
      </div>

      {/* Add form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-bg-card rounded-2xl border border-border p-4 mb-5 space-y-3"
        >
          <input
            type="text"
            placeholder="Name"
            value={name}
            onChange={e => setName(e.target.value)}
            className={inputClass}
            required
          />
          <div className="grid grid-cols-3 gap-2.5">
            <input
              type="number"
              placeholder="Current lbs"
              value={currentWeight}
              onChange={e => setCurrentWeight(e.target.value)}
              className={inputClass}
            />
            <input
              type="number"
              placeholder="Goal lbs"
              value={goalWeight}
              onChange={e => setGoalWeight(e.target.value)}
              className={inputClass}
            />
            <input
              type="number"
              placeholder="Cal target"
              value={calorieTarget}
              onChange={e => setCalorieTarget(e.target.value)}
              className={inputClass}
            />
          </div>
          <select
            value={goal}
            onChange={e => setGoal(e.target.value)}
            className={inputClass}
          >
            <option value="weight loss">Weight Loss</option>
            <option value="body recomposition">Body Recomposition</option>
            <option value="muscle gain">Muscle Gain</option>
            <option value="endurance">Endurance</option>
            <option value="general fitness">General Fitness</option>
          </select>
          <button
            type="submit"
            className="w-full bg-accent hover:bg-accent-dark text-white py-2.5 rounded-xl text-sm font-bold transition-colors"
          >
            Add Participant
          </button>
        </form>
      )}

      {/* Weight logging */}
      {participants.length > 0 && (
        <form
          onSubmit={handleWeightLog}
          className="bg-bg-card rounded-2xl border border-border p-4 mb-5"
        >
          <div className="flex items-center gap-2 mb-3">
            <Scale className="w-4 h-4 text-accent" />
            <span className="font-semibold text-sm">Log Weight</span>
          </div>
          <div className="flex gap-2.5">
            <select
              value={weightParticipantId}
              onChange={e => setWeightParticipantId(e.target.value)}
              className={`flex-1 ${inputClass}`}
            >
              <option value="">Select person...</option>
              {participants.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
            <input
              type="number"
              step="0.1"
              placeholder="lbs"
              value={weightValue}
              onChange={e => setWeightValue(e.target.value)}
              className={`w-20 ${inputClass}`}
            />
            <button
              type="submit"
              className="bg-accent hover:bg-accent-dark text-white px-4 py-2.5 rounded-xl text-sm font-bold transition-colors shrink-0"
            >
              Log
            </button>
          </div>
        </form>
      )}

      {/* Participant cards */}
      <div className="space-y-2.5">
        {participants.map(p => {
          const totalPoints = getParticipantTotalPoints(p.id)
          const latestWeight = getLatestWeight(p.id)
          const progress = getWeightProgress(p)

          return (
            <div
              key={p.id}
              className="bg-bg-card rounded-2xl border border-border p-4"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="font-semibold text-text-primary">{p.name}</div>
                  <div className="text-xs text-accent font-medium capitalize mt-0.5">
                    {p.goal}
                  </div>
                </div>
                <button
                  onClick={() => {
                    if (confirm(`Remove ${p.name} from the challenge?`)) {
                      onDelete(p.id)
                    }
                  }}
                  className="text-text-muted hover:text-danger transition-colors p-1"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2 text-xs">
                <div className="bg-bg-dark rounded-xl p-2.5 text-center">
                  <div className="text-text-muted flex items-center justify-center gap-1 mb-0.5">
                    <Target className="w-3 h-3" /> Points
                  </div>
                  <div className="font-bold text-accent text-base tabular-nums">{totalPoints}</div>
                </div>
                <div className="bg-bg-dark rounded-xl p-2.5 text-center">
                  <div className="text-text-muted flex items-center justify-center gap-1 mb-0.5">
                    <Scale className="w-3 h-3" /> Weight
                  </div>
                  <div className="font-bold text-base tabular-nums">
                    {latestWeight || p.currentWeight || '—'}
                  </div>
                </div>
                <div className="bg-bg-dark rounded-xl p-2.5 text-center">
                  <div className="text-text-muted flex items-center justify-center gap-1 mb-0.5">
                    <CalorieIcon className="w-3 h-3" /> Cal
                  </div>
                  <div className="font-bold text-base tabular-nums">{p.calorieTarget}</div>
                </div>
              </div>

              {progress !== null && (
                <div className="mt-3">
                  <div className="flex justify-between text-[10px] text-text-muted mb-1">
                    <span>{p.currentWeight} lbs</span>
                    <span className="text-accent font-semibold">{progress}%</span>
                    <span>{p.goalWeight} lbs</span>
                  </div>
                  <div className="h-1.5 bg-bg-dark rounded-full overflow-hidden">
                    <div
                      className="h-full bg-accent rounded-full transition-all duration-500"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {participants.length === 0 && (
        <div className="text-center py-16 text-text-muted text-sm">
          <Users className="w-10 h-10 mx-auto mb-3 opacity-40" />
          <p>No participants yet. Tap Add to start.</p>
        </div>
      )}
    </div>
  )
}
