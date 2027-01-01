
import React, { lazy, Suspense, useEffect, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { loadMyTeam, saveTeam } from './lib/myTeam';
import { getApi } from './lib/api';
import { countVisit } from './lib/visit';
import Navbar from './components/Navbar';
import AnalysisRing from './components/AnalysisRing';
import Ticker from './components/Ticker';
import FeaturesSection from './components/FeaturesSection';
import Footer from './components/Footer';

// 화면마다 파일을 나눠, 첫 화면에서는 필요한 것만 받는다
const TicketReservation = lazy(() => import('./components/TicketReservation'));
const GuidePage = lazy(() => import('./components/GuidePage'));
const KboNews = lazy(() => import('./components/KboNews'));
const MyDashboard = lazy(() => import('./components/MyDashboard'));
const FindMyTeam = lazy(() => import('./components/FindMyTeam'));
const GameSchedule = lazy(() => import('./components/GameSchedule'));
const TeamPlayerStats = lazy(() => import('./components/TeamPlayerStats'));
const PlayerPrediction = lazy(() => import('./components/PlayerPrediction'));
const FaAnalysis = lazy(() => import('./components/FaAnalysis'));
const GoldenGlove = lazy(() => import('./components/GoldenGlove'));
const Postseason = lazy(() => import('./components/Postseason'));
const NoticeModal = lazy(() => import('./components/NoticeModal'));
const ChatBot = lazy(() => import('./components/ChatBot'));

const VIEWS = ['home', 'tickets', 'guide', 'news', 'dashboard', 'findTeam', 'schedule', 'stats', 'prediction', 'faAnalysis', 'goldenglove', 'postseason'] as const;
type View = typeof VIEWS[number];

function App() {
  const [view, setView] = useState<View>('home');
  const [favoriteTeam, setFavoriteTeam] = useState<string | null>(() => loadMyTeam().team);
  const [showNotice, setShowNotice] = useState(false);
  const [visitCount, setVisitCount] = useState<number | null>(null);

  useEffect(() => {
    // 먼저 지금까지의 방문자 수를 보여 주고, 실제로 화면을 보면 이번 방문을 더한다. 늦게 온 작은 값으로 되돌리지 않는다
    const show = (count: number) => setVisitCount(now => Math.max(now ?? 0, count));
    getApi<{ count: number }>('visits/today')
      .then(data => show(data.count))
      .catch(() => {}); // 실패하면 방문자 수 영역을 숨긴다
    return countVisit(show);
  }, []);

  const navigateToHome = () => setView('home');

  const handleMenuClick = (targetView: string) => {
    if (!VIEWS.includes(targetView as View)) return;
    setView(targetView as View);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTeamChange = (team: string | null) => {
    saveTeam(team);
    setFavoriteTeam(team);
  };

  const handleFeatureClick = (id: string) => {
    if (id === '1') handleMenuClick('stats');
    else if (id === '2') handleMenuClick('schedule');
    else if (id === '3') handleMenuClick('news');
    else if (id === '4') handleMenuClick('prediction'); 
    else if (id === '5') handleMenuClick('goldenglove');
    else if (id === '6') handleMenuClick('faAnalysis'); // ID 6: FA 시장 등급 분석
    else if (id === '7') handleMenuClick('tickets');
    else if (id === '8') handleMenuClick('findTeam');
    else if (id === '9') handleMenuClick('guide');
    else alert('해당 기능은 준비 중입니다.');
  };

  return (
    <div className="min-h-screen bg-brand-dark text-white font-sans selection:bg-brand-accent/30 selection:text-white">
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-20%] left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-brand-primary/10 rounded-full blur-[120px]"></div>
        <div className="absolute top-[20%] right-[-10%] w-[500px] h-[500px] bg-brand-accent/5 rounded-full blur-[100px]"></div>
      </div>

      <Navbar 
        favoriteTeam={favoriteTeam}
        onLogoClick={navigateToHome} 
        onProfileClick={() => handleMenuClick('dashboard')}
        onNavigate={handleMenuClick}
        onNoticeClick={() => setShowNotice(true)}
      />

      <AnimatePresence>
        {showNotice && <Suspense fallback={null}><NoticeModal onClose={() => setShowNotice(false)} /></Suspense>}
      </AnimatePresence>

      <main className="relative pt-20 md:pt-28 pb-12 overflow-hidden min-h-[calc(100vh-80px)]">
        {view === 'home' && (
          <div className="animate-fade-in-up">
            <div className="relative z-10 text-center px-4 mb-4 md:mb-8 pt-4 md:pt-16">
              <div className="flex flex-wrap items-center justify-center gap-3 md:gap-4 mb-6 md:mb-8">
                <div className="inline-flex items-center space-x-2.5 bg-white/10 border border-white/20 rounded-full px-4 py-2 md:px-5 md:py-2.5 backdrop-blur-md shadow-md">
                  <span className="w-2.5 h-2.5 md:w-3 md:h-3 rounded-full bg-emerald-400 animate-pulse shrink-0"></span>
                  <span className="text-xs md:text-sm lg:text-base font-semibold text-slate-100 tracking-wide">
                    2026 KBO 시즌 최종 데이터
                  </span>
                </div>
                {visitCount !== null && (
                  <div className="inline-flex items-center space-x-2.5 bg-cyan-500/10 border border-cyan-400/40 rounded-full px-4 py-2 md:px-5 md:py-2.5 backdrop-blur-md shadow-md">
                    <span className="w-2.5 h-2.5 md:w-3 md:h-3 rounded-full bg-cyan-400 animate-ping shrink-0"></span>
                    <span className="text-xs md:text-sm lg:text-base font-semibold text-slate-100 tracking-wide">
                      오늘 방문자 <strong className="text-cyan-300 font-extrabold text-sm md:text-base lg:text-lg ml-0.5">{visitCount}</strong>명
                    </span>
                  </div>
                )}
              </div>
              
              <h1 className="text-4xl md:text-7xl leading-tight md:leading-tight font-black mb-4 md:mb-6 tracking-tight">
                <span className="block text-white">관중석이 아닌,</span>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-accent via-brand-primary to-brand-glow italic">
                  더그아웃의 시선으로.
                </span>
              </h1>
              
              <p className="max-w-2xl mx-auto text-slate-400 text-sm md:text-xl font-light leading-relaxed mb-8 md:mb-10 px-2 break-keep">
                10개 구단 모든 데이터의 중심. 경기 기록부터 미래 성적 예측까지,{' '}<br className="md:hidden" />
                야구를 꿰뚫는 새로운 시각.
              </p>
            </div>

            {/* Responsive AnalysisRing */}
            <div className="w-full relative z-10 mb-8 md:mb-16 origin-center -mt-12 md:mt-0">
              <AnalysisRing />
            </div>

            <div className="relative z-20 flex flex-col sm:flex-row justify-center items-center gap-4 -mt-16 md:-mt-20 mb-16 md:mb-20 px-4">
              <button 
                onClick={() => handleMenuClick('dashboard')}
                className="group relative bg-white text-brand-dark px-6 py-3 md:px-8 md:py-4 rounded-full font-bold text-base md:text-lg shadow-[0_0_40px_rgba(255,255,255,0.3)] hover:shadow-[0_0_60px_rgba(6,182,212,0.6)] transition-all transform hover:-translate-y-1 overflow-hidden"
              >
                 <span className="relative z-10 flex items-center">
                   {favoriteTeam ? '나의 분석 대시보드 보기' : '내 팀 분석하러 가기'}
                   <svg className="w-4 h-4 md:w-5 md:h-5 ml-2 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                   </svg>
                 </span>
                 <div className="absolute inset-0 bg-gradient-to-r from-brand-accent to-brand-primary opacity-0 group-hover:opacity-10 transition-opacity"></div>
              </button>

              <button 
                onClick={() => handleMenuClick('postseason')}
                className="group relative bg-gradient-to-r from-amber-500 via-orange-500 to-red-600 text-white px-6 py-3 md:px-8 md:py-4 rounded-full font-black text-base md:text-lg shadow-[0_0_40px_rgba(245,158,11,0.4)] hover:shadow-[0_0_60px_rgba(239,68,68,0.7)] transition-all transform hover:-translate-y-1 overflow-hidden flex items-center gap-2"
              >
                 <span className="relative z-10 flex items-center">
                   <span>🍁 가을야구 입장하기</span>
                   <svg className="w-4 h-4 md:w-5 md:h-5 ml-2 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                   </svg>
                 </span>
                 <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 transition-opacity"></div>
              </button>
            </div>

            <Ticker />
            <FeaturesSection onFeatureClick={handleFeatureClick} />
          </div>
        )}

        <Suspense fallback={<p className="text-center text-slate-400 py-40">불러오는 중입니다.</p>}>
          {view === 'tickets' && <TicketReservation onCancel={navigateToHome} />}
          {view === 'guide' && <GuidePage onCancel={navigateToHome} />}
          {view === 'news' && <KboNews onCancel={navigateToHome} defaultTeam={favoriteTeam ?? undefined} />}
          {view === 'findTeam' && <FindMyTeam onCancel={navigateToHome} />}
          {view === 'schedule' && <GameSchedule onCancel={navigateToHome} favoriteTeam={favoriteTeam} />}
          {view === 'stats' && <TeamPlayerStats onCancel={navigateToHome} favoriteTeam={favoriteTeam} />}
          {view === 'prediction' && <PlayerPrediction onCancel={navigateToHome} favoriteTeam={favoriteTeam} />}
          {view === 'faAnalysis' && <FaAnalysis onCancel={navigateToHome} favoriteTeam={favoriteTeam} />}
          {view === 'goldenglove' && <GoldenGlove onCancel={navigateToHome} />}
          {view === 'postseason' && <Postseason onCancel={navigateToHome} />}
          {view === 'dashboard' && (
            <MyDashboard
              favoriteTeam={favoriteTeam}
              onTeamChange={handleTeamChange}
              onFindTeamClick={() => handleMenuClick('findTeam')}
              onNewsClick={() => handleMenuClick('news')}
              onAddPlayerClick={() => handleMenuClick('prediction')}
              onRankClick={() => handleMenuClick('stats')}
              onScheduleClick={() => handleMenuClick('schedule')}
            />
          )}
        </Suspense>
      </main>

      <Footer />
      <Suspense fallback={null}><ChatBot /></Suspense>
    </div>
  );
}

export default App;
