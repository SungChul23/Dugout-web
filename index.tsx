import React, { lazy, Suspense } from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css';
import './index.css';

// 방문 경로는 키가 들어 있는 링크(#visits=키)로만 연다. # 뒤의 값은 서버 접속 기록에 남지 않는다.
const VisitStats = lazy(() => import('./components/VisitStats'));
const statsKey = window.location.hash.match(/^#visits=([A-Za-z0-9]+)$/)?.[1];

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    {statsKey ? <Suspense fallback={null}><VisitStats statsKey={statsKey} /></Suspense> : <App />}
  </React.StrictMode>
);