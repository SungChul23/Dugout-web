
import { Team, Feature } from './types';

export const TEAMS: Team[] = [
  { 
    id: '1', 
    name: 'KIA TIGERS', 
    koreanName: 'KIA 타이거즈',
    code: 'KIA', 
    rank: 3, 
    winRate: 0.556, 
    gamesBehind: 12.5, 
    color: '#EA0029', // KIA Red
    ticketUrl: 'https://www.ticketlink.co.kr/sports/137/58'
  },
  { 
    id: '2', 
    name: 'SAMSUNG LIONS', 
    koreanName: '삼성 라이온즈',
    code: 'SAMSUNG', 
    rank: 2, 
    winRate: 0.589, 
    gamesBehind: 8.0, 
    color: '#074CA1', // Samsung Blue
    ticketUrl: 'https://www.ticketlink.co.kr/sports/137/57'
  },
  { 
    id: '3', 
    name: 'LG TWINS', 
    koreanName: 'LG 트윈스',
    code: 'LG', 
    rank: 4, 
    winRate: 0.545, 
    gamesBehind: 14.0, 
    color: '#C30452', // LG Magenta
    ticketUrl: 'https://www.ticketlink.co.kr/sports/137/59'
  },
  { 
    id: '4', 
    name: 'DOOSAN BEARS', 
    koreanName: '두산 베어스',
    code: 'DOOSAN', 
    rank: 5, 
    winRate: 0.525, 
    gamesBehind: 17.0, 
    color: '#1A1748', // Brighter Doosan Navy
    ticketUrl: 'https://ticket.interpark.com/Contents/Sports/GoodsInfo?SportsCode=07001&TeamCode=PB004'
  },
  { 
    id: '5', 
    name: 'KT WIZ', 
    koreanName: 'KT 위즈',
    code: 'KT', 
    rank: 1, 
    winRate: 0.647, 
    gamesBehind: 0.0, 
    color: '#FFFFFF', // KT White (changed from Black for visibility)
    ticketUrl: 'https://www.ticketlink.co.kr/sports/137/62'
  },
  { 
    id: '6', 
    name: 'SSG LANDERS', 
    koreanName: 'SSG 랜더스',
    code: 'SSG', 
    rank: 6, 
    winRate: 0.468, 
    gamesBehind: 25.0, 
    color: '#CE0E2D', // SSG Red
    ticketUrl: 'https://www.ticketlink.co.kr/sports/137/476'
  },
  { 
    id: '7', 
    name: 'HANWHA EAGLES', 
    koreanName: '한화 이글스',
    code: 'HANWHA', 
    rank: 9, 
    winRate: 0.407, 
    gamesBehind: 33.5, 
    color: '#FF6600', // Hanwha Orange
    ticketUrl: 'https://www.ticketlink.co.kr/sports/137/63'
  },
  { 
    id: '8', 
    name: 'LOTTE GIANTS', 
    koreanName: '롯데 자이언츠',
    code: 'LOTTE', 
    rank: 7, 
    winRate: 0.454, 
    gamesBehind: 27.0, 
    color: '#1E3A8A', // Brighter Lotte Navy
    ticketUrl: 'https://www.giantsclub.com/html/?pcode=339'
  },
  { 
    id: '9', 
    name: 'NC DINOS', 
    koreanName: 'NC 다이노스',
    code: 'NC', 
    rank: 8, 
    winRate: 0.451, 
    gamesBehind: 27.5, 
    color: '#315288', // NC Marine Blue
    ticketUrl: 'https://www.ncdinos.com/homepage.do'
  },
  { 
    id: '10', 
    name: 'KIWOOM HEROES', 
    koreanName: '키움 히어로즈',
    code: 'KIWOOM', 
    rank: 10, 
    winRate: 0.357, 
    gamesBehind: 40.5, 
    color: '#570514', // Kiwoom Burgundy
    ticketUrl: 'https://ticket.interpark.com/Contents/Sports/GoodsInfo?SportsCode=07001&TeamCode=PB003'
  },
];

export const FEATURES: Feature[] = [
  { id: '1', category: 'Game Data Center', title: 'KBO 팀/성적 순위', description: '실제 기록과 AI 보정 지표를 비교 분석' },
  { id: '2', category: 'Game Data Center', title: '경기 일정 & 결과', description: '전 구단 월별 경기 일정과 결과 확인' },
  { id: '3', category: 'Game Data Center', title: 'KBO 뉴스', description: '구단별 최신 기사 모아 보기' },
  { id: '4', category: 'AI Predictive Insight', title: '선수 미래 성적 예측', description: '타율·OPS·엘리트 투수 등 시즌 종료 시점 성적 시뮬레이션' },
  { id: '5', category: 'AI Predictive Insight', title: '골든글러브 수상 예측', description: '데이터 기반 수상 확률 산출' },
  { id: '6', category: 'AI Predictive Insight', title: 'FA 시장 등급 분석', description: '예비 FA 선수의 가치와 리스크를 정량적으로 분석' },
  { id: '7', category: 'Fan Experience', title: '구단별 티켓 예매', description: '각 구단 예매 사이트 바로가기' },
  { id: '8', category: 'Fan Experience', title: '나의 팀 찾기', description: '당신의 야구취향 데이터를 분석해 가장 잘 맞는 구단을 추천' },
  { id: '9', category: 'Fan Experience', title: '야구 용어 & 룰 가이드', description: '초보부터 마니아까지, 야구를 구조적으로 이해하는 가이드' },
];
