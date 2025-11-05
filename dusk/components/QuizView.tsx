
import React, { useState, useEffect } from 'react';
import { Quiz, Question, QuestionType, QuizAttempt, Deck } from '../types';
import { CheckCircleIcon } from './icons/CheckCircleIcon';
import { XCircleIcon } from './icons/XCircleIcon';


interface QuizViewProps {
  deck: Deck;
  onQuizComplete: (deckId: string, attempt: QuizAttempt) => void;
}

const QuizView: React.FC<QuizViewProps> = ({ deck, onQuizComplete }) => {
  const { quiz, id: deckId } = deck;
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<string, string | string[]>>({});
  const [showResults, setShowResults] = useState(false);
  const [finalScore, setFinalScore] = useState(0);
  const [startTime, setStartTime] = useState<number>(0);
  const [questionResults, setQuestionResults] = useState<Array<{questionId: string, isCorrect: boolean}>>([]);

  useEffect(() => {
    // Reset state when quiz changes
    handleRestart();
  }, [quiz]);

  useEffect(() => {
    setStartTime(Date.now());
  }, []);

  const currentQuestion = quiz.questions[currentQuestionIndex];

  const handleAnswer = (answer: string | string[]) => {
    setUserAnswers({ ...userAnswers, [currentQuestion.id]: answer });
  };
  
  const handleSubmitAnswer = () => {
    const userAnswer = userAnswers[currentQuestion.id];
    if (userAnswer === undefined) return;

    let isCorrect = false;
    if (Array.isArray(currentQuestion.answer)) { // Multi-select
        const sortedUserAnswer = Array.isArray(userAnswer) ? [...userAnswer].sort() : [];
        const sortedCorrectAnswer = [...currentQuestion.answer].sort();
        isCorrect = JSON.stringify(sortedUserAnswer) === JSON.stringify(sortedCorrectAnswer);
    } else { // Other types
        isCorrect = userAnswer === currentQuestion.answer;
    }
    
    const newResult = { questionId: currentQuestion.id, isCorrect };

    if (currentQuestionIndex < quiz.questions.length - 1) {
      setQuestionResults(prev => [...prev, newResult]);
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      finishQuiz(newResult);
    }
  };

  const finishQuiz = (lastResult: { questionId: string; isCorrect: boolean; }) => {
    const finalResults = [...questionResults, lastResult];
    const score = finalResults.filter(r => r.isCorrect).length;
    const timeTaken = Math.round((Date.now() - startTime) / 1000); // in seconds

    const attempt: QuizAttempt = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      score: score,
      timeTaken: timeTaken,
      results: finalResults,
    };
    
    setQuestionResults(finalResults);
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
      <div className="animate-fadeIn p-4 max-w-4xl mx-auto">
        <h2 className="text-3xl font-bold text-accent mb-2">Quiz Complete!</h2>
        <p className="text-xl text-light mb-6">
          You scored {finalScore} out of {quiz.questions.length}
        </p>
        
        <div className="space-y-4">
          {quiz.questions.map((q, index) => {
            const result = questionResults.find(r => r.questionId === q.id);
            const userAnswer = userAnswers[q.id];
            const isCorrect = result?.isCorrect ?? false;
            
            return (
              <div key={q.id} className={`p-4 rounded-lg border-l-4 ${isCorrect ? 'bg-green-900/30 border-green-500' : 'bg-red-900/30 border-red-500'}`}>
                <div className="flex items-start">
                  {isCorrect ? <CheckCircleIcon className="w-6 h-6 text-green-400 mr-3 flex-shrink-0" /> : <XCircleIcon className="w-6 h-6 text-red-400 mr-3 flex-shrink-0" />}
                  <p className="font-semibold text-light flex-grow">{index + 1}. {q.question}</p>
                </div>
                <div className="pl-9 mt-3">
                  <p className="text-sm text-dark-text">Your answer: <span className="text-light">{Array.isArray(userAnswer) ? userAnswer.join(', ') : userAnswer}</span></p>
                  {!isCorrect && (
                    <>
                      <p className="text-sm text-dark-text mt-1">Correct answer: <span className="text-green-400">{Array.isArray(q.answer) ? q.answer.join(', ') : q.answer}</span></p>
                      <p className="mt-2 p-3 bg-primary rounded-md text-light/80 text-sm">
                        <span className="font-semibold text-accent">Explanation: </span>{q.explanation}
                      </p>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        
        <div className="mt-8 text-center">
            <button
              onClick={handleRestart}
              className="px-10 py-3 bg-accent text-white font-semibold rounded-lg shadow-md hover:bg-accent/80 transition-colors"
            >
              Restart Quiz
            </button>
          </div>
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
      default:
        return null;
    }
  };

  if (!currentQuestion) {
     return (
        <div className="flex flex-col items-center justify-center h-full text-center animate-fadeIn p-4">
            <h2 className="text-2xl font-bold text-accent mb-4">No questions available.</h2>
        </div>
     );
  }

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
              disabled={userAnswers[currentQuestion.id] === undefined || (Array.isArray(userAnswers[currentQuestion.id]) && (userAnswers[currentQuestion.id] as string[]).length === 0)}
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
