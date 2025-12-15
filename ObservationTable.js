import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, CheckCircle, XCircle, Eye, Beaker, ArrowRight, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function ObservationTable({ 
  experiment, 
  results, 
  onComplete, 
  onBack 
}) {
  const [comparisonComplete, setComparisonComplete] = useState(false);
  const [userObservation, setUserObservation] = useState("");
  const [showObservationResult, setShowObservationResult] = useState(false);

  console.log('ObservationTable - Received results:', results);

  // Use exact values from turbidity measurement
  const experimentResults = {
    testOpalescence: results?.testOpalescence || 0,
    standardOpalescence: results?.standardOpalescence || "15.00",
    result: results?.result || "Pass",
    timestamp: results?.timestamp || new Date().toLocaleString(),
    sampleType: results?.sampleType || "A"
  };

  console.log('ObservationTable - Using experimentResults:', experimentResults);

  // Observation options based on sample type
  const observationOptions = experimentResults.sampleType === "B" ? [
    { value: "less", label: "Less than or equal to standard", correct: false },
    { value: "more", label: "More than standard", correct: true },
    { value: "equal", label: "Exactly equal to standard", correct: false },
    { value: "unclear", label: "Unable to determine", correct: false }
  ] : [
    { value: "less", label: "Less than or equal to standard", correct: true },
    { value: "more", label: "More than standard", correct: false },
    { value: "equal", label: "Exactly equal to standard", correct: false },
    { value: "unclear", label: "Unable to determine", correct: false }
  ];

  const handleObservationSelect = (value) => {
    setUserObservation(value);
    setShowObservationResult(false);
  };

  const handleObservationSubmit = () => {
    if (!userObservation) return;
    setShowObservationResult(true);
  };

  const isObservationCorrect = () => {
    const selected = observationOptions.find(opt => opt.value === userObservation);
    return selected?.correct || false;
  };

  const handleComparisonComplete = () => {
    setComparisonComplete(true);
    setTimeout(() => {
      onComplete();
    }, 2000);
  };

  const getResultColor = (result) => {
    return result === "Pass" ? "text-green-400" : "text-red-400";
  };

  const getResultBadge = (result) => {
    return result === "Pass" 
      ? "bg-green-500/20 text-green-300 border-green-500/30"
      : "bg-red-500/20 text-red-300 border-red-500/30";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 p-3 sm:p-4 overflow-y-auto">
      <div className="max-w-5xl mx-auto py-3 sm:py-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between gap-2 mb-4 sm:mb-6"
        >
          <div className="flex items-center gap-2 min-w-0">
            <Button 
              variant="outline" 
              size="icon"
              onClick={onBack}
              className="bg-white/10 border-white/20 text-white hover:bg-white/20 flex-shrink-0 h-8 w-8 sm:h-10 sm:w-10"
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-bold text-white truncate">Observation Results</h1>
              <p className="text-blue-200 text-xs sm:text-sm truncate">
                {experiment.title} - Sample {experimentResults.sampleType}
              </p>
            </div>
          </div>
          <Badge className="bg-cyan-500/20 text-cyan-300 border-cyan-500/30 text-xs">
            <Eye className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
            <span className="hidden sm:inline">Analysis</span>
          </Badge>
        </motion.div>

        {/* Color Comparison Visual */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="bg-white/10 backdrop-blur-md border-white/20 mb-4">
            <CardHeader className="p-3 sm:p-4 pb-2">
              <CardTitle className="text-white text-base sm:text-lg flex items-center gap-2">
                <Beaker className="w-4 h-4 sm:w-5 sm:h-5 text-cyan-400 flex-shrink-0" />
                Visual Comparison - Sample {experimentResults.sampleType}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-3 sm:p-4 pt-2">
              {/* Cylinders - Sample A: Test LIGHTER, Sample B: Test DARKER */}
              <div className="grid grid-cols-2 gap-3 sm:gap-4 mb-4">
                <div className="text-center">
                  <h3 className="text-cyan-300 font-semibold mb-2 text-xs sm:text-sm">Test Solution</h3>
                  <div className="relative mx-auto w-16 h-24 sm:w-20 sm:h-32 bg-gradient-to-b from-transparent to-gray-300 border-2 border-gray-400 rounded-lg overflow-hidden shadow-lg">
                    {/* Sample A: Test solution LIGHTER (less opaque) */}
                    {/* Sample B: Test solution DARKER (more opaque) */}
                    <div 
                      className={`absolute bottom-0 left-0 right-0 ${
                        experimentResults.sampleType === "B"
                          ? "bg-gradient-to-t from-gray-600 to-gray-500"
                          : "bg-gradient-to-t from-gray-100 to-gray-50"
                      }`}
                      style={{ 
                        height: '75%', 
                        opacity: experimentResults.sampleType === "B" ? 0.95 : 0.6
                      }}
                    >
                      <div className={`absolute inset-0 ${
                        experimentResults.sampleType === "B" ? "bg-black/30" : "bg-white/50"
                      } animate-pulse`}></div>
                    </div>
                  </div>
                  <p className="text-cyan-300 text-xs font-mono mt-1">
                    {typeof experimentResults.testOpalescence === 'number' 
                      ? experimentResults.testOpalescence.toFixed(2) 
                      : experimentResults.testOpalescence} NTU
                  </p>
                </div>

                <div className="text-center">
                  <h3 className="text-amber-300 font-semibold mb-2 text-xs sm:text-sm">Standard Solution</h3>
                  <div className="relative mx-auto w-16 h-24 sm:w-20 sm:h-32 bg-gradient-to-b from-transparent to-gray-300 border-2 border-gray-400 rounded-lg overflow-hidden shadow-lg">
                    {/* Standard solution - always the same */}
                    <div 
                      className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-gray-400 to-gray-300"
                      style={{ height: '75%', opacity: 0.9 }}
                    >
                      <div className="absolute inset-0 bg-white/30"></div>
                    </div>
                  </div>
                  <p className="text-amber-300 text-xs font-mono mt-1">
                    {typeof experimentResults.standardOpalescence === 'number' 
                      ? experimentResults.standardOpalescence.toFixed(2) 
                      : experimentResults.standardOpalescence} NTU
                  </p>
                </div>
              </div>

              {/* Interactive Observation */}
              {!comparisonComplete && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-3 bg-slate-800/50 p-3 rounded-lg border border-cyan-500/20"
                >
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-white font-semibold text-xs sm:text-sm mb-1">
                        Your Observation
                      </h4>
                      <p className="text-blue-200 text-xs mb-2">
                        Compare the solutions. What do you observe?
                      </p>
                    </div>
                  </div>

                  <Select value={userObservation} onValueChange={handleObservationSelect}>
                    <SelectTrigger className="w-full bg-slate-700 border-slate-600 text-white text-xs sm:text-sm h-9">
                      <SelectValue placeholder="Select your observation..." />
                    </SelectTrigger>
                    <SelectContent>
                      {observationOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value} className="text-xs sm:text-sm">
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  {userObservation && !showObservationResult && (
                    <Button
                      onClick={handleObservationSubmit}
                      className="w-full bg-cyan-600 hover:bg-cyan-700 h-9 text-xs sm:text-sm"
                    >
                      Submit Observation
                    </Button>
                  )}

                  <AnimatePresence>
                    {showObservationResult && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className={`p-3 rounded-lg border-2 ${
                          isObservationCorrect()
                            ? 'bg-green-500/20 border-green-500/50'
                            : 'bg-amber-500/20 border-amber-500/50'
                        }`}
                      >
                        <div className="flex items-start gap-2">
                          {isObservationCorrect() ? (
                            <>
                              <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
                              <div className="min-w-0">
                                <p className="text-green-300 font-semibold text-xs sm:text-sm mb-1">Correct!</p>
                                <p className="text-green-200 text-xs">
                                  {experimentResults.sampleType === "B" 
                                    ? `The test solution (${experimentResults.testOpalescence} NTU) is more turbid than the standard (${experimentResults.standardOpalescence} NTU).`
                                    : `The test solution (${experimentResults.testOpalescence} NTU) is less turbid than the standard (${experimentResults.standardOpalescence} NTU).`
                                  }
                                </p>
                              </div>
                            </>
                          ) : (
                            <>
                              <XCircle className="w-5 h-5 text-amber-400 flex-shrink-0" />
                              <div className="min-w-0">
                                <p className="text-amber-300 font-semibold text-xs sm:text-sm mb-1">Not Quite</p>
                                <p className="text-amber-200 text-xs">
                                  {experimentResults.sampleType === "B"
                                    ? `Look carefully - the test solution (${experimentResults.testOpalescence} NTU) is more turbid (darker) than the standard (${experimentResults.standardOpalescence} NTU).`
                                    : `Look carefully - the test solution (${experimentResults.testOpalescence} NTU) is less turbid (lighter) than the standard (${experimentResults.standardOpalescence} NTU).`
                                  }
                                </p>
                              </div>
                            </>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <Button
                    onClick={handleComparisonComplete}
                    disabled={!showObservationResult}
                    className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 h-9 text-xs sm:text-sm disabled:opacity-50"
                  >
                    <Eye className="w-4 h-4 mr-2" />
                    {showObservationResult ? 'Continue' : 'Submit observation first'}
                  </Button>
                </motion.div>
              )}

              {comparisonComplete && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex items-center justify-center gap-2 bg-green-500/20 text-green-300 px-4 py-2 rounded-lg text-xs sm:text-sm"
                >
                  <CheckCircle className="w-4 h-4" />
                  Comparison Complete
                </motion.div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Data Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="bg-white/10 backdrop-blur-md border-white/20 mb-4">
            <CardHeader className="p-3 sm:p-4 pb-2">
              <CardTitle className="text-white text-base sm:text-lg">Turbidity Data</CardTitle>
            </CardHeader>
            <CardContent className="p-3 sm:p-4 pt-2">
              <div className="overflow-x-auto -mx-3 sm:mx-0">
                <table className="w-full text-left text-xs sm:text-sm min-w-[400px]">
                  <thead>
                    <tr className="border-b border-white/20">
                      <th className="py-2 px-2 sm:px-3 text-cyan-300 font-semibold">Sample</th>
                      <th className="py-2 px-2 sm:px-3 text-cyan-300 font-semibold">Turbidity (NTU)</th>
                      <th className="py-2 px-2 sm:px-3 text-cyan-300 font-semibold">Result</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-white/10">
                      <td className="py-2 px-2 sm:px-3 text-white font-medium">Test Solution</td>
                      <td className="py-2 px-2 sm:px-3 text-blue-100 font-mono">
                        {typeof experimentResults.testOpalescence === 'number' 
                          ? experimentResults.testOpalescence.toFixed(2) 
                          : experimentResults.testOpalescence}
                      </td>
                      <td className="py-2 px-2 sm:px-3">
                        <Badge className={`${getResultBadge(experimentResults.result)} text-xs`}>
                          {experimentResults.result === "Pass" ? (
                            <CheckCircle className="w-3 h-3 mr-1" />
                          ) : (
                            <XCircle className="w-3 h-3 mr-1" />
                          )}
                          {experimentResults.result}
                        </Badge>
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2 px-2 sm:px-3 text-white font-medium">Standard Solution</td>
                      <td className="py-2 px-2 sm:px-3 text-blue-100 font-mono">
                        {typeof experimentResults.standardOpalescence === 'number' 
                          ? experimentResults.standardOpalescence.toFixed(2) 
                          : experimentResults.standardOpalescence}
                      </td>
                      <td className="py-2 px-2 sm:px-3">
                        <Badge className="bg-blue-500/20 text-blue-300 border-blue-500/30 text-xs">
                          Reference
                        </Badge>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Result Summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="bg-white/10 backdrop-blur-md border-white/20 mb-4">
            <CardHeader className="p-3 sm:p-4 pb-2">
              <CardTitle className="text-white text-base sm:text-lg">Result Summary</CardTitle>
            </CardHeader>
            <CardContent className="p-3 sm:p-4 pt-2">
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <h3 className="text-cyan-300 font-semibold text-xs sm:text-sm mb-2">Acceptance Criteria:</h3>
                  <div className="space-y-1 text-xs">
                    <div className="flex items-start gap-1">
                      <CheckCircle className="w-3 h-3 text-green-400 mt-0.5 flex-shrink-0" />
                      <span className="text-blue-100">
                        <strong>Pass:</strong> Test ≤ {experimentResults.standardOpalescence} NTU
                      </span>
                    </div>
                    <div className="flex items-start gap-1">
                      <XCircle className="w-3 h-3 text-red-400 mt-0.5 flex-shrink-0" />
                      <span className="text-blue-100">
                        <strong>Fail:</strong> Test &gt; {experimentResults.standardOpalescence} NTU
                      </span>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h3 className="text-cyan-300 font-semibold text-xs sm:text-sm mb-2">Your Result:</h3>
                  <div className={`text-2xl sm:text-3xl font-bold ${getResultColor(experimentResults.result)} mb-2`}>
                    {experimentResults.result.toUpperCase()}
                  </div>
                  <p className="text-blue-100 text-xs">
                    {experimentResults.result === "Pass" 
                      ? `Test sample (${experimentResults.testOpalescence} NTU) is within acceptable limit.`
                      : `Test sample (${experimentResults.testOpalescence} NTU) exceeds acceptable limit.`
                    }
                  </p>
                </div>
              </div>

              <div className="pt-2 mt-2 border-t border-white/10">
                <p className="text-blue-200 text-[10px] sm:text-xs">
                  Completed: {experimentResults.timestamp}
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Continue Button */}
        {comparisonComplete && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-center"
          >
            <p className="text-blue-200 text-xs mb-3">
              Proceeding to quiz in 2 seconds...
            </p>
            <Button 
              size="lg"
              onClick={onComplete}
              className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-semibold px-6 sm:px-8 py-2 sm:py-3 text-sm sm:text-base rounded-xl w-full sm:w-auto"
            >
              Continue to Quiz
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </motion.div>
        )}
      </div>
    </div>
  );
}