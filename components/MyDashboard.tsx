
import React, { useState, useEffect } from 'react';
import Modal from './Modal';
import { TEAMS } from '../constants';
import { Settings } from 'lucide-react';
import { getApi, getData, TEAM_IDS } from '../lib/api';
import { loadMyTeam, MAX_PLAYERS, removePlayer } from '../lib/myTeam';
import { TeamDailyStats } from './TeamDailyStats';

interface MyDashboardProps {
  favoriteTeam: string | null;
  onTeamChange: (team: string | null) => void;
  onFindTeamClick: () => void;
  onNewsClick: () => void;
  onAddPlayerClick: () => void;
  onRankClick?: () => void;
  onScheduleClick?: () => void;
}

// data/teams.json
interface TeamInfo {
  id: number;
  name: string;
  slogan: string;
  bookingUrl: string;
  rank: number;
  wdl: string;
  winRate: string;
}

// data/prediction/{id}.json
interface PlayerPredictionData {
  name: string;
  backNumber?: number;
  position: string;

  // --- 타자용 지표 ---
  predAvg?: number;
  predOps?: number;
  predHr?: number;
  avgDiff?: number;
  opsDiff?: number;
  hrDiff?: number;

  // --- 투수용 지표 ---
  probElite?: number;
  rolePercentileTop?: number;
  roleRank?: number;
  roleTotal?: number;
}

type Insight = PlayerPredictionData & { playerId: number; teamName: string };

interface NewsItem {
  title: string;
  description?: string;
  link?: string;
}

// HTML 태그 제거 및 따옴표 정리 유틸리티
const cleanText = (text: string) => text.replace(/<b>/g, '').replace(/<\/b>/g, '').replace(/&quot;/g, '"');

const MyDashboard: React.FC<MyDashboardProps> = ({ favoriteTeam, onTeamChange, onFindTeamClick, onNewsClick, onAddPlayerClick, onRankClick, onScheduleClick }) => {
  const [team, setTeam] = useState<TeamInfo | null>(null);
  const [players, setPlayers] = useState<Insight[]>([]);
  const [newsList, setNewsList] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'myPick' | 'teamStats'>('myPick');

  // Modal State
  const [modalState, setModalState] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    type: 'success' | 'confirm' | 'error';
    confirmText?: string;
    onConfirm?: () => void;
  }>({
    isOpen: false,
    title: '',
    message: '',
    type: 'success',
  });

  const closeModal = () => setModalState(prev => ({ ...prev, isOpen: false }));
  
  const loadPlayers = async () => {
    const saved = await Promise.allSettled(loadMyTeam().players.map(async p => ({
      ...await getData<PlayerPredictionData>(`prediction/${p.id}`),
      playerId: p.id,
      teamName: p.teamName,
    })));
    setPlayers(saved.flatMap(r => (r.status === 'fulfilled' ? [r.value] : [])));
  };

  useEffect(() => {
    let active = true;
    setNewsList([]);
    if (!favoriteTeam) {
      setLoading(false);
      return;
    }
    setLoading(true);
    Promise.all([getData<TeamInfo[]>('teams'), loadPlayers()])
      .then(([teams]) => active && setTeam(teams.find(t => t.name === favoriteTeam) ?? null))
      .catch(error => console.error('Failed to load dashboard:', error))
      .finally(() => active && setLoading(false));
    getApi<{ items: NewsItem[] }>(`news?team=${encodeURIComponent(favoriteTeam)}`)
      .then(news => active && setNewsList(news.items.slice(0, 3)))
      .catch(() => {});
    return () => { active = false; };
  }, [favoriteTeam]);

  const handleRemovePlayer = (playerId: number) => { 
    setModalState({
      isOpen: true,
      title: '선수 제거',
      message: '정말 이 선수를 대시보드에서 제거하시겠습니까?',
      type: 'confirm',
      onConfirm: () => {
        removePlayer(playerId);
        closeModal();
        loadPlayers();
      },
    });
  };

  const displayTeamName = favoriteTeam ?? '';
  const myTeam = TEAMS.find(t => t.koreanName === favoriteTeam);
  const teamColor = myTeam?.color || '#06b6d4';

  // 로딩 상태
  if (loading) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center animate-pulse">
        <div className="w-20 h-20 border-8 border-brand-accent border-t-transparent rounded-full animate-spin mb-8"></div>
        <p className="text-slate-400 text-xl font-light">AI가 데이터를 분석 중입니다...</p>
      </div>
    );
  }

  // --- 응원팀을 고르지 않은 경우 ---
  if (!favoriteTeam) {
    return (
      <div className="relative z-10 w-full animate-scale-up max-w-5xl mx-auto px-6 py-12 text-center">
        <h2 className="text-3xl md:text-5xl font-black text-white mb-6 break-keep">응원하는 팀을 골라 주세요</h2>
        <p className="text-slate-400 text-base md:text-xl mb-10 leading-relaxed break-keep">
          로그인 없이 바로 쓸 수 있습니다. 고른 팀과 선수는 이 브라우저에만 저장됩니다.
        </p>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-12">
          {TEAMS.map(t => (
            <button
              key={t.code}
              onClick={() => onTeamChange(t.koreanName!)}
              className="py-6 px-3 rounded-2xl bg-[#0a0f1e] border-2 text-white font-bold hover:-translate-y-1 transition-transform break-keep"
              style={{ borderColor: t.color }}
            >
              {t.koreanName}
            </button>
          ))}
        </div>
        <p className="text-slate-400 mb-4">아직 응원하는 팀이 없으신가요?</p>
        <button 
          onClick={onFindTeamClick}
          className="bg-gradient-to-r from-brand-accent to-brand-primary text-brand-dark font-black px-8 py-4 rounded-2xl text-lg hover:shadow-[0_0_40px_rgba(6,182,212,0.4)] transition-shadow"
        >
          나의 팀 찾기 (AI 매칭)
        </button>
      </div>
    );
  }

  if (!team) {
    return <p className="relative z-10 text-center text-slate-300 py-40">대시보드를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.</p>;
  }

  const slots = Array.from({ length: MAX_PLAYERS }, (_, i) => players[i] ?? null);

  return (
    <div className="relative z-10 w-full animate-scale-up pb-32">
      <div className="max-w-[1600px] mx-auto px-6 md:px-10 py-12">
        
        {/* 1. Header Section */}
        <header className="relative mb-16 rounded-[3rem] overflow-hidden border border-white/10 group shadow-2xl">
           {/* Dynamic Background */}
           <div 
             className="absolute inset-0 opacity-20 transition-all duration-1000"
             style={{ background: `linear-gradient(135deg, ${teamColor}, #020617 80%)` }}
           ></div>
           
           <div className="relative z-10 p-6 md:p-16 flex flex-col md:flex-row justify-between items-start md:items-end gap-8">
              {/* Settings Button - Top Right */}
              <div className="absolute top-4 right-4 md:top-8 md:right-8 z-50">
                <div className="relative">
                  <button
                    onClick={() => setIsSettingsOpen(!isSettingsOpen)}
                    className="p-2 md:p-3 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
                  >
                    <Settings className="w-6 h-6 md:w-8 md:h-8" />
                  </button>
                  
                  {/* Settings Dropdown */}
                  {isSettingsOpen && (
                    <div className="absolute top-full right-0 mt-2 w-48 bg-[#1a1f2e] border border-white/10 rounded-xl shadow-xl overflow-hidden z-50 animate-fade-in-up">
                      <button
                        onClick={() => {
                          setIsSettingsOpen(false);
                          onTeamChange(null);
                        }}
                        className="w-full px-4 py-3 text-left text-sm text-slate-200 hover:bg-white/10 transition-colors"
                      >
                        응원팀 바꾸기
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="relative">
                <div className="flex items-center gap-4 mb-4 md:mb-6">
                   <span 
                    className="px-3 py-1 md:px-4 md:py-1.5 rounded-lg text-xs font-black uppercase tracking-widest border"
                    style={{ borderColor: teamColor, color: teamColor, backgroundColor: `${teamColor}11` }}
                   >
                     My Favorite Team
                   </span>
                </div>
                {/* 한글 팀명 표시 */}
                <h1 className="text-4xl md:text-7xl leading-tight md:leading-tight font-black text-white uppercase italic tracking-tighter mb-4 md:mb-6">
                  {displayTeamName.split(' ')[0]} <span style={{ color: teamColor }}>{displayTeamName.split(' ')[1] || ''}</span>
                </h1>
                
                {/* 팀 슬로건 표시 */}
                {team.slogan && (
                  <div className="flex items-start gap-3 md:gap-4">
                     <svg className="w-6 h-6 md:w-8 md:h-8 text-white/40 mt-1 transform rotate-180" fill="currentColor" viewBox="0 0 24 24"><path d="M14.017 21L14.017 18C14.017 16.0548 14.5946 14.6596 15.6329 13.5651C16.8926 12.3023 18.5725 11.6667 21.0001 11.6667L21.0001 10.3333C18.6672 10.3333 16.9242 9.69769 15.6644 8.52906C14.6261 7.51909 14.0485 6.09503 14.0485 4L11.0485 4C11.0485 6.7454 11.8532 8.87708 13.4111 10.6667C12.0569 10.6667 10.7495 10.6667 9.98292 10.6667L9.98292 11.6667C10.6133 11.6667 11.7766 11.6667 12.969 11.6667C11.3813 13.5186 10.6133 15.6811 10.6133 18.25L10.6133 21L14.017 21ZM4.98292 21L4.98292 18C4.98292 16.0548 5.56052 14.6596 6.59877 13.5651C7.85848 12.3023 9.53837 11.6667 11.966 11.6667L11.966 10.3333C9.63309 10.3333 7.89012 9.69769 6.63032 8.52906C5.59207 7.51909 5.01446 6.09503 5.01446 4L2.01446 4C2.01446 6.7454 2.81912 8.87708 4.377 10.6667C3.02283 10.6667 1.71542 10.6667 0.948835 10.6667L0.948835 11.6667C1.57919 11.6667 2.74249 11.6667 3.93489 11.6667C2.34721 13.5186 1.57919 15.6811 1.57919 18.25L1.57919 21L4.98292 21Z" /></svg>
                     <p className="text-xl md:text-3xl text-slate-200 italic tracking-wide font-medium" style={{ textShadow: '0 4px 20px rgba(0,0,0,0.5)' }}>
                       {team.slogan}
                     </p>
                  </div>
                )}
              </div>

              {/* Rank Card inside Header */}
              <div 
                className="relative cursor-pointer group/rank transition-transform hover:scale-105"
                onClick={onRankClick}
              >
                <div className="bg-black/30 backdrop-blur-md border border-white/10 rounded-[1.5rem] md:rounded-[2rem] p-5 md:p-8 flex items-center gap-4 md:gap-10 min-w-full md:min-w-[320px] shadow-xl transition-all group-hover/rank:border-white/30 group-hover/rank:bg-black/40">
                   <div>
                      <span className="block text-xs md:text-sm text-slate-400 uppercase tracking-wide md:tracking-widest mb-1 font-bold whitespace-nowrap">2026 Final Rank</span>
                      <span className="text-4xl md:text-6xl font-black text-white italic">#{team.rank}</span>
                   </div>
                   <div className="h-12 md:h-16 w-[1px] bg-white/10"></div>
                   <div className="flex-1 md:flex-none">
                      <div className="flex justify-between w-full md:w-40 mb-2">
                        <span className="text-xs md:text-sm text-slate-400 whitespace-nowrap mr-3">Win Rate</span>
                        <span className="text-xs md:text-sm font-mono font-bold" style={{ color: teamColor }}>{team.winRate}</span>
                      </div>
                      <div className="w-full md:w-40 h-2 md:h-2.5 bg-slate-700 rounded-full overflow-hidden">
                        <div 
                          className="h-full rounded-full transition-all duration-1000" 
                          style={{ width: `${parseFloat(team.winRate) * 100}%`, backgroundColor: teamColor }}
                        ></div>
                      </div>
                      <p className="text-xs text-slate-500 mt-2 md:mt-3 text-right font-medium whitespace-nowrap">
                        {team.wdl}
                      </p>
                   </div>
                </div>
              </div>
           </div>
        </header>

        {/* Tabs */}
        <div className="flex gap-4 mb-8 border-b border-white/10 pb-4 overflow-x-auto hide-scrollbar">
          <button
            onClick={() => setActiveTab('myPick')}
            className={`shrink-0 px-6 py-3 rounded-xl font-bold text-base md:text-lg transition-all whitespace-nowrap ${
              activeTab === 'myPick'
                ? 'bg-brand-accent text-brand-dark shadow-[0_0_15px_rgba(6,182,212,0.4)]'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            내 라인업 (My Pick)
          </button>
          <button
            onClick={() => setActiveTab('teamStats')}
            className={`shrink-0 px-6 py-3 rounded-xl font-bold text-base md:text-lg transition-all whitespace-nowrap ${
              activeTab === 'teamStats'
                ? 'bg-brand-accent text-brand-dark shadow-[0_0_15px_rgba(6,182,212,0.4)]'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            팀 전체 기록 (Team Stats)
          </button>
        </div>

        {activeTab === 'teamStats' ? (
          <TeamDailyStats teamId={TEAM_IDS[favoriteTeam]} />
        ) : (
          <>
        {/* 2. Main Grid - Expanded Gap */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          
          {/* Left Column: Key Players (Span 2) */}
          <div className="lg:col-span-2 space-y-10">
            <div className="flex flex-wrap items-center justify-between gap-2 break-keep">
              <h3 className="text-3xl font-bold text-white flex items-center gap-3">
                <span className="w-2 h-8 rounded-full" style={{ backgroundColor: teamColor }}></span>
                나의 키 플레이어
              </h3>
              <span className="text-sm text-slate-500 font-mono">* 선수 미래 성적 예측 (시즌 종료 후 최종 성적을 예측합니다.)</span>
            </div>

            {/* 카드 높이 및 그리드 Gap 조정 */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {slots.map((insight, idx) => {
                // isEmpty 상태 처리
                if (!insight) {
                  return (
                    <div 
                      key={idx}
                      className="bg-[#0a0f1e]/40 border-2 border-dashed border-white/10 p-8 rounded-[2rem] flex flex-col items-center justify-center min-h-[450px] text-center gap-6 transition-all hover:border-white/30 hover:bg-[#0a0f1e]/60 group cursor-pointer relative overflow-hidden"
                      style={{ borderColor: `${teamColor}33` }}
                      onClick={onAddPlayerClick}
                    >
                      <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/20 pointer-events-none"></div>
                      
                      <div 
                        className="w-24 h-24 rounded-full flex items-center justify-center transition-all duration-500 group-hover:scale-110 shadow-2xl"
                        style={{ backgroundColor: `${teamColor}11`, border: `1px solid ${teamColor}33` }}
                      >
                        <svg className="w-10 h-10 transition-colors duration-300" style={{ color: teamColor }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
                        </svg>
                      </div>
                      
                      <div className="relative z-10">
                        <h4 className="text-xl font-bold text-white mb-3 group-hover:text-brand-accent transition-colors">선수 추가하기</h4>
                        <p className="text-sm text-slate-500 font-light leading-relaxed">
                          AI가 분석할 핵심 선수를 선택하여<br/>
                          <span className="font-bold text-slate-400">2026 시즌 성적</span>을 미리 확인하세요.
                        </p>
                      </div>
                      
                      <div 
                        className="px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-widest transition-all transform group-hover:translate-y-1"
                        style={{ backgroundColor: teamColor, color: '#000' }}
                      >
                        Add Player
                      </div>
                    </div>
                  );
                }

                const playerTeam = TEAMS.find(t => t.koreanName === insight.teamName);
                const cardColor = playerTeam?.color || teamColor;

                // Helper to format diff
                const renderDiff = (diff?: number, isReverse: boolean = false) => {
                    if (diff === undefined || diff === null) return null;
                    if (diff === 0) return <span className="text-slate-500 text-xs font-bold">-</span>;
                    
                    const isPositive = diff > 0;
                    const isGood = isReverse ? !isPositive : isPositive; // For ERA, lower is better (not implemented yet, but good practice)
                    const colorClass = isGood ? 'text-red-400' : 'text-blue-400'; // KBO style: Red is good (hot), Blue is bad (cold) usually? Or Green/Red? 
                    // Let's stick to: Red (+) / Blue (-) for generic stats like AVG/HR. 
                    // Wait, in baseball UI usually Red is hot/high, Blue is cold/low.
                    
                    return (
                        <span className={`text-xs font-bold flex items-center gap-0.5 ${diff > 0 ? 'text-red-400' : 'text-blue-400'}`}>
                            {diff > 0 ? '▲' : '▼'} {Math.abs(diff).toFixed(3).replace(/\.?0+$/, '')}
                        </span>
                    );
                };

                return (
                  <div 
                    key={idx}
                    className="bg-[#0a0f1e]/80 border border-white/5 p-0 rounded-[2rem] relative overflow-hidden group hover:-translate-y-2 transition-all duration-300 flex flex-col min-h-[450px]"
                    style={{ borderColor: `${cardColor}44`, boxShadow: `0 0 30px -10px ${cardColor}22` }}
                  >
                    {/* Header Background */}
                    <div className="absolute top-0 left-0 right-0 h-32 opacity-20" style={{ background: `linear-gradient(180deg, ${cardColor}, transparent)` }}></div>
                    
                    {/* Content Container */}
                    <div className="relative z-10 flex flex-col h-full p-6 md:p-8">
                      
                      {/* Top Row: Position & Team */}
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center gap-3">
                            <span className="px-3 py-1 bg-white/10 backdrop-blur-md rounded-lg text-xs font-bold text-white border border-white/10">
                                {insight.position}
                            </span>
                            <span className="text-xs font-bold tracking-widest uppercase text-white/60">
                                {playerTeam?.name}
                            </span>
                        </div>
                        <button 
                            onClick={(e) => {
                                e.stopPropagation();
                                handleRemovePlayer(insight.playerId);
                            }}
                            className="text-slate-600 hover:text-red-400 transition-colors p-1"
                            title="선수 제거"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>
                      </div>

                      {/* Player Name */}
                      <div className="mb-6 md:mb-8">
                          <h4 className="text-3xl md:text-4xl font-black text-white italic tracking-tighter leading-none mb-1">
                              {insight.backNumber && (
                                  <span className="text-xl md:text-2xl text-white/40 mr-2 not-italic">{insight.backNumber}</span>
                              )}
                              {insight.name}
                          </h4>
                          <p className="text-xs text-slate-500 font-light">2026 Season Prediction</p>
                      </div>

                      {/* Stats Grid */}
                      <div className="flex-1 space-y-4">
                        {insight.predAvg != null ? (
                            // --- Batter Stats ---
                            <>
                                <div className="bg-white/5 rounded-2xl p-4 border border-white/5 flex items-center justify-between">
                                    <div>
                                        <span className="text-xs text-slate-500 font-bold uppercase block mb-1">AVG</span>
                                        <div className="flex items-end gap-2">
                                            <span className="text-2xl font-black text-white tracking-tight">{insight.predAvg.toFixed(3)}</span>
                                            {renderDiff(insight.avgDiff)}
                                        </div>
                                    </div>
                                    <div className="h-8 w-[1px] bg-white/10"></div>
                                    <div className="text-right">
                                        <span className="text-xs text-slate-500 font-bold uppercase block mb-1">HR</span>
                                        <div className="flex items-end justify-end gap-2">
                                            <span className="text-2xl font-black text-white tracking-tight">{insight.predHr}</span>
                                            {renderDiff(insight.hrDiff)}
                                        </div>
                                    </div>
                                </div>
                                <div className="bg-white/5 rounded-2xl p-4 border border-white/5">
                                    <div className="flex justify-between items-end mb-2">
                                        <span className="text-xs text-slate-500 font-bold uppercase">OPS</span>
                                        {renderDiff(insight.opsDiff)}
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-3xl font-black italic" style={{ color: cardColor }}>{insight.predOps?.toFixed(3)}</span>
                                        <div className="flex flex-col items-end">
                                            <span className="text-xs text-slate-500 uppercase">vs Last Season</span>
                                        </div>
                                    </div>
                                    {/* Simple Bar for OPS context (dummy scale 0.6 to 1.1) */}
                                    <div className="w-full h-1.5 bg-slate-700/50 rounded-full mt-3 overflow-hidden">
                                        <div 
                                            className="h-full rounded-full" 
                                            style={{ 
                                                width: `${Math.min(100, Math.max(0, ((insight.predOps || 0) - 0.6) / 0.5 * 100))}%`, 
                                                backgroundColor: cardColor 
                                            }}
                                        ></div>
                                    </div>
                                </div>
                            </>
                        ) : (
                            // --- Pitcher Stats ---
                            <>
                                <div className="bg-white/5 rounded-2xl p-4 border border-white/5">
                                    <span className="text-xs text-slate-500 font-bold uppercase block mb-2">Elite Probability</span>
                                    <div className="flex items-end justify-between">
                                        <span className="text-3xl font-black text-white italic">
                                            {insight.probElite ? (insight.probElite * 100).toFixed(1) : '0.0'}%
                                        </span>
                                        <span className="text-xs text-slate-400 mb-1">Top Tier Potential</span>
                                    </div>
                                    <div className="w-full h-1.5 bg-slate-700/50 rounded-full mt-3 overflow-hidden">
                                        <div 
                                            className="h-full rounded-full" 
                                            style={{ 
                                                width: `${(insight.probElite || 0) * 100}%`, 
                                                backgroundColor: cardColor 
                                            }}
                                        ></div>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="bg-white/5 rounded-2xl p-4 border border-white/5">
                                        <span className="text-xs text-slate-500 font-bold uppercase block mb-1">Role Rank</span>
                                        <span className="text-xl font-black text-white block">
                                            {insight.roleRank}<span className="text-sm text-slate-500 font-normal">/{insight.roleTotal}</span>
                                        </span>
                                    </div>
                                    <div className="bg-white/5 rounded-2xl p-4 border border-white/5">
                                        <span className="text-xs text-slate-500 font-bold uppercase block mb-1">Top %</span>
                                        <span className="text-xl font-black text-white block">
                                            {insight.rolePercentileTop ? (insight.rolePercentileTop).toFixed(1) : '-'}%
                                        </span>
                                    </div>
                                </div>
                            </>
                        )}
                      </div>

                    </div>
                  </div>
                );
              })}
            </div>

            {/* Additional Chart */}
            <div className="bg-[#0a0f1e]/60 border border-white/5 rounded-[2rem] p-10 flex flex-col md:flex-row gap-10 items-center">
               <div className="flex-1 space-y-5">
                  <h4 className="text-xl font-bold text-white">2026 시즌 경기 결과</h4>
                  <p className="text-slate-400 text-base font-light leading-relaxed">
                    시즌이 끝났습니다. 월별 일정에서 우리 팀의 경기 결과를 다시 볼 수 있습니다.
                  </p>
                  <button 
                    onClick={onScheduleClick}
                    className="text-sm font-bold uppercase tracking-widest flex items-center gap-2 mt-4 hover:opacity-80 transition-opacity" 
                    style={{ color: teamColor }}
                  >
                    경기 일정 & 결과 보기 <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
                  </button>
               </div>
               <div className="w-full md:w-64 h-40 bg-slate-800/50 rounded-2xl flex items-center justify-center border border-white/5 relative overflow-hidden group">
                  <svg className="w-20 h-20 opacity-50 group-hover:opacity-100 transition-opacity" style={{ color: teamColor }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
               </div>
            </div>
          </div>

          {/* Right Column: Mini News & Quick Links */}
          <div className="space-y-10">
            <div className="flex items-center justify-between">
              <h3 className="text-3xl font-bold text-white">Latest News</h3>
              <button 
                onClick={onNewsClick}
                className="text-sm text-slate-500 hover:text-white transition-colors font-bold"
              >
                더보기
              </button>
            </div>
            
            <div className="bg-[#0a0f1e]/80 border border-white/5 rounded-[2rem] p-8 space-y-8">
               {newsList.length > 0 ? (
                 newsList.map((item, i) => (
                   <a 
                     key={i} 
                     href={item.link || '#'} 
                     target="_blank" 
                     rel="noopener noreferrer" 
                     className="group cursor-pointer block"
                   >
                      <div className="flex justify-between items-start mb-3">
                         <span className="text-xs text-slate-500 border border-white/10 px-2 py-0.5 rounded font-bold">TODAY</span>
                      </div>
                      <h5 className="text-base font-bold text-slate-200 group-hover:text-white transition-colors line-clamp-2 mb-2 leading-snug">
                         {cleanText(item.title)}
                      </h5>
                      <p className="text-sm text-slate-500 line-clamp-1">
                        {item.description ? cleanText(item.description) : '상세 내용은 기사 본문에서 확인하세요.'}
                      </p>
                   </a>
                 ))
               ) : (
                 <div className="text-center py-10">
                   <p className="text-slate-500 text-sm">최근 뉴스가 없습니다.</p>
                 </div>
               )}
            </div>

            {/* Ticket Booking Link */}
            <a 
              href={team.bookingUrl} 
              target="_blank" 
              rel="noopener noreferrer"
              className="block p-8 rounded-[2rem] border border-white/5 relative overflow-hidden group cursor-pointer transition-all hover:brightness-110" 
              style={{ backgroundColor: `${teamColor}11` }}
            >
               <div className="relative z-10 flex justify-between items-center">
                  <div>
                    <h4 className="font-bold text-white mb-1 text-lg">직관 티켓 예매</h4>
                    <p className="text-sm text-slate-400">구단 예매 페이지로 이동합니다.</p>
                  </div>
                  <div className="w-12 h-12 rounded-full bg-white text-black flex items-center justify-center transform group-hover:scale-110 transition-transform shadow-lg">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" /></svg>
                  </div>
               </div>
            </a>
          </div>

        </div>
        </>
        )}
      </div>

      {/* Modal */}
      <Modal
        isOpen={modalState.isOpen}
        onClose={closeModal}
        title={modalState.title}
        message={modalState.message}
        type={modalState.type}
        onConfirm={modalState.onConfirm}
      />
    </div>
  );
};

export default MyDashboard;
