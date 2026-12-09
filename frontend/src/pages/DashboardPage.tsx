import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import type { User } from '../api/auth'
import { deleteGameResultById, fetchGameResults, type GameResult,} from '../api/gameResults'
import type { LobbyResponse } from '../socket/lobby'
import { socket } from '../socket/socket'
import PageLayout from '../components/PageLayout'

interface DashboardPageProps {
  user: User & { id?: string; _id?: string }
  onLogout: () => void
}

export default function DashboardPage({ user, onLogout }: DashboardPageProps) {
  const navigate = useNavigate()
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState('')

  const [results, setResults] = useState<GameResult[]>([])
  const [loadingResults, setLoadingResults] = useState(true)
  const [resultsError, setResultsError] = useState('')
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const name = user.firstName || user.login
  const userId = user.id || user._id

  useEffect(() => {
    if (!userId) {
      setLoadingResults(false)
      return
    }

    let active = true
    setLoadingResults(true)
    setResultsError('')

    fetchGameResults(userId)
      .then((data) => {
        if (active) setResults(data)
      })
      .catch(() => {
        if (active) setResultsError('Could not load past game results.')
      })
      .finally(() => {
        if (active) setLoadingResults(false)
      })

    return () => {
      active = false
    }
  }, [userId])

  function createLobby() {
    if (creating) return

    setCreating(true)
    setError('')

    socket.timeout(5000).emit(
      'game:create',
      {},
      (err: Error | null, response: LobbyResponse) => {
        setCreating(false)
        if (err || !response?.success || !response.lobby) {
          setError(response?.error || 'Unable to create lobby! :(')
          return
        }
        navigate(`/host/${response.lobby.code}`)
      }
    )
  }

  async function handleDelete(id?: string) {
    if (!id || deletingId) return;
    setDeletingId(id);
    setResultsError('');
  
    try {
      await deleteGameResultById(id);
      setResults((prev) => prev.filter((game) => game._id !== id));
    } catch {
      setResultsError('Unable to delete game result.');
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <PageLayout>
      <h1 className="text-truncate">Wassup, {name}!</h1>

      <section className="card mb-4" aria-labelledby="host-heading">
        <div className="card-body p-4">
          <h2 className="card-title" id="host-heading">Host a game</h2>
          <p className="text-body-secondary">Create a lobby, share its code, and start when everyone's in.</p>
          {/* TODO (API): Create the game before opening its lobby. */}
          <button
            className="btn btn-dark w-100"
            type="button"
            onClick={createLobby}
            disabled={creating}
          >
            {creating ? 'Creating lobby...' : 'Create lobby!'}
          </button>
          {error && (
            <p className="text-danger mt-3" role="alert">
              {error}
            </p>
          )}
          {/* Log out sits under the main button, where the other account pages keep their links. */}
          <p className="mt-3 mb-0 text-center">
            <button className="btn btn-link p-0 align-baseline" type="button" onClick={onLogout}>
              Log out
            </button>
          </p>
        </div>
      </section>

      {/* 
      <section className="card" aria-labelledby="results-heading">
        <div className="card-body p-4">
          <h2 className="card-title" id="results-heading">Past game results</h2>

          {loadingResults && (
            <p className="text-body-secondary mb-0">Loading game results...</p>
          )}

          {resultsError && (
            <p className="text-danger mb-3" role="alert">
              {resultsError}
            </p>
          )}

          {!loadingResults && results.length === 0 && !resultsError && (
            <p className="text-body-secondary mb-0">No games played yet.</p>
          )}

          {!loadingResults && results.length > 0 && (
            <div className="d-flex flex-column gap-3 mt-3">
              {results.map((game) => (
                <div key={game._id} className="border rounded p-3">
                  <div className="d-flex justify-content-between align-items-start gap-2">
                    <div>
                      <h3 className="h6 mb-1">Winner: {game.winningTeam}</h3>
                      {game.createdAt && (
                        <small className="text-body-secondary">
                          {new Date(game.createdAt).toLocaleString()}
                        </small>
                      )}
                    </div>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => handleDelete(game._id)}
                      disabled={deletingId === game._id}
                    >
                      {deletingId === game._id ? 'Deleting...' : 'Delete'}
                    </button>
                  </div>

                  {game.players?.length > 0 && (
                    <ul className="list-unstyled mt-2 mb-2 small">
                      {game.players.map((player) => (
                        <li key={player._id}>
                          <strong>{player.name}</strong> ({player.team}) — ATK {player.attackClicks} / BLK {player.blockClicks} / HEAL {player.healClicks}
                        </li>
                      ))}
                    </ul>
                  )}

                  {game.items?.length > 0 && (
                    <div className="small text-body-secondary">
                      Items: {game.items.map((item) => `${item.name} (${item.team})`).join(', ')}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
      */}
    </PageLayout>
  )
}
