import { useParams, useNavigate } from 'react-router-dom';
import { allProblems } from '../data/problems';
import { useProgress } from '../hooks/useProgress';
import MultiplicationQuiz from '../components/games/MultiplicationQuiz';
import TimedMultiplication from '../components/games/TimedMultiplication';
import TicTacToe from '../components/games/TicTacToe';
import IntegerEquation from '../components/games/IntegerEquation';
import RationalEquation from '../components/games/RationalEquation';
import DirectedNumbers from '../components/games/DirectedNumbers';
import IndicesQuiz from '../components/games/IndicesQuiz';
import PolynomialQuiz from '../components/games/PolynomialQuiz';
import AlgebraQuiz from '../components/games/AlgebraQuiz';

const componentMap = {
  MultiplicationQuiz,
  MultiplicationEasy: (props) => <TimedMultiplication {...props} title="Multiplication (Easy)" timerSeconds={15} />,
  MultiplicationPro: (props) => <TimedMultiplication {...props} title="Multiplication (Pro)" timerSeconds={7} />,
  MultiplicationGod: (props) => <TimedMultiplication {...props} title="Multiplication (God)" timerSeconds={3} />,
  TicTacToe,
  IntegerEquation,
  RationalEquation,
  DirectedNumbers,
  IndicesQuiz,
  PolynomialQuiz,
  AlgebraQuiz,
};

export default function ActivityPage() {
  const { activityId } = useParams();
  const navigate = useNavigate();
  const { markCompleted } = useProgress();

  const problem = allProblems.find(p => p.id === activityId);

  if (!problem) {
    return (
      <div style={{ textAlign: 'center', padding: '2rem' }}>
        <h2>Activity not found</h2>
        <button onClick={() => navigate('/')}>Back to Problemset</button>
      </div>
    );
  }

  const GameComponent = componentMap[problem.component];

  if (!GameComponent) {
    return (
      <div style={{ textAlign: 'center', padding: '2rem' }}>
        <h2>{problem.title}</h2>
        <p>This activity is coming soon.</p>
        <button onClick={() => navigate('/')}>Back to Problemset</button>
      </div>
    );
  }

  const handleComplete = (score) => {
    markCompleted(problem.id);
    navigate('/');
  };

  const handleBack = () => {
    navigate('/');
  };

  return <GameComponent onComplete={handleComplete} onBack={handleBack} />;
}
