import React from 'react';
import { Deck, QuestionType } from '../types';

interface AnalyticsViewProps {
  deck: Deck;
}

const BarChart: React.FC<{ data: { label: string; value: number }[], color: string }> = ({ data, color }) => {
  const maxValue = Math.max(...data.map(d => d.value), 1);
  const chartHeight = 150;
  const barWidth = 30;
  const barMargin = 15;
  
  return (
    <svg width={data.length * (barWidth + barMargin)} height={chartHeight + 20} className="mt-4">
      {data.map((d, i) => {
        const barHeight = (d.value / maxValue) * chartHeight;
        return (
          <g key={d.label}>
            <rect 
              x={i * (barWidth + barMargin)} 
              y={chartHeight - barHeight} 
              width={barWidth} 
              height={barHeight} 
              fill={color}
              rx="4"
            />
            <text 
              x={i * (barWidth + barMargin) + barWidth / 2} 
              y={chartHeight + 15}
              textAnchor="middle"
              fill="#cbd5e1"
              className="text-xs"
            >
              {d.label}
            </text>
            <text
              x={i * (barWidth + barMargin) + barWidth / 2} 
              y={chartHeight - barHeight - 5}
              textAnchor="middle"
              fill="#f1f5f9"
              className="text-sm font-bold"
            >
                {`${Math.round(d.value * 100)}%`}
            </text>
          </g>
        );
      })}
    </svg>
  );
};


const AnalyticsView: React.FC<AnalyticsViewProps> = ({ deck }) => {
  if (!deck.quizAttempts || deck.quizAttempts.length === 0) {
    return <div className="text-center p-8">No quiz data available for this deck yet.</div>;
  }
  
  const totalAttempts = deck.quizAttempts.length;
  const totalQuestions = deck.quiz?.questions.length || 1;
  
  const avgScore = deck.quizAttempts.reduce((sum, attempt) => sum + attempt.score, 0) / totalAttempts;
  const avgTime = deck.quizAttempts.reduce((sum, attempt) => sum + attempt.timeTaken, 0) / totalAttempts;
  
  // Fix: Removed `QuestionType.FILL_IN_BLANK` as it does not exist in the `QuestionType` enum.
  const questionTypeMetrics: Record<QuestionType, { correct: number; total: number }> = {
    [QuestionType.MULTIPLE_CHOICE]: { correct: 0, total: 0 },
    [QuestionType.TRUE_FALSE]: { correct: 0, total: 0 },
    [QuestionType.MULTI_SELECT]: { correct: 0, total: 0 },
  };

  deck.quizAttempts.forEach(attempt => {
    attempt.results.forEach(result => {
      const question = deck.quiz?.questions.find(q => q.id === result.questionId);
      if (question) {
        questionTypeMetrics[question.type].total++;
        if (result.isCorrect) {
          questionTypeMetrics[question.type].correct++;
        }
      }
    });
  });

  const accuracyChartData = Object.entries(questionTypeMetrics)
    .filter(([, data]) => data.total > 0)
    .map(([type, data]) => ({
      label: type.split('-').map(w => w[0]).join('').toUpperCase(),
      value: data.correct / data.total,
    }));
    
  return (
    <div className="animate-fadeIn p-4">
      <h2 className="text-3xl font-bold text-light mb-6">Quiz Analytics: <span className="text-accent">{deck.title}</span></h2>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-secondary p-6 rounded-lg text-center">
          <h3 className="text-lg font-semibold text-dark-text">Average Score</h3>
          <p className="text-4xl font-bold text-accent mt-2">
            {avgScore.toFixed(1)} <span className="text-2xl text-light">/ {totalQuestions}</span>
          </p>
        </div>
        <div className="bg-secondary p-6 rounded-lg text-center">
          <h3 className="text-lg font-semibold text-dark-text">Total Attempts</h3>
          <p className="text-4xl font-bold text-accent mt-2">{totalAttempts}</p>
        </div>
        <div className="bg-secondary p-6 rounded-lg text-center">
          <h3 className="text-lg font-semibold text-dark-text">Average Time</h3>
          <p className="text-4xl font-bold text-accent mt-2">{avgTime.toFixed(0)}s</p>
        </div>
      </div>
      
      <div className="bg-secondary p-6 rounded-lg">
        <h3 className="text-2xl font-bold text-light mb-4">Accuracy by Question Type</h3>
        {accuracyChartData.length > 0 ? (
           <BarChart data={accuracyChartData} color="#38bdf8" />
        ) : (
            <p className="text-dark-text">Not enough data to display chart.</p>
        )}
      </div>
    </div>
  );
};

export default AnalyticsView;