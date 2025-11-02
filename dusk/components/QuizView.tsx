
import React, { useState, useEffect } from 'react';
import { Quiz, Question, QuestionType, QuizAttempt } from '../types';

interface QuizViewProps {
  quiz: Quiz;
  deckId: string;
  onQuizComplete: (deckId: string, attempt: QuizAttempt) => void;
}

const QuizView: React.FC<QuizViewProps> = ({ quiz, deckId, onQuizComplete }) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<string, string | string[]>>({});
  const [showResults, setShowResults] = useState(false);
  const [finalScore, setFinalScore] = useState(0);
  const [startTime, setStartTime] = useState<number>(0);
  const [questionResults, setQuestionResults] = useState<Array<{questionId: string, isCorrect: boolean}>>([]);

  useEffect(() => {
    setStartTime(Date.now());
  }, []);

  const currentQuestion = quiz.questions[currentQuestionIndex];

  const handleAnswer = (answer: string | string[]) => {
    setUserAnswers({ ...userAnswers, [currentQuestion.id]: answer });
  };
  
  const handleSubmitAnswer = () => {
    const userAnswer = userAnswers[currentQuestion.id];
    if (!userAnswer) return;

    let isCorrect = false;
    if (Array.isArray(currentQuestion.answer)) { // Multi-select
        const sortedUserAnswer = Array.isArray(userAnswer) ? [...userAnswer].sort() : [];
        const sortedCorrectAnswer = [...currentQuestion.answer].sort();
        if (JSON.stringify(sortedUserAnswer) === JSON.stringify(sortedCorrectAnswer)) {
            isCorrect = true;
        }
    } else { // Other types
        if (userAnswer === currentQuestion.answer) {
            isCorrect = true;
        }
    }

    setQuestionResults([...questionResults, { questionId: currentQuestion.id, isCorrect }]);

    if (currentQuestionIndex < quiz.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      finishQuiz(isCorrect);
    }
  };

  const finishQuiz = (lastAnswerIsCorrect: boolean) => {
    const finalResults = [...questionResults, { questionId: currentQuestion.id, isCorrect: lastAnswerIsCorrect }];
    const score = finalResults.filter(r => r.isCorrect).length;
    const timeTaken = Math.round((Date.now() - startTime) / 1000); // in seconds

    const attempt: QuizAttempt = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      score: score,
      timeTaken: timeTaken,
      results: finalResults,
    };
    
    setFinalScore(score);
    setShowResults(true);
    onQuizComplete(deckId, attempt);
  };
  
  const handleRestart = () => {
    setCurrentQuestionIndex(0);
    setUserAnswers({});
    setShowResults(false);
    setFinalScore(0);
    setStartTime(Date.now());
    setQuestionResults([]);
  };

  if (showResults) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center animate-fadeIn p-4">
        <h2 className="text-3xl font-bold text-accent mb-4">Quiz Complete!</h2>
        <p className="text-xl text-light mb-8">
          You scored {finalScore} out of {quiz.questions.length}
        </p>
        <p className="text-md text-dark-text mb-8">Navigating to your results...</p>
      </div>
    );
  }

  const renderQuestion = (question: Question) => {
    const userAnswer = userAnswers[question.id];

    switch (question.type) {
      case QuestionType.MULTIPLE_CHOICE:
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {question.options?.map((option) => (
              <button
                key={option}
                onClick={() => handleAnswer(option)}
                className={`p-4 rounded-lg text-left transition-colors ${userAnswer === option ? 'bg-accent text-white' : 'bg-secondary hover:bg-primary'}`}
              >
                {option}
              </button>
            ))}
          </div>
        );
      case QuestionType.TRUE_FALSE:
        return (
          <div className="flex justify-center gap-4">
            {['True', 'False'].map((option) => (
               <button
                key={option}
                onClick={() => handleAnswer(option)}
                className={`px-12 py-4 rounded-lg font-bold text-lg transition-colors ${userAnswer === option ? 'bg-accent text-white' : 'bg-secondary hover:bg-primary'}`}
              >
                {option}
              </button>
            ))}
          </div>
        );
      case QuestionType.MULTI_SELECT:
        const selectedOptions = (userAnswer as string[]) || [];
        const toggleOption = (option: string) => {
            const newSelection = selectedOptions.includes(option)
                ? selectedOptions.filter(item => item !== option)
                : [...selectedOptions, option];
            handleAnswer(newSelection);
        }
        return (
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {question.options?.map((option) => (
                  <button
                    key={option}
                    onClick={() => toggleOption(option)}
                    className={`p-4 rounded-lg text-left transition-colors flex items-center ${selectedOptions.includes(option) ? 'bg-accent text-white' : 'bg-secondary hover:bg-primary'}`}
                  >
                     <div className={`w-6 h-6 mr-4 rounded border-2 flex-shrink-0 ${selectedOptions.includes(option) ? 'bg-white border-accent' : 'border-dark-text'}`}>
                        {selectedOptions.includes(option) && <div className="w-full h-full bg-accent scale-75 rounded-sm"></div>}
                     </div>
                    {option}
                  </button>
                ))}
            </div>
        );
      default: // FILL_IN_BLANK
        return (
            <input
                type="text"
                value={(userAnswer as string) || ''}
                onChange={(e) => handleAnswer(e.target.value)}
                className="w-full max-w-md mx-auto p-4 bg-primary border-2 border-secondary rounded-lg text-center focus:ring-2 focus:ring-accent focus:outline-none"
                placeholder="Type your answer..."
            />
        );
    }
  };

  return (
    <div className="flex flex-col h-full animate-fadeIn p-4">
      <div className="w-full max-w-3xl mx-auto flex flex-col flex-grow">
          <p className="text-sm text-dark-text mb-2">Question {currentQuestionIndex + 1} of {quiz.questions.length}</p>
          <h2 className="text-2xl font-semibold mb-8 text-light text-center">{currentQuestion.question}</h2>
          
          <div className="flex-grow flex flex-col justify-center">
            {renderQuestion(currentQuestion)}
          </div>
          
          <div className="mt-8 text-center">
            <button
              onClick={handleSubmitAnswer}
              disabled={!userAnswers[currentQuestion.id] || (Array.isArray(userAnswers[currentQuestion.id]) && (userAnswers[currentQuestion.id] as string[]).length === 0)}
              className="px-10 py-3 bg-accent text-white font-semibold rounded-lg shadow-md hover:bg-accent/80 disabled:bg-primary disabled:text-dark-text disabled:cursor-not-allowed transition-colors"
            >
              {currentQuestionIndex < quiz.questions.length - 1 ? 'Next Question' : 'Finish Quiz'}
            </button>
          </div>
      </div>
    </div>
  );
};

export default QuizView;