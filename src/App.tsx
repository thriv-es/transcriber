import { BrowserRouter as Router, Routes, Route, Navigate, useParams } from 'react-router-dom';
import { TranscriberDashboard } from './components/transcriber/TranscriberDashboard';
import { TranscriptionDetail } from './components/transcriber/TranscriptionDetail';
import './styles/globals.css';

/** Wraps the detail component so legacy `/tools/transcriber/:id` URLs keep working. */
function LegacyDetailRedirect() {
  const { id } = useParams<{ id: string }>();
  return <Navigate to={`/${id ?? ''}`} replace />;
}

function App() {
  return (
    <Router
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true,
      }}
    >
      <Routes>
        <Route path="/" element={<TranscriberDashboard />} />
        <Route path="/:id" element={<TranscriptionDetail />} />

        {/* Legacy redirects — keep old bookmarks working for one release */}
        <Route path="/tools/transcriber" element={<Navigate to="/" replace />} />
        <Route path="/tools/transcriber/:id" element={<LegacyDetailRedirect />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
