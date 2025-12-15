
"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { ArrowLeft, VolumeX, Volume2, RotateCcw, ChevronUp, ChevronDown, Info, HelpCircle, Zap } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import ChemistryLabScene from "./ChemistryLabScene"
import VoiceNarrator from "./VoiceNarrator"
import TurbidityTesterView from "./TurbidityTesterView"

export default function VirtualLabInterface({ experiment, currentStep, onStepComplete, onBack, selectedSample }) {
  const [isNarrating, setIsNarrating] = useState(true)
  const [isMuted, setIsMuted] = useState(false)
  const [sceneKey, setSceneKey] = useState(0)
  const [isPanelCollapsed, setIsPanelCollapsed] = useState(false)
  const [showHint, setShowHint] = useState(false)
  const [isMobile, setIsMobile] = useState(false)

  const currentProcedure = experiment.procedure[currentStep]
  const shouldShowTurbidityTester = currentStep >= 4
  const progressPercentage = ((currentStep + 1) / experiment.procedure.length) * 100

  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth < 1024
      setIsMobile(mobile)
      if (mobile) setIsPanelCollapsed(true)
    }
    checkMobile()
    window.addEventListener("resize", checkMobile)
    return () => window.removeEventListener("resize", checkMobile)
  }, [])

  useEffect(() => {
    if (currentProcedure?.voice_instruction && !isMuted && !shouldShowTurbidityTester) {
      setTimeout(() => setIsNarrating(true), 500)
    }
  }, [currentStep, currentProcedure?.voice_instruction, isMuted, shouldShowTurbidityTester])

  const handleNarrationComplete = () => {
    setIsNarrating(false)
  }

  const resetExperiment = () => {
    if (confirm("Are you sure you want to restart the experiment? All progress will be lost.")) {
      setSceneKey((prev) => prev + 1)
      window.location.reload()
    }
  }

  const getStepHint = () => {
    const hints = [
      "📍 Tip: Drag the Sample Solution beaker close to the test cylinder and release to pour",
      "⚗️ Tip: Add Nitric Acid carefully - drag it to the test cylinder",
      "💧 Tip: Pour distilled water to dilute the solution to 50ml mark",
      "✨ Tip: Add Silver Nitrate - watch for the opalescent reaction!",
      "🔬 Tip: Compare the turbidity of both solutions",
    ]
    return hints[currentStep] || "Follow the instructions carefully"
  }

  return (
    <div className="h-screen w-screen flex flex-col bg-black overflow-hidden">
      {/* Top Header - Fixed */}
      <div className="bg-gradient-to-r from-slate-900 to-blue-900 shadow-lg z-50 safe-top">
        <div className="px-3 py-2 sm:px-4 sm:py-3">
          <div className="flex items-center justify-between gap-2">
            {/* Left: Back Button + Title */}
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <Button
                variant="outline"
                size={isMobile ? "sm" : "default"}
                onClick={onBack}
                className="bg-white/10 border-white/20 text-white hover:bg-white/20 flex-shrink-0"
              >
                <ArrowLeft className="w-4 h-4" />
                {!isMobile && <span className="ml-2">Back</span>}
              </Button>
              <div className="min-w-0">
                <h1 className="text-white font-semibold text-sm sm:text-base truncate">{experiment.title}</h1>
                {!isMobile && (
                  <p className="text-blue-200 text-xs truncate">
                    Step {currentStep + 1} of {experiment.procedure.length}
                  </p>
                )}
              </div>
            </div>

            {/* Right: Control Buttons */}
            <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setShowHint(!showHint)}
                className="bg-white/10 border-white/20 text-white hover:bg-white/20 h-8 w-8 sm:h-10 sm:w-10"
                title="Show Hint"
              >
                <HelpCircle className="w-4 h-4" />
              </Button>

              <Button
                variant="outline"
                size="icon"
                onClick={() => setIsMuted(!isMuted)}
                className="bg-white/10 border-white/20 text-white hover:bg-white/20 h-8 w-8 sm:h-10 sm:w-10"
                title={isMuted ? "Unmute" : "Mute"}
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </Button>

              <Button
                variant="outline"
                size="icon"
                onClick={resetExperiment}
                className="bg-white/10 border-white/20 text-white hover:bg-white/20 h-8 w-8 sm:h-10 sm:w-10"
                title="Reset Experiment"
              >
                <RotateCcw className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-2 sm:mt-3">
            <div className="flex items-center justify-between text-xs text-blue-200 mb-1">
              <span>Progress</span>
              <span className="font-semibold">{Math.round(progressPercentage)}%</span>
            </div>
            <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden">
              <motion.div
                className="bg-gradient-to-r from-cyan-400 to-blue-500 h-2 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${progressPercentage}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Hint Overlay */}
      <AnimatePresence>
        {showHint && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-16 sm:top-20 left-4 right-4 z-40 mx-auto max-w-md"
          >
            <Card className="bg-gradient-to-r from-amber-500 to-orange-500 border-0 shadow-2xl">
              <CardContent className="p-3 sm:p-4">
                <div className="flex items-start gap-2 sm:gap-3">
                  <Zap className="w-5 h-5 sm:w-6 sm:h-6 text-white flex-shrink-0 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-semibold text-sm sm:text-base mb-1">Quick Hint</p>
                    <p className="text-white/90 text-xs sm:text-sm leading-relaxed">{getStepHint()}</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowHint(false)}
                    className="text-white hover:bg-white/20 h-6 w-6 p-0 flex-shrink-0"
                  >
                    ×
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Lab Scene - Flexible Height */}
      <div className="flex-1 relative overflow-hidden min-h-0">
        {shouldShowTurbidityTester ? (
          <TurbidityTesterView 
            selectedSample={selectedSample}
            onComplete={onStepComplete} 
          />
        ) : (
          <ChemistryLabScene
            key={sceneKey}
            currentStep={currentStep}
            experiment={experiment}
            onInteractionComplete={onStepComplete}
          />
        )}
      </div>

      {/* Bottom Control Panel - Collapsible on Mobile */}
      {!shouldShowTurbidityTester && (
        <div className="relative safe-bottom">
          {/* Collapse/Expand Button for Mobile */}
          {isMobile && (
            <div className="absolute -top-8 left-1/2 -translate-x-1/2 z-50">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsPanelCollapsed(!isPanelCollapsed)}
                className="bg-slate-900/90 border-white/20 text-white hover:bg-slate-800 rounded-full shadow-lg px-4"
              >
                {isPanelCollapsed ? (
                  <>
                    <ChevronUp className="w-4 h-4 mr-1" />
                    Show Info
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-4 h-4 mr-1" />
                    Hide Info
                  </>
                )}
              </Button>
            </div>
          )}

          {/* Control Panel Content */}
          <AnimatePresence>
            {!isPanelCollapsed && (
              <motion.div
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "100%" }}
                transition={{ type: "spring", damping: 30, stiffness: 250 }}
                className="bg-slate-900/95 backdrop-blur-lg shadow-2xl border-t border-white/10"
              >
                <div className="p-3 sm:p-4 max-w-7xl mx-auto">
                  <motion.div
                    key={currentStep}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4"
                  >
                    {/* Current Step Info */}
                    <Card className="bg-black/20 border-white/10">
                      <CardContent className="p-3 sm:p-4">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="text-white font-semibold text-sm sm:text-base">Current Step</h3>
                          <Badge className="bg-cyan-500/20 text-cyan-300 border-cyan-500/30 text-xs">
                            {currentStep + 1}/{experiment.procedure.length}
                          </Badge>
                        </div>
                        <div>
                          <h4 className="text-cyan-300 font-medium text-xs sm:text-sm mb-1">Action:</h4>
                          <p className="text-blue-100 text-xs sm:text-sm leading-relaxed">
                            {currentProcedure.test_action}
                          </p>
                        </div>
                      </CardContent>
                    </Card>

                    {/* AI Assistant */}
                    <Card className="bg-black/20 border-white/10">
                      <CardContent className="p-3 sm:p-4">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="text-white font-semibold text-sm sm:text-base">AI Assistant</h3>
                          <Badge
                            variant="outline"
                            className={`text-xs ${
                              isNarrating
                                ? "border-green-400/30 text-green-300 animate-pulse"
                                : "border-blue-400/30 text-blue-300"
                            }`}
                          >
                            {isNarrating ? "🔊 SPEAKING" : "✓ READY"}
                          </Badge>
                        </div>
                        <p className="text-blue-100 text-xs sm:text-sm leading-relaxed">
                          {currentProcedure.voice_instruction}
                        </p>
                      </CardContent>
                    </Card>
                  </motion.div>

                  {/* Mobile Instructions */}
                  {isMobile && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-3 text-center">
                      <p className="text-blue-200 text-xs flex items-center justify-center gap-2">
                        <Info className="w-4 h-4" />
                        Drag beakers to cylinders • Pinch to zoom • Swipe to rotate
                      </p>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Voice Narrator */}
      <VoiceNarrator
        text={currentProcedure?.voice_instruction}
        isPlaying={isNarrating && !isMuted}
        onComplete={handleNarrationComplete}
      />
    </div>
  )
}
