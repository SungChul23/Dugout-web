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

export const recordVisit = () => postApi<{ count: number }>('visits', { from, referrer: referrerHost() });
