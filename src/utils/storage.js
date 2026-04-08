const STORAGE_KEYS = {
  PARTICIPANTS: 'fc_participants',
  DAILY_LOGS: 'fc_daily_logs',
  WEIGHT_LOGS: 'fc_weight_logs',
}

function load(key) {
  try {
    const data = localStorage.getItem(key)
    return data ? JSON.parse(data) : null
  } catch {
    return null
  }
}

function save(key, data) {
  localStorage.setItem(key, JSON.stringify(data))
}

// Participants
export function getParticipants() {
  return load(STORAGE_KEYS.PARTICIPANTS) || []
}

export function saveParticipants(participants) {
  save(STORAGE_KEYS.PARTICIPANTS, participants)
}

export function addParticipant(participant) {
  const participants = getParticipants()
  const newParticipant = {
    ...participant,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  }
  participants.push(newParticipant)
  saveParticipants(participants)
  return newParticipant
}

export function updateParticipant(id, updates) {
  const participants = getParticipants()
  const idx = participants.findIndex(p => p.id === id)
  if (idx !== -1) {
    participants[idx] = { ...participants[idx], ...updates }
    saveParticipants(participants)
  }
  return participants[idx]
}

export function deleteParticipant(id) {
  const participants = getParticipants().filter(p => p.id !== id)
  saveParticipants(participants)
  // Also clean up their logs
  const logs = getDailyLogs().filter(l => l.participantId !== id)
  save(STORAGE_KEYS.DAILY_LOGS, logs)
  const weightLogs = getWeightLogs().filter(l => l.participantId !== id)
  save(STORAGE_KEYS.WEIGHT_LOGS, weightLogs)
}

// Daily Logs
export function getDailyLogs() {
  return load(STORAGE_KEYS.DAILY_LOGS) || []
}

export function getLogForDate(participantId, date) {
  const logs = getDailyLogs()
  return logs.find(l => l.participantId === participantId && l.date === date) || null
}

export function saveDailyLog(log) {
  const logs = getDailyLogs()
  const existingIdx = logs.findIndex(
    l => l.participantId === log.participantId && l.date === log.date
  )

  const exercisePoints = Math.min(2, Math.floor(log.exerciseMinutes / 30))
  const weightBonus = (log.weight != null && log.weight !== '' && Number(log.weight) > 0) ? 0.5 : 0
  const totalPoints =
    exercisePoints +
    (log.caloriesMet ? 1 : 0) +
    (log.stepsMet ? 1 : 0) +
    (log.hydrationMet ? 1 : 0) +
    weightBonus

  const entry = {
    ...log,
    exercisePoints,
    weightBonus,
    totalPoints,
    updatedAt: new Date().toISOString(),
  }

  if (existingIdx !== -1) {
    logs[existingIdx] = entry
  } else {
    entry.id = crypto.randomUUID()
    logs.push(entry)
  }

  save(STORAGE_KEYS.DAILY_LOGS, logs)
  return entry
}

// Weight Logs
export function getWeightLogs() {
  return load(STORAGE_KEYS.WEIGHT_LOGS) || []
}

export function addWeightLog(participantId, date, weight) {
  const logs = getWeightLogs()
  const existingIdx = logs.findIndex(
    l => l.participantId === participantId && l.date === date
  )

  const entry = { participantId, date, weight, loggedAt: new Date().toISOString() }

  if (existingIdx !== -1) {
    logs[existingIdx] = entry
  } else {
    entry.id = crypto.randomUUID()
    logs.push(entry)
  }

  save(STORAGE_KEYS.WEIGHT_LOGS, logs)
  return entry
}

// Computed helpers
export function getParticipantTotalPoints(participantId) {
  const logs = getDailyLogs().filter(l => l.participantId === participantId)
  return logs.reduce((sum, l) => sum + l.totalPoints, 0)
}

export function getParticipantStreak(participantId) {
  const logs = getDailyLogs()
    .filter(l => l.participantId === participantId && l.totalPoints > 0)
    .map(l => l.date)
    .sort()
    .reverse()

  if (logs.length === 0) return 0

  let streak = 0
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  let checkDate = new Date(today)

  // Check if today or yesterday has a log (allow for not having logged today yet)
  const todayStr = formatDate(checkDate)
  const yesterdayDate = new Date(checkDate)
  yesterdayDate.setDate(yesterdayDate.getDate() - 1)
  const yesterdayStr = formatDate(yesterdayDate)

  if (!logs.includes(todayStr)) {
    if (!logs.includes(yesterdayStr)) return 0
    checkDate = yesterdayDate
  }

  while (true) {
    const dateStr = formatDate(checkDate)
    if (logs.includes(dateStr)) {
      streak++
      checkDate.setDate(checkDate.getDate() - 1)
    } else {
      break
    }
  }

  return streak
}

export function getTodayPoints(participantId) {
  const today = formatDate(new Date())
  const log = getLogForDate(participantId, today)
  return log ? log.totalPoints : 0
}

export function formatDate(date) {
  const d = new Date(date)
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function getWeeklyPoints(participantId) {
  const logs = getDailyLogs().filter(l => l.participantId === participantId)
  const weeks = {}

  logs.forEach(log => {
    const date = new Date(log.date + 'T00:00:00')
    const weekStart = new Date(date)
    weekStart.setDate(date.getDate() - date.getDay())
    const weekKey = formatDate(weekStart)
    weeks[weekKey] = (weeks[weekKey] || 0) + log.totalPoints
  })

  return Object.entries(weeks)
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([week, points]) => ({ week, points }))
}
