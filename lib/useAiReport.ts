import { useEffect, useState } from 'react';
import { ApiError, postApi } from './api';

type Kind = 'prediction' | 'fa';
const requests = new Map<string, Promise<string>>();

function requestReport(kind: Kind, id: number): Promise<string> {
  const key = `${kind}/${id}`;
  let promise = requests.get(key);
  if (!promise) {
    promise = postApi<{ report: string }>(`reports/${key}`).then(r => r.report);
    requests.set(key, promise);
    promise.catch(() => requests.delete(key));
  }
  return promise;
}

/** 서버에 리포트를 요청한다. 예측 리포트는 처음 한 번만 만들고 다음부터는 저장된 것을 받는다. */
export function useAiReport(kind: Kind, id: number | null) {
  const [state, setState] = useState<{ text: string | null; error: string | null }>({ text: null, error: null });

  useEffect(() => {
    setState({ text: null, error: null });
    if (id === null) return;
    let active = true;
    requestReport(kind, id)
      .then(text => active && setState({ text, error: null }))
      .catch(e => active && setState({
        text: null,
        error: e instanceof ApiError ? e.message : 'AI 리포트를 만들지 못했습니다. 잠시 후 다시 시도해 주세요.',
      }));
    return () => { active = false; };
  }, [kind, id]);

  return state;
}
