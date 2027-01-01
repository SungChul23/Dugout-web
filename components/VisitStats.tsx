import React, { useEffect, useState } from 'react';
import { ApiError, getApi } from '../lib/api';

interface Day {
  date: string;
  count: number;
  sources: Record<string, number>;
}

const LABELS: Record<string, string> = {
  google: '구글',
  naver: '네이버',
  daum: '다음',
  bing: '빙',
  velog: '벨로그',
  github: '깃허브',
  linkedin: '링크드인',
  kakao: '카카오',
  ai: 'AI 챗봇 (챗GPT, 클로드 등)',
  portfolio: '포트폴리오 링크',
  resume: '이력서 링크',
  other: '그 밖의 사이트',
  direct: '직접 접속 또는 알 수 없음',
  before: '경로 기록 전',
};

/** 많은 순서로 정렬한다. 경로를 세기 전에 온 방문은 따로 보여 준다. */
function bySource(days: Day[]): [string, number][] {
  const sum: Record<string, number> = {};
  for (const day of days) {
    let known = 0;
    for (const [name, n] of Object.entries(day.sources)) {
      sum[name] = (sum[name] ?? 0) + n;
      known += n;
    }
    if (day.count > known) sum.before = (sum.before ?? 0) + day.count - known;
  }
  return Object.entries(sum).sort((a, b) => b[1] - a[1]);
}

const PERIODS = [
  { days: 1, label: '오늘' },
  { days: 7, label: '7일' },
  { days: 30, label: '30일' },
];

const VisitStats: React.FC<{ statsKey: string }> = ({ statsKey }) => {
  const [days, setDays] = useState<Day[] | null>(null);
  const [error, setError] = useState('');
  const [period, setPeriod] = useState(7);

  useEffect(() => {
    getApi<{ days: Day[] }>('visits/stats', { 'X-Stats-Key': statsKey })
      .then(data => setDays(data.days))
      .catch(e => setError(e instanceof ApiError ? e.message : '불러오지 못했습니다. 잠시 후 다시 시도해 주세요.'));
  }, [statsKey]);

  const selected = days?.slice(0, period) ?? [];
  const total = selected.reduce((n, day) => n + day.count, 0);

  return (
    <main className="min-h-screen bg-brand-dark text-white font-sans px-4 py-10">
      <div className="max-w-2xl mx-auto break-keep">
        <h1 className="text-2xl font-bold">방문자가 들어온 경로</h1>
        <p className="text-slate-400 mt-2">하루는 한국 시간 0시에 바뀝니다. 같은 IP는 하루 한 번만 셉니다.</p>

        {error && <p className="mt-10 text-slate-300">{error}</p>}
        {!error && !days && <p className="mt-10 text-slate-400">불러오는 중입니다.</p>}

        {days && (
          <>
            <div className="flex gap-2 mt-8">
              {PERIODS.map(p => (
                <button
                  key={p.days}
                  onClick={() => setPeriod(p.days)}
                  aria-pressed={period === p.days}
                  className={`px-4 py-2 rounded-full font-semibold border ${period === p.days ? 'bg-white text-brand-dark border-white' : 'border-white/20 text-slate-300'}`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <p className="mt-6 text-4xl font-bold tabular-nums">{total}명</p>

            {total > 0 ? (
              <table className="w-full mt-4">
                <tbody>
                  {bySource(selected).map(([name, n]) => (
                    <tr key={name} className="border-b border-white/10">
                      <th scope="row" className="py-3 text-left font-medium">{LABELS[name] ?? name}</th>
                      <td className="py-3 text-right tabular-nums whitespace-nowrap">{n}명</td>
                      <td className="py-3 text-right tabular-nums text-slate-400 w-16">{Math.round((n / total) * 100)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="mt-4 text-slate-400">이 기간에는 방문자가 없습니다.</p>
            )}

            {period > 1 && total > 0 && (
              <>
                <h2 className="text-lg font-bold mt-10">날짜별</h2>
                <table className="w-full mt-2">
                  <tbody>
                    {selected.filter(day => day.count > 0).map(day => (
                      <tr key={day.date} className="border-b border-white/10 align-top">
                        <th scope="row" className="py-3 pr-4 text-left font-medium tabular-nums whitespace-nowrap">{day.date}</th>
                        <td className="py-3 pr-4 text-slate-400">{bySource([day]).map(([name, n]) => `${LABELS[name] ?? name} ${n}`).join(', ')}</td>
                        <td className="py-3 text-right tabular-nums whitespace-nowrap">{day.count}명</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}
          </>
        )}
      </div>
    </main>
  );
};

export default VisitStats;
