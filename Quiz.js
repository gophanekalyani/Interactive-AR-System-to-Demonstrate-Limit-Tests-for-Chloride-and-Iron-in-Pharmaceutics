
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client"; // Changed from Experiment entity to base44 client
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, CheckCircle, XCircle, Trophy, RotateCcw, TrendingUp, TrendingDown } from "lucide-react"; // Added TrendingUp, TrendingDown
import { motion, AnimatePresence } from "framer-motion";

export default function Quiz() {
  const navigate = useNavigate();
  const [experiment, setExperiment] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);
  const [score, setScore] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [previousScore, setPreviousScore] = useState(null); // New state for previous score
  const [user, setUser] = useState(null); // New state for current user
  const [startTime, setStartTime] = useState(Date.now()); // New state for quiz start time

  useEffect(() => {
    loadData(); // Renamed loadExperiment to loadData
  }, []);

  const loadData = async () => { // Renamed loadExperiment to loadData
    try {
      const currentUser = await base44.auth.me(); // Fetch current user
      setUser(currentUser);

      const urlParams = new URLSearchParams(window.location.search);
      const experimentId = urlParams.get('id');
      
      if (experimentId) {
        const experiments = await base44.entities.Experiment.list(); // Changed from Experiment.list() to base44.entities.Experiment.list()
        const exp = experiments.find(e => e.id === experimentId);
        setExperiment(exp);
        
        // Shuffle questions for randomization
        if (exp?.quiz_questions) {
          const shuffled = [...exp.quiz_questions].sort(() => Math.random() - 0.5);
          setQuestions(shuffled.slice(0, 5)); // Take first 5 questions
        }

        // Load previous quiz result for the current user and experiment
        const previousResults = await base44.entities.QuizResult.filter({
          experiment_id: experimentId,
          user_email: currentUser.email // Filter by user email
        }, '-created_date', 1); // Get the most recent one

        if (previousResults.length > 0) {
          setPreviousScore(previousResults[0]);
        }
      }
    } catch (error) {
      console.error("Error loading data:", error); // Changed error message
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnswerSelect = (questionIndex, answerIndex) => {
    setSelectedAnswers({
      ...selectedAnswers,
      [questionIndex]: answerIndex
    });
  };

  const handleNextQuestion = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      calculateScore();
      setShowResults(true);
    }
  };

  const calculateScore = async () => { // Made async to save results
    let correct = 0;
    questions.forEach((question, index) => {
      if (selectedAnswers[index] === question.correct_answer) {
        correct++;
      }
    });
    setScore(correct);

    // Save quiz result
    const percentage = Math.round((correct / questions.length) * 100);
    const timeTaken = Math.floor((Date.now() - startTime) / 1000); // Calculate time taken in seconds
    
    try {
      await base44.entities.QuizResult.create({
        experiment_id: experiment.id,
        experiment_title: experiment.title,
        score: correct,
        total_questions: questions.length,
        percentage: percentage,
        passed: percentage >= 70, // Assuming 70% is passing
        time_taken: timeTaken,
        user_email: user.email // Store user's email
      });
    } catch (error) {
      console.error("Error saving quiz result:", error);
    }
  };

  const resetQuiz = () => {
    setCurrentQuestion(0);
    setSelectedAnswers({});
    setShowResults(false);
    setScore(0);
    setStartTime(Date.now()); // Reset start time for new attempt
    // Re-shuffle questions
    const shuffled = [...experiment.quiz_questions].sort(() => Math.random() - 0.5);
    setQuestions(shuffled.slice(0, 5));
  };

  const getMotivationalMessage = () => {
    if (!previousScore) return null; // No previous score to compare against
    
    const currentPercentage = Math.round((score / questions.length) * 100);
    const previousPercentage = previousScore.percentage;
    
    if (currentPercentage > previousPercentage) {
      return {
        type: "improvement",
        icon: <TrendingUp className="w-6 h-6" />,
        message: `Excellent! You improved by ${currentPercentage - previousPercentage}% from your previous attempt!`,
        color: "text-green-400"
      };
    } else if (currentPercentage < previousPercentage) {
      return {
        type: "decline",
        icon: <TrendingDown className="w-6 h-6" />,
        message: `Your score decreased by ${previousPercentage - currentPercentage}%. Review the material and try again!`,
        color: "text-amber-400"
      };
    } else {
      return {
        type: "same",
        icon: <CheckCircle className="w-6 h-6" />,
        message: "You maintained your previous score. Keep up the good work!",
        color: "text-blue-400"
      };
    }
  };

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white">Loading Quiz...</p>
        </div>
      </div>
    );
  }

  if (!experiment || !questions.length) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-white text-lg">Quiz not available.</p>
          <Button 
            variant="outline" 
            onClick={() => navigate(createPageUrl("Home"))}
            className="mt-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
        </div>
      </div>
    );
  }

  if (showResults) {
    const percentage = Math.round((score / questions.length) * 100);
    const passed = percentage >= 70;
    const motivation = getMotivationalMessage(); // Get motivational message
    
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-2xl mx-auto w-full" // Added w-full for better responsiveness
        >
          <Card className="bg-white/10 backdrop-blur-md border-white/20 text-center">
            <CardHeader className="pb-6">
              <div className={`w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center ${
                passed ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
              }`}>
                {passed ? <Trophy className="w-10 h-10" /> : <XCircle className="w-10 h-10" />}
              </div>
              <CardTitle className="text-3xl text-white mb-2">
                Quiz {passed ? 'Completed!' : 'Results'}
              </CardTitle>
              <p className="text-blue-200">
                {experiment.title} Assessment
              </p>
            </CardHeader>
            <CardContent className="space-y-6"> {/* Increased space-y for better separation */}
              {/* Score Comparison */}
              <div className="grid grid-cols-2 gap-4 text-center">
                {previousScore && ( // Conditionally render previous score
                  <div className="bg-white/5 rounded-lg p-4">
                    <p className="text-sm text-blue-200 mb-1">Previous Score</p>
                    <p className="text-2xl font-bold text-white">{previousScore.percentage}%</p>
                    <p className="text-xs text-blue-300 mt-1">{previousScore.score}/{previousScore.total_questions} correct</p>
                  </div>
                )}
                <div className={`bg-white/5 rounded-lg p-4 ${!previousScore ? 'col-span-2' : ''}`}> {/* Adjust col-span if no previous score */}
                  <p className="text-sm text-blue-200 mb-1">Current Score</p>
                  <p className={`text-2xl font-bold ${passed ? 'text-green-400' : 'text-red-400'}`}>
                    {percentage}%
                  </p>
                  <p className="text-xs text-blue-300 mt-1">{score}/{questions.length} correct</p>
                </div>
              </div>

              {/* Motivational Message */}
              {motivation && ( // Conditionally render motivational message
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`p-4 rounded-lg border-2 ${
                    motivation.type === 'improvement' 
                      ? 'bg-green-500/20 border-green-500/50' 
                      : motivation.type === 'decline'
                        ? 'bg-amber-500/20 border-amber-500/50'
                        : 'bg-blue-500/20 border-blue-500/50'
                  }`}
                >
                  <div className="flex items-center justify-center gap-3">
                    <span className={motivation.color}>{motivation.icon}</span>
                    <p className={`${motivation.color} font-semibold`}>{motivation.message}</p>
                  </div>
                </motion.div>
              )}

              <Badge 
                className={`text-base px-6 py-2 ${
                  passed 
                    ? 'bg-green-500/20 text-green-300 border-green-500/30' 
                    : 'bg-red-500/20 text-red-300 border-red-500/30'
                }`}
              >
                {passed ? 'Passed' : 'Needs Improvement'}
              </Badge>

              <p className="text-blue-200 leading-relaxed">
                {passed 
                  ? 'Excellent work! You have successfully understood the key concepts of this experiment.'
                  : 'Review the experiment materials and try again to improve your understanding.'
                }
              </p>

              <div className="flex gap-4 justify-center">
                <Button
                  variant="outline"
                  onClick={resetQuiz}
                  className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                >
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Retake Quiz
                </Button>
                <Button
                  onClick={() => navigate(createPageUrl("Home"))}
                  className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Home
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  const question = questions[currentQuestion];

  return (
    <div className="min-h-screen p-4">
      <div className="max-w-4xl mx-auto pt-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Button 
              variant="outline" 
              size="icon"
              onClick={() => navigate(createPageUrl("Home"))}
              className="bg-white/10 border-white/20 text-white hover:bg-white/20"
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-white">Knowledge Check</h1>
              <p className="text-blue-200">{experiment.title}</p>
            </div>
          </div>
          <Badge variant="outline" className="border-cyan-400/30 text-cyan-300">
            {currentQuestion + 1} of {questions.length}
          </Badge>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-white/10 rounded-full h-2 mb-8">
          <motion.div 
            className="bg-gradient-to-r from-cyan-400 to-blue-500 h-2 rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>

        {/* Question Card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentQuestion}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="bg-white/10 backdrop-blur-md border-white/20 mb-8">
              <CardHeader>
                <CardTitle className="text-xl text-white leading-relaxed">
                  {question.question}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {question.options.map((option, index) => (
                    <motion.button
                      key={index}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleAnswerSelect(currentQuestion, index)}
                      className={`w-full text-left p-4 rounded-lg border transition-all ${
                        selectedAnswers[currentQuestion] === index
                          ? 'bg-cyan-500/20 border-cyan-400 text-cyan-100'
                          : 'bg-white/5 border-white/10 text-blue-100 hover:bg-white/10 hover:border-white/20'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                          selectedAnswers[currentQuestion] === index
                            ? 'border-cyan-400 bg-cyan-400'
                            : 'border-blue-300'
                        }`}>
                          {selectedAnswers[currentQuestion] === index && (
                            <div className="w-2 h-2 bg-white rounded-full" />
                          )}
                        </div>
                        <span>{option}</span>
                      </div>
                    </motion.button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </AnimatePresence>

        {/* Next Button */}
        <div className="text-right">
          <Button
            onClick={handleNextQuestion}
            disabled={selectedAnswers[currentQuestion] === undefined}
            className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed px-8 py-3"
          >
            {currentQuestion < questions.length - 1 ? 'Next Question' : 'Show Results'}
          </Button>
        </div>
      </div>
    </div>
  );
}
