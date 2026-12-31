
import React, { useState, useEffect } from 'react';

interface NavbarProps {
  favoriteTeam: string | null;
  onLogoClick?: () => void;
  onProfileClick?: () => void;
  
  // Navigation Handlers
  onNavigate?: (view: string) => void;
  onNoticeClick?: () => void;
}

// 메뉴 구조 및 테마 색상 정의
const NAV_MENU = [
  {
    title: 'Game Data Center',
    themeColor: 'cyan', // text-cyan-400
    items: [
      { label: '경기 일정 & 결과', view: 'schedule', desc: '전 구단 경기 일정 확인', icon: '📅', disabled: false },
      { label: 'KBO 기록/순위', view: 'stats', desc: '팀/선수 정밀 분석', icon: '📊', disabled: false },
      { label: 'KBO 뉴스', view: 'news', desc: '구단별 최신 기사 모아 보기', icon: '📰', disabled: false },
    ]
  },
  {
    title: 'AI Predictive Insight',
    themeColor: 'violet', // text-violet-400
    items: [
      { label: '선수 성적 예측', view: 'prediction', desc: '2026 시즌 시뮬레이션', icon: '🤖', disabled: false },
      { label: 'FA 시장 분석', view: 'faAnalysis', desc: '선수 가치 및 등급 평가', icon: '💰', disabled: false },
      { label: '골든글러브 예측', view: 'goldenglove', desc: '수상 확률 산출', icon: '🏆', disabled: false },
    ]
  },
  {
    title: 'Fan Experience',
    themeColor: 'pink', // text-pink-500
    items: [
      { label: '티켓 예매', view: 'tickets', desc: '구단별 예매처 바로가기', icon: '🎟️', disabled: false },
      { label: '나의 팀 찾기', view: 'findTeam', desc: 'AI 취향 분석 및 추천', icon: '🔍', disabled: false },
      { label: '가을야구', view: 'postseason', desc: '2026 포스트시즌 경기 결과', icon: '🍁', disabled: false },
      { label: '야구 가이드', view: 'guide', desc: '용어 및 규칙 백과', icon: '📖', disabled: false },
    ]
  }
];

const Navbar: React.FC<NavbarProps> = ({ 
  favoriteTeam,
  onLogoClick, 
  onProfileClick,
  onNavigate,
  onNoticeClick
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Prevent scroll when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
      document.body.style.overflowX = 'hidden';
    }
  }, [isMobileMenuOpen]);

  // Helper to get Tailwind classes based on color name
  const getColorClasses = (color: string) => {
    switch (color) {
      case 'cyan': return { text: 'group-hover:text-cyan-400', border: 'border-cyan-400', bg: 'hover:bg-cyan-400/10', glow: 'shadow-cyan-400/20', accent: 'bg-cyan-400' };
      case 'violet': return { text: 'group-hover:text-violet-400', border: 'border-violet-400', bg: 'hover:bg-violet-400/10', glow: 'shadow-violet-400/20', accent: 'bg-violet-400' };
      case 'pink': return { text: 'group-hover:text-pink-500', border: 'border-pink-500', bg: 'hover:bg-pink-500/10', glow: 'shadow-pink-500/20', accent: 'bg-pink-500' };
      default: return { text: 'group-hover:text-white', border: 'border-white', bg: 'hover:bg-white/10', glow: 'shadow-white/20', accent: 'bg-white' };
    }
  };

  return (
    <nav 
      className={`fixed top-0 left-0 right-0 transition-all duration-500 border-b ${
        isMobileMenuOpen ? 'z-[200] h-screen bg-[#020617] overflow-hidden' : 'z-[100]'
      } ${
        scrolled && !isMobileMenuOpen
          ? 'bg-[#020617]/95 backdrop-blur-xl border-white/5 py-2 shadow-2xl' 
          : !isMobileMenuOpen ? 'bg-transparent border-transparent py-6' : 'border-white/5 py-2'
      }`}
      onMouseLeave={() => setHoveredCategory(null)}
    >
      <div className="max-w-[1800px] mx-auto px-6 md:px-12 flex justify-between items-center h-16 md:h-20">
        
        {/* 1. Logo Section */}
        <div 
          onClick={() => {
            onLogoClick?.();
            setIsMobileMenuOpen(false);
          }}
          className="flex items-center space-x-3 cursor-pointer group flex-shrink-0 relative z-[110]"
        >
          <div className="w-10 h-10 md:w-12 md:h-12 bg-gradient-to-tr from-brand-primary to-brand-accent rounded-xl flex items-center justify-center transition-transform group-hover:scale-105 shadow-lg shadow-cyan-500/20">
            <span className="font-black text-white text-lg md:text-xl italic">D</span>
          </div>
          <span className="font-black text-2xl md:text-3xl tracking-tighter text-white italic group-hover:text-brand-accent transition-colors">DUGOUT</span>
        </div>

        {/* 2. Center Navigation (Mega Menu / Dropdown) */}
        <div className="hidden xl:flex items-center justify-center flex-1 mx-10 h-full">
           <div className="flex items-center gap-1 h-full">
             {NAV_MENU.map((category) => {
               const colors = getColorClasses(category.themeColor);
               const isHovered = hoveredCategory === category.title;

               return (
                 <div 
                   key={category.title}
                   className="relative h-full flex items-center group perspective-container"
                   onMouseEnter={() => setHoveredCategory(category.title)}
                 >
                   {/* Menu Trigger Button */}
                   <button
                     className={`
                       px-5 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 flex items-center gap-2 border border-transparent
                       ${isHovered 
                         ? 'bg-white/5 text-white border-white/10 shadow-lg' 
                         : 'text-slate-400 hover:text-white'
                       }
                     `}
                   >
                     {/* Category Title */}
                     <span className={`tracking-wide transition-colors ${isHovered ? colors.text.replace('group-hover:', '') : ''}`}>
                       {category.title}
                     </span>
                     
                     {/* Chevron Icon */}
                     <svg 
                       className={`w-3.5 h-3.5 transition-transform duration-300 ${isHovered ? 'rotate-180 text-white' : 'text-slate-600'}`} 
                       fill="none" 
                       stroke="currentColor" 
                       viewBox="0 0 24 24"
                     >
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" />
                     </svg>
                   </button>

                   {/* Dropdown Panel */}
                   <div 
                     className={`
                       absolute top-full left-1/2 -translate-x-1/2 mt-4 w-80 
                       transition-all duration-300 ease-out origin-top
                       ${isHovered 
                         ? 'opacity-100 translate-y-0 visible' 
                         : 'opacity-0 -translate-y-4 invisible pointer-events-none'
                       }
                     `}
                     onMouseLeave={() => setHoveredCategory(null)}
                   >
                     <div className={`
                        bg-[#0f172a]/95 backdrop-blur-2xl rounded-2xl overflow-hidden shadow-[0_20px_60px_rgba(0,0,0,0.6)]
                        border border-white/10 border-t-4 ${colors.border}
                     `}>
                        <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent pointer-events-none"></div>

                        <div className="relative p-2 flex flex-col gap-1">
                          {category.items.map((item, idx) => (
                            <button
                              key={item.view}
                              onClick={() => {
                                if (!item.disabled) {
                                  onNavigate?.(item.view);
                                  setHoveredCategory(null);
                                }
                              }}
                              className={`
                                relative text-left px-4 py-3.5 rounded-xl transition-all duration-200 group/item flex items-start gap-4
                                ${item.disabled 
                                  ? 'opacity-40 cursor-not-allowed' 
                                  : `hover:bg-white/5 cursor-pointer`
                                }
                              `}
                            >
                              <div className={`
                                absolute left-0 top-1/2 -translate-y-1/2 w-1 h-0 rounded-r-full transition-all duration-300
                                group-hover/item:h-2/3 ${item.disabled ? '' : colors.accent}
                              `}></div>

                              <div className={`
                                w-10 h-10 rounded-lg flex items-center justify-center text-lg bg-[#020617] border border-white/5 shadow-inner
                                group-hover/item:scale-110 transition-transform duration-300
                              `}>
                                {item.icon}
                              </div>

                              <div className="flex-1">
                                <div className="flex justify-between items-center w-full">
                                  <span className={`text-sm font-bold transition-colors ${item.disabled ? 'text-slate-500' : 'text-slate-200 group-hover/item:text-white'}`}>
                                    {item.label}
                                  </span>
                                  {item.disabled && (
                                    <span className="text-xs bg-white/5 border border-white/10 px-1.5 py-0.5 rounded text-slate-500 font-mono">SOON</span>
                                  )}
                                </div>
                                <span className="text-xs text-slate-500 mt-0.5 font-medium block leading-snug group-hover/item:text-slate-400">
                                  {item.desc}
                                </span>
                              </div>
                            </button>
                          ))}
                        </div>
                     </div>
                   </div>
                 </div>
               );
             })}
           </div>
        </div>

        {/* 3. Right Actions (User Profile) */}
        <div className="flex items-center justify-end flex-shrink-0 relative z-[110] gap-2 md:gap-4">
           {/* Notice Bell Icon */}
           <button 
             onClick={() => {
               onNoticeClick?.();
               setIsMobileMenuOpen(false);
             }}
             className="relative p-2 text-amber-300 hover:text-white transition-colors group"
             aria-label="공지사항"
           >
             <svg className="w-6 h-6 md:w-7 md:h-7 origin-top animate-ring" fill="none" stroke="currentColor" viewBox="0 0 24 24">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
             </svg>
             <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(239,68,68,0.6)]"></span>
           </button>

          <button
            onClick={() => {
              onProfileClick?.();
              setIsMobileMenuOpen(false);
            }}
            className="hidden xl:flex items-center gap-2 bg-white text-brand-dark hover:bg-brand-accent hover:text-white font-black px-6 py-3 rounded-full transition-colors shadow-lg"
          >
            {favoriteTeam ? `내 팀: ${favoriteTeam.split(' ')[0]}` : '응원팀 고르기'}
          </button>
          
          {/* Mobile Menu Toggle */}
          <button 
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="xl:hidden p-2 ml-1 text-slate-300 hover:text-white transition-colors relative z-[110]"
          >
             {isMobileMenuOpen ? (
               <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
             ) : (
               <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
             )}
          </button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      <div className={`
        absolute inset-0 bg-[#020617] transition-all duration-500 xl:hidden
        ${isMobileMenuOpen ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'}
      `}>
        <div className="h-full w-full overflow-y-auto pt-24 pb-12 px-6 flex flex-col gap-8">
          <button
            onClick={() => { onProfileClick?.(); setIsMobileMenuOpen(false); }}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-brand-primary to-brand-accent text-white font-black text-lg shadow-xl shadow-cyan-500/20 shrink-0"
          >
            {favoriteTeam ? `나의 대시보드 (${favoriteTeam})` : '응원팀 고르기'}
          </button>
          {NAV_MENU.map(category => (
            <div key={category.title} className="shrink-0">
              <p className="text-sm font-bold text-slate-500 mb-3">{category.title}</p>
              <div className="flex flex-col gap-2">
                {category.items.map(item => (
                  <button
                    key={item.view}
                    onClick={() => { onNavigate?.(item.view); setIsMobileMenuOpen(false); }}
                    className="shrink-0 flex items-center gap-4 px-4 py-3 rounded-xl bg-white/5 text-left text-white font-bold"
                  >
                    <span className="text-lg">{item.icon}</span>{item.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

    </nav>
  );
};

export default Navbar;
