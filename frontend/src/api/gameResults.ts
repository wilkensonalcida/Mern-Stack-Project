export interface GameResultItem {
    _id?: string;
    name: string;
    team: string;
  }
  
  export interface GameResultPlayer {
    _id?: string;
    name: string;
    team: string;
    attackClicks: number;
    blockClicks: number;
    healClicks: number;
  }
  
  export interface GameResult {
    _id?: string;
    userId?: string;
    winningTeam: string;
    createdAt?: string;
    items: GameResultItem[];
    players: GameResultPlayer[];
  }
  
  export async function fetchGameResults(userId: string): Promise<GameResult[]> {
    const res = await fetch(`/api/users/${encodeURIComponent(userId)}/gameResults`, {
      credentials: 'include',
    });
    if (!res.ok) {
      throw new Error('Failed to load game results');
    }
    return res.json();
  }
  
  export async function deleteGameResultById(id: string): Promise<void> {
    const res = await fetch(`/api/gameResults/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      credentials: 'include',
    });
    if (!res.ok) {
      throw new Error('Failed to delete game result');
    }
  }