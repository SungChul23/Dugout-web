import { postApi } from './api';

// 링크에 붙인 ?from= 값과 이전 사이트의 도메인만 보낸다. 전체 주소는 보내지 않는다.
const params = new URLSearchParams(window.location.search);
const from = params.get('from') ?? params.get('utm_source');

function referrerHost() {
  try {
    return new URL(document.referrer).hostname;
  } catch {
    return null; // 직접 접속이거나 이전 사이트를 알려 주지 않는 경우
  }
}

// 주소를 복사해 다른 사람에게 보내도 같은 경로로 세지 않도록 구분값을 지운다
if (from !== null) {
  params.delete('from');
  params.delete('utm_source');
  const query = params.toString();
  window.history.replaceState(null, '', window.location.pathname + (query ? `?${query}` : '') + window.location.hash);
}

const SECONDS = 5;
const ACTIONS = ['scroll', 'pointerdown', 'keydown', 'touchstart'] as const;

/** 화면을 5초 보거나 스크롤, 클릭, 키 입력을 하면 한 번 센다. 열기만 하는 봇과 바로 닫은 접속은 세지 않는다. */
export function countVisit(onCount: (count: number) => void): () => void {
  let seconds = 0;
  const timer = window.setInterval(() => {
    // 뒤에 열어 둔 탭은 본 것으로 치지 않는다
    if (document.visibilityState === 'visible' && ++seconds >= SECONDS) send();
  }, 1000);

  function stop() {
    window.clearInterval(timer);
    ACTIONS.forEach(name => window.removeEventListener(name, send));
  }

  function send() {
    stop();
    postApi<{ count: number }>('visits', { from, referrer: referrerHost() })
      .then(data => onCount(data.count))
      .catch(() => {});
  }

  ACTIONS.forEach(name => window.addEventListener(name, send, { passive: true }));
  return stop;
}
