// 로그인 대신 응원 팀과 관심 선수를 이 브라우저에만 저장한다.
import { TEAM_IDS } from './api';

export interface SavedPlayer {
  id: number;
  teamName: string;
}

export interface MyTeam {
  team: string | null;
  players: SavedPlayer[];
}

const KEY = 'dugout_my_team';
export const MAX_PLAYERS = 3;

export function loadMyTeam(): MyTeam {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
    return {
      team: saved.team in TEAM_IDS ? saved.team : null,
      players: Array.isArray(saved.players)
        ? saved.players.filter((p: SavedPlayer) => Number.isInteger(p?.id) && p.teamName in TEAM_IDS).slice(0, MAX_PLAYERS)
        : [],
    };
  } catch {
    return { team: null, players: [] };
  }
}

function save(next: MyTeam) {
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // 저장이 막힌 브라우저에서는 새로고침하면 초기화된다
  }
}

export const saveTeam = (team: string | null) => save({ ...loadMyTeam(), team });

/** 추가하지 못하면 이유를 돌려준다. */
export function addPlayer(player: SavedPlayer): string | null {
  const mine = loadMyTeam();
  if (mine.players.some(p => p.id === player.id)) return '이미 대시보드에 추가된 선수입니다.';
  if (mine.players.length >= MAX_PLAYERS) return `선수는 최대 ${MAX_PLAYERS}명까지 추가할 수 있습니다. 대시보드에서 한 명을 제거한 뒤 다시 시도해 주세요.`;
  save({ ...mine, players: [...mine.players, player] });
  return null;
}

export function removePlayer(id: number) {
  const mine = loadMyTeam();
  save({ ...mine, players: mine.players.filter(p => p.id !== id) });
}
