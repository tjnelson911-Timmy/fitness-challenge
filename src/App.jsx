import { useState } from 'react'
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom'
import Layout from './components/Layout'
import Leaderboard from './pages/Leaderboard'
import DailyLog from './pages/DailyLog'
import History from './pages/History'
import Participants from './pages/Participants'
import Profile from './pages/Profile'
import { useStore } from './hooks/useStore'

function AppRoutes() {
  const store = useStore()
  const navigate = useNavigate()
  const [editingLog, setEditingLog] = useState(null)

  function handleEditLog(log) {
    setEditingLog(log)
    navigate('/log')
  }

  function handleClearEdit() {
    setEditingLog(null)
  }

  return (
    <Layout>
      <Routes>
        <Route
          path="/"
          element={<Leaderboard participants={store.participants} />}
        />
        <Route
          path="/log"
          element={
            <DailyLog
              participants={store.participants}
              onSave={store.saveDailyLog}
              editingLog={editingLog}
              onClearEdit={handleClearEdit}
            />
          }
        />
        <Route
          path="/history"
          element={
            <History
              participants={store.participants}
              dailyLogs={store.dailyLogs}
              onEditLog={handleEditLog}
            />
          }
        />
        <Route
          path="/profile/:id"
          element={
            <Profile
              participants={store.participants}
              dailyLogs={store.dailyLogs}
              weightLogs={store.weightLogs}
            />
          }
        />
        <Route
          path="/participants"
          element={
            <Participants
              participants={store.participants}
              onAdd={store.addParticipant}
              onUpdate={store.updateParticipant}
              onDelete={store.deleteParticipant}
              weightLogs={store.weightLogs}
              onAddWeight={store.addWeightLog}
            />
          }
        />
      </Routes>
    </Layout>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  )
}
