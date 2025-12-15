import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Play, Clock, FlaskConical, AlertTriangle, BookOpen, Target, Youtube, FileQuestion, Microscope, Beaker } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import EquipmentViewer from "../components/lab/EquipmentViewer";

export default function ExperimentDetails() {
  const navigate = useNavigate();
  const [experiment, setExperiment] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showVideo, setShowVideo] = useState(false);
  const [showEquipment, setShowEquipment] = useState(false);
  
  useEffect(() => {
    loadExperiment();
  }, []);

  const loadExperiment = async () => {
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const experimentId = urlParams.get('id');
      
      if (experimentId) {
        const experiments = await base44.entities.Experiment.list();
        const exp = experiments.find(e => e.id === experimentId);
        setExperiment(exp);
      }
    } catch (error) {
      console.error("Error loading experiment:", error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="animate-pulse space-y-8">
          <div className="h-8 bg-white/10 rounded w-1/3"></div>
          <div className="h-12 bg-white/10 rounded"></div>
          <div className="grid md:grid-cols-2 gap-8">
            <div className="h-64 bg-white/10 rounded"></div>
            <div className="h-64 bg-white/10 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!experiment) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center">
        <FlaskConical className="w-16 h-16 text-blue-400 mx-auto mb-4 opacity-50" />
        <p className="text-blue-200 text-lg">Experiment not found.</p>
        <Button 
          variant="outline" 
          onClick={() => navigate(createPageUrl("Home"))}
          className="mt-4"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Home
        </Button>
      </div>
    );
  }

  return (
    <div className="relative z-10">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-4 mb-8"
        >
          <Button 
            variant="outline" 
            size="icon" 
            onClick={() => navigate(createPageUrl("Home"))}
            className="bg-white/10 border-white/20 text-white hover:bg-white/20"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-white">{experiment.title}</h1>
            <p className="text-blue-200 mt-1">Laboratory Manual</p>
          </div>
        </motion.div>

        {/* Video Modal */}
        {showVideo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowVideo(false)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="bg-slate-800 rounded-2xl overflow-hidden max-w-4xl w-full shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between p-4 border-b border-white/10">
                <h3 className="text-lg font-semibold text-white">Tutorial Video</h3>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowVideo(false)}
                  className="bg-white/10 text-white border-white/20 hover:bg-white/20"
                >
                  Close
                </Button>
              </div>
              <div className="aspect-video">
                <iframe
                  src="https://www.youtube.com/embed/lv939RFqhIo"
                  title="Chemistry Lab Tutorial"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full"
                ></iframe>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* Equipment Viewer Modal */}
        <AnimatePresence>
          {showEquipment && (
            <EquipmentViewer
              equipment={experiment.requirements}
              onClose={() => setShowEquipment(false)}
            />
          )}
        </AnimatePresence>

        {/* Lab Manual Content */}
        <div className="grid lg:grid-cols-3 gap-8 mb-12">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Aim */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card className="bg-white/5 backdrop-blur-md border-white/10">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center gap-2 text-white">
                    <Target className="w-5 h-5 text-cyan-400" />
                    Aim
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-blue-100 leading-relaxed">{experiment.aim}</p>
                </CardContent>
              </Card>
            </motion.div>

            {/* Chemical Reaction */}
            {experiment.chemical_reaction && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15 }}
              >
                <Card className="bg-white/5 backdrop-blur-md border-white/10">
                  <CardHeader className="pb-4">
                    <CardTitle className="flex items-center gap-2 text-white">
                      <FlaskConical className="w-5 h-5 text-cyan-400" />
                      Chemical Reaction
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="bg-slate-800/50 rounded-lg p-4 font-mono text-center">
                      <p className="text-cyan-300 text-lg mb-2">{experiment.chemical_reaction.equation}</p>
                      <p className="text-amber-300 text-sm">Conditions: {experiment.chemical_reaction.conditions}</p>
                      <p className="text-green-300 text-sm mt-2">Observation: {experiment.chemical_reaction.observation}</p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* Principle */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="bg-white/5 backdrop-blur-md border-white/10">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center gap-2 text-white">
                    <BookOpen className="w-5 h-5 text-cyan-400" />
                    Principle
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-blue-100 leading-relaxed">{experiment.principle}</p>
                </CardContent>
              </Card>
            </motion.div>

            {/* Procedure */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card className="bg-white/5 backdrop-blur-md border-white/10">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center gap-2 text-white">
                    <Clock className="w-5 h-5 text-cyan-400" />
                    Stepwise Procedure
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="text-cyan-300 font-semibold mb-3 flex items-center gap-2">
                        <FlaskConical className="w-4 h-4" />
                        Test Sample
                      </h4>
                      <div className="space-y-3">
                        {experiment.procedure?.map((step, index) => (
                          <div key={index} className="flex items-start gap-3">
                            <div className="w-6 h-6 bg-cyan-500/20 text-cyan-300 rounded-full flex items-center justify-center text-sm font-medium flex-shrink-0">
                              {step.step}
                            </div>
                            <p className="text-blue-100 text-sm leading-relaxed">{step.test_action}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h4 className="text-amber-300 font-semibold mb-3 flex items-center gap-2">
                        <FlaskConical className="w-4 h-4" />
                        Standard
                      </h4>
                      <div className="space-y-3">
                        {experiment.procedure?.map((step, index) => (
                          <div key={index} className="flex items-start gap-3">
                            <div className="w-6 h-6 bg-amber-500/20 text-amber-300 rounded-full flex items-center justify-center text-sm font-medium flex-shrink-0">
                              {step.step}
                            </div>
                            <p className="text-blue-100 text-sm leading-relaxed">{step.standard_action}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Sample Preparation Info */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.35 }}
            >
              <Card className="bg-white/5 backdrop-blur-md border-white/10">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center gap-2 text-white">
                    <Beaker className="w-5 h-5 text-cyan-400" />
                    Sample Preparation Methods
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {[
                      {
                        name: "Sample A - Sodium Carbonate",
                        quantity: "0.5 g",
                        procedure: "Weigh accurately about 0.5 g of the sample. Dissolve it in 30–40 mL of distilled water. Add 1 mL of dilute nitric acid (10% v/v) and make up the volume to 50 mL with distilled water. Take 10 mL of this solution, add 1 mL of 5% silver nitrate (AgNO₃) solution, stir well, and allow it to stand. Compare the turbidity with the standard solution.",
                        badge: "Low Chloride - PASS",
                        color: "green"
                      },
                      {
                        name: "Sample B - Magnesium Sulphate",
                        quantity: "1.0 g",
                        procedure: "Weigh accurately about 1.0 g of the sample. Dissolve it in 30–40 mL of distilled water. Add 1 mL of dilute nitric acid (10% v/v) and make up the volume to 50 mL. Take 10 mL of this solution, add 1 mL of 5% silver nitrate solution, mix properly, and compare the resulting turbidity with the standard chloride solution.",
                        badge: "High Chloride - FAIL",
                        color: "red"
                      }
                    ].map((sample, idx) => (
                      <div key={idx} className="pb-6 border-b border-white/10 last:border-0 last:pb-0">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="text-white font-semibold">{sample.name}</h4>
                          <Badge className={`bg-${sample.color}-500/20 text-${sample.color}-300 border-${sample.color}-500/30`}>
                            {sample.badge}
                          </Badge>
                        </div>
                        <p className="text-blue-200 text-xs mb-2">
                          <strong>Quantity:</strong> {sample.quantity}
                        </p>
                        <p className="text-blue-100 text-sm leading-relaxed">
                          {sample.procedure}
                        </p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Requirements */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card className="bg-white/5 backdrop-blur-md border-white/10">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-white text-lg">Equipment Required</CardTitle>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setShowEquipment(true)}
                      className="bg-cyan-500/20 border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/30"
                    >
                      <Microscope className="w-4 h-4 mr-1" />
                      View
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {experiment.requirements?.map((req, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-cyan-400 rounded-full"></div>
                        <span className="text-blue-100 text-sm">{req}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Chemicals */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="bg-white/5 backdrop-blur-md border-white/10">
                <CardHeader className="pb-4">
                  <CardTitle className="text-white text-lg">Chemicals</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {experiment.chemicals?.map((chemical, index) => (
                      <Badge 
                        key={index} 
                        variant="outline" 
                        className="border-orange-400/30 text-orange-300 text-xs mr-2 mb-2"
                      >
                        {chemical}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Safety Notice */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card className="bg-red-500/10 backdrop-blur-md border-red-500/20">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center gap-2 text-red-300 text-lg">
                    <AlertTriangle className="w-5 h-5" />
                    Safety Notice
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-red-200 text-sm leading-relaxed">
                    This virtual experiment simulates real laboratory conditions. 
                    Follow all safety protocols when performing actual experiments.
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="text-center space-y-4"
        >
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center flex-wrap">
            <Button 
              size="lg"
              variant="outline"
              onClick={() => setShowVideo(true)}
              className="border-red-400/50 text-red-300 hover:bg-red-500/20 px-8 py-4 text-lg"
            >
              <Youtube className="w-6 h-6 mr-3" />
              Watch Tutorial
            </Button>
            
            <Button 
              size="lg"
              onClick={() => navigate(createPageUrl(`VirtualLab?id=${experiment.id}`))}
              className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-semibold px-8 py-4 text-lg rounded-xl shadow-2xl hover:shadow-cyan-500/25 transition-all duration-300"
            >
              <Play className="w-6 h-6 mr-3" />
              Start AR Practical
            </Button>

            <Button 
              size="lg"
              variant="outline"
              onClick={() => navigate(createPageUrl(`Quiz?id=${experiment.id}`))}
              className="border-purple-400/50 text-purple-300 hover:bg-purple-500/20 px-8 py-4 text-lg"
            >
              <FileQuestion className="w-6 h-6 mr-3" />
              Start Quiz
            </Button>
          </div>
          
          <p className="text-blue-300 text-sm">
            Watch tutorial, select your sample, perform the interactive AR experiment, then test your knowledge.
          </p>
        </motion.div>
      </div>
    </div>
  );
}