import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import ProblemSet from './pages/ProblemSet';
import ActivityPage from './pages/ActivityPage';

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<ProblemSet />} />
        <Route path="/activity/:activityId" element={<ActivityPage />} />
      </Routes>
    </Layout>
  );
}

export default App;
