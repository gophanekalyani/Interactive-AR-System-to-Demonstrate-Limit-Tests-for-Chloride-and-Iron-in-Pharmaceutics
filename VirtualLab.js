import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import VirtualLabInterface from "../components/lab/VirtualLabInterface";
import ObservationTable from "../components/lab/ObservationTable";
import SampleSelectionScreen from "../components/lab/SampleSelectionScreen";

export default function VirtualLab() {
  const navigate = useNavigate();
  const [experiment, setExperiment] = useState(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [showObservations, setShowObservations] = useState(false);
  const [experimentResults, setExperimentResults] = useState(null);
  const [selectedSample, setSelectedSample] = useState(null);
  const [sessionId, setSessionId] = useState(null);
  const [startTime, setStartTime] = useState(null);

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

  const handleSampleSelection = async (sample) => {
    console.log("Sample selected:", sample);
    setSelectedSample(sample);

    // Create experiment session
    try {
      const user = await base44.auth.me();
      const session = await base44.entities.ExperimentSession.create({
        experiment_id: experiment.id,
        experiment_title: experiment.title,
        user_email: user.email,
        user_name: user.full_name || user.email,
        start_time: new Date().toISOString(),
        completed: false,
        sample_type: sample
      });
      setSessionId(session.id);
      setStartTime(Date.now());
    } catch (error) {
      console.error("Error creating session:", error);
    }
  };

  const handleStepComplete = (results) => {
    if (results) {
      // Results passed from TurbidityTesterView
      console.log("Results received:", results);
      setExperimentResults(results);
      setShowObservations(true);

      // Update session as completed
      if (sessionId && startTime) {
        const durationMinutes = Math.floor((Date.now() - startTime) / 60000);
        base44.entities.ExperimentSession.update(sessionId, {
          end_time: new Date().toISOString(),
          duration_minutes: durationMinutes,
          completed: true
        });
      }
    } else if (experiment && currentStep < experiment.procedure.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleObservationsComplete = () => {
    navigate(createPageUrl(`Quiz?id=${experiment.id}`));
  };

  const handleBackToDetails = () => {
    navigate(createPageUrl(`ExperimentDetails?id=${experiment.id}`));
  };

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-slate-900">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white">Loading Virtual Lab...</p>
        </div>
      </div>
    );
  }

  if (!experiment) {
    return (
      <div className="h-screen flex items-center justify-center bg-slate-900">
        <div className="text-center">
          <p className="text-white text-lg">Experiment not found.</p>
        </div>
      </div>
    );
  }

  // Show sample selection screen first
  if (!selectedSample) {
    return (
      <SampleSelectionScreen
        onSelectSample={handleSampleSelection}
        onBack={handleBackToDetails}
      />
    );
  }

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-black">
      {!showObservations ? (
        <VirtualLabInterface 
          experiment={experiment}
          currentStep={currentStep}
          onStepComplete={handleStepComplete}
          onBack={handleBackToDetails}
          selectedSample={selectedSample}
        />
      ) : (
        <ObservationTable 
          experiment={experiment}
          results={experimentResults}
          onComplete={handleObservationsComplete}
          onBack={handleBackToDetails}
        />
      )}
    </div>
  );
}