// 기록은 미리 만들어 둔 JSON(/data)에서 읽고, AI 기능과 뉴스만 API를 부른다.

export class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

const NETWORK_MESSAGE = '일시적인 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.';

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, init);
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new ApiError(body?.message || body?.answer || NETWORK_MESSAGE, response.status);
  }
  return response.json();
}

const cache = new Map<string, Promise<unknown>>();

/** 시즌이 끝나 바뀌지 않는 기록이라 한 번 받은 파일은 다시 받지 않는다. */
export function getData<T>(name: string): Promise<T> {
  let promise = cache.get(name) as Promise<T> | undefined;
  if (!promise) {
    promise = request<T>(`/data/${name}.json`);
    cache.set(name, promise);
    promise.catch(() => cache.delete(name));
  }
  return promise;
}

export const getApi = <T>(path: string, headers?: HeadersInit) => request<T>(`/api/v1/${path}`, { headers });

export const postApi = <T>(path: string, body?: unknown) =>
  request<T>(`/api/v1/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body ?? {}),
  });

/** 데이터 파일 이름에 쓰는 팀 번호 (DB의 team_id) */
export const TEAM_IDS: Record<string, number> = {
  '삼성 라이온즈': 1,
  '두산 베어스': 2,
  'LG 트윈스': 3,
  '롯데 자이언츠': 4,
  'KIA 타이거즈': 5,
  '한화 이글스': 6,
  'SSG 랜더스': 7,
  '키움 히어로즈': 8,
  'NC 다이노스': 9,
  'KT 위즈': 10,
};
