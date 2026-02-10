import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './layout/Layout';
import Landing from './pages/Landing';
import Dashboard from './pages/Dashboard';
import DocumentChat from './pages/DocumentChat';
import PosterGenerator from './pages/PosterGenerator';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/chat" element={<DocumentChat />} />
          <Route path="/poster" element={<PosterGenerator />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
