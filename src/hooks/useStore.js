import { useState, useCallback } from 'react'
import {
  getParticipants,
  addParticipant,
  updateParticipant,
  deleteParticipant,
  getDailyLogs,
  saveDailyLog,
  getWeightLogs,
  addWeightLog,
} from '../utils/storage'

export function useStore() {
  const [participants, setParticipants] = useState(getParticipants)
  const [dailyLogs, setDailyLogs] = useState(getDailyLogs)
  const [weightLogs, setWeightLogs] = useState(getWeightLogs)

  const refresh = useCallback(() => {
    setParticipants(getParticipants())
    setDailyLogs(getDailyLogs())
    setWeightLogs(getWeightLogs())
  }, [])

  const handleAddParticipant = useCallback((data) => {
    addParticipant(data)
    setParticipants(getParticipants())
  }, [])

  const handleUpdateParticipant = useCallback((id, data) => {
    updateParticipant(id, data)
    setParticipants(getParticipants())
  }, [])

  const handleDeleteParticipant = useCallback((id) => {
    deleteParticipant(id)
    setParticipants(getParticipants())
    setDailyLogs(getDailyLogs())
    setWeightLogs(getWeightLogs())
  }, [])

  const handleSaveDailyLog = useCallback((log) => {
    saveDailyLog(log)
    setDailyLogs(getDailyLogs())
  }, [])

  const handleAddWeightLog = useCallback((participantId, date, weight) => {
    addWeightLog(participantId, date, weight)
    setWeightLogs(getWeightLogs())
  }, [])

  return {
    participants,
    dailyLogs,
    weightLogs,
    refresh,
    addParticipant: handleAddParticipant,
    updateParticipant: handleUpdateParticipant,
    deleteParticipant: handleDeleteParticipant,
    saveDailyLog: handleSaveDailyLog,
    addWeightLog: handleAddWeightLog,
  }
}
