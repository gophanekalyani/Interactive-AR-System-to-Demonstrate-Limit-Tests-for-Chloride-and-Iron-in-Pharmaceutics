import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

const TurbidityTesterView = ({ onComplete, selectedSample = 'A' }) => {
  const [stage, setStage] = useState('initial');
  const [testValue, setTestValue] = useState(0);
  const [standardValue, setStandardValue] = useState(0);

  console.log("TurbidityTesterView - selectedSample:", selectedSample);

  useEffect(() => {
    if (stage === 'testing') {
      const standardTarget = 15.00;
      let testTarget;
      
      // Sample A = PASS (less than standard: 13-14.5)
      // Sample B = FAIL (more than standard: 16-18)
      if (selectedSample === 'B') {
        testTarget = parseFloat((Math.random() * (18.0 - 16.0) + 16.0).toFixed(2));
        console.log("Sample B selected - test value:", testTarget);
      } else {
        testTarget = parseFloat((Math.random() * (14.5 - 13.0) + 13.0).toFixed(2));
        console.log("Sample A selected - test value:", testTarget);
      }

      const animateValue = (setter, target, duration) => {
        let start = 0;
        const increment = target / (duration / 16);
        const interval = setInterval(() => {
          start += increment;
          if (start >= target) {
            setter(target);
            clearInterval(interval);
          } else {
            setter(parseFloat(start.toFixed(2)));
          }
        }, 16);
      };
      
      setTimeout(() => animateValue(setStandardValue, standardTarget, 1500), 500);
      setTimeout(() => animateValue(setTestValue, testTarget, 2000), 1000);
      setTimeout(() => setStage('results'), 3500);
    }
  }, [stage, selectedSample]);

  const getResult = () => {
    if (stage !== 'results') return { text: '---', color: 'text-white' };
    
    const result = testValue <= standardValue ? 'PASS' : 'FAIL';
    const color = result === 'PASS' ? 'text-green-400' : 'text-red-400';
    
    console.log("Result - test:", testValue, "standard:", standardValue, "result:", result);
    
    return { text: result, color };
  };
  
  const result = getResult();

  const handleContinue = () => {
    const finalResult = testValue <= standardValue ? 'Pass' : 'Fail';
    
    const results = {
      testOpalescence: testValue,
      standardOpalescence: standardValue.toFixed(2),
      result: finalResult,
      timestamp: new Date().toLocaleString(),
      sampleType: selectedSample
    };
    
    console.log("Sending results:", results);
    onComplete(results);
  };

  return (
    <div className="h-full w-full flex items-center justify-center bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 p-2 sm:p-4">
      <motion.div 
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="bg-slate-800 border border-slate-700 rounded-2xl p-4 sm:p-8 w-full max-w-2xl shadow-2xl"
      >
        <h2 className="text-xl sm:text-3xl font-bold text-white text-center mb-4 sm:mb-8">Turbidity Analysis</h2>

        <div className="grid grid-cols-2 gap-3 sm:gap-8 mb-4 sm:mb-8">
          <div className="bg-slate-700/50 p-3 sm:p-6 rounded-lg text-center">
            <h3 className="text-sm sm:text-xl font-semibold text-amber-300 mb-2 sm:mb-4">Standard Solution</h3>
            <div className="bg-black text-2xl sm:text-5xl font-mono p-2 sm:p-4 rounded-lg text-cyan-400 h-16 sm:h-24 flex items-center justify-center">
              {standardValue.toFixed(2)}
            </div>
            <p className="text-xs sm:text-sm text-slate-400 mt-1 sm:mt-2">NTU</p>
          </div>

          <div className="bg-slate-700/50 p-3 sm:p-6 rounded-lg text-center">
            <h3 className="text-sm sm:text-xl font-semibold text-cyan-300 mb-2 sm:mb-4">Test Solution</h3>
            <div className="bg-black text-2xl sm:text-5xl font-mono p-2 sm:p-4 rounded-lg text-cyan-400 h-16 sm:h-24 flex items-center justify-center">
              {testValue.toFixed(2)}
            </div>
            <p className="text-xs sm:text-sm text-slate-400 mt-1 sm:mt-2">NTU</p>
          </div>
        </div>

        {stage === 'initial' && (
          <div className="text-center">
            <Button 
              size="lg" 
              onClick={() => setStage('testing')} 
              className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 w-full sm:w-auto px-6 sm:px-8 py-3 text-sm sm:text-base"
            >
              Measure Turbidity
            </Button>
          </div>
        )}

        {stage === 'testing' && (
          <div className="text-center text-sm sm:text-lg text-blue-300 animate-pulse">
            Measuring turbidity levels...
          </div>
        )}
        
        {stage === 'results' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center space-y-3 sm:space-y-6"
          >
            <div className="bg-slate-900 rounded-lg p-3 sm:p-4">
              <p className="text-sm sm:text-lg text-slate-300">Final Result</p>
              <p className={`text-4xl sm:text-6xl font-bold ${result.color}`}>{result.text}</p>
            </div>
            <p className="text-slate-300 text-xs sm:text-base px-2">
              {testValue <= standardValue 
                ? `The test sample opalescence (${testValue.toFixed(2)} NTU) is within the acceptable limit (≤ ${standardValue.toFixed(2)} NTU).`
                : `The test sample opalescence (${testValue.toFixed(2)} NTU) exceeds the acceptable limit (> ${standardValue.toFixed(2)} NTU).`
              }
            </p>
            <Button 
              size="lg" 
              onClick={handleContinue} 
              className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 w-full sm:w-auto px-6 sm:px-8 py-3 text-sm sm:text-base"
            >
              Continue to Observation
              <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 ml-2" />
            </Button>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
};

export default TurbidityTesterView;