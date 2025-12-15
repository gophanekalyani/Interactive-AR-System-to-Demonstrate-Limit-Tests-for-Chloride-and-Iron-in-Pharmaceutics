import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FlaskConical, CheckCircle, XCircle, Beaker } from "lucide-react";
import { motion } from "framer-motion";

export default function SampleSelectionScreen({ onSelectSample, onBack }) {
  const [selectedSample, setSelectedSample] = useState(null);

  const samples = [
    {
      id: "A",
      name: "Sample Solution A",
      substance: "Sodium Carbonate",
      quantity: "0.5 g",
      description: "Low chloride content - Expected to PASS the limit test",
      expectedResult: "PASS",
      icon: CheckCircle,
      color: "from-green-400 to-emerald-500",
      bgColor: "bg-green-500/10",
      borderColor: "border-green-500/30",
      textColor: "text-green-300"
    },
    {
      id: "B",
      name: "Sample Solution B",
      substance: "Magnesium Sulphate",
      quantity: "1.0 g",
      description: "High chloride content - Expected to FAIL the limit test",
      expectedResult: "FAIL",
      icon: XCircle,
      color: "from-red-400 to-rose-500",
      bgColor: "bg-red-500/10",
      borderColor: "border-red-500/30",
      textColor: "text-red-300"
    }
  ];

  const handleSelect = (sampleId) => {
    setSelectedSample(sampleId);
  };

  const handleContinue = () => {
    if (selectedSample) {
      onSelectSample(selectedSample);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 flex items-center justify-center p-4">
      <div className="max-w-5xl w-full">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md rounded-full px-6 py-2 mb-4">
            <FlaskConical className="w-5 h-5 text-cyan-400" />
            <span className="text-sm text-cyan-200 font-medium">Sample Selection</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">
            Choose Your Sample Solution
          </h1>
          <p className="text-blue-200 text-lg">
            Select which sample you want to test for chloride content
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {samples.map((sample, index) => {
            const Icon = sample.icon;
            const isSelected = selectedSample === sample.id;
            
            return (
              <motion.div
                key={sample.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card
                  className={`cursor-pointer transition-all duration-300 ${
                    isSelected
                      ? `${sample.bgColor} border-2 ${sample.borderColor} shadow-lg scale-105`
                      : 'bg-white/5 backdrop-blur-md border-white/10 hover:bg-white/10 hover:border-white/20'
                  }`}
                  onClick={() => handleSelect(sample.id)}
                >
                  <CardHeader className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className={`w-16 h-16 bg-gradient-to-br ${sample.color} rounded-full flex items-center justify-center`}>
                        <Icon className="w-8 h-8 text-white" />
                      </div>
                      <Badge className={`${sample.bgColor} ${sample.textColor} ${sample.borderColor}`}>
                        {sample.expectedResult}
                      </Badge>
                    </div>
                    
                    <CardTitle className="text-2xl text-white mb-2">
                      {sample.name}
                    </CardTitle>
                    
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2">
                        <Beaker className="w-4 h-4 text-cyan-400" />
                        <span className="text-blue-200">
                          <strong className="text-white">{sample.substance}</strong> ({sample.quantity})
                        </span>
                      </div>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="p-6 pt-0">
                    <p className="text-blue-200 text-sm leading-relaxed mb-4">
                      {sample.description}
                    </p>
                    
                    {isSelected && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className={`flex items-center gap-2 p-3 rounded-lg ${sample.bgColor} ${sample.borderColor} border`}
                      >
                        <CheckCircle className={`w-5 h-5 ${sample.textColor}`} />
                        <span className={`text-sm font-medium ${sample.textColor}`}>
                          Sample Selected
                        </span>
                      </motion.div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="flex gap-4 justify-center"
        >
          <Button
            variant="outline"
            size="lg"
            onClick={onBack}
            className="bg-white/10 border-white/20 text-white hover:bg-white/20 px-8"
          >
            Back to Details
          </Button>
          
          <Button
            size="lg"
            onClick={handleContinue}
            disabled={!selectedSample}
            className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-semibold px-12 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Continue to Experiment
          </Button>
        </motion.div>
      </div>
    </div>
  );
}