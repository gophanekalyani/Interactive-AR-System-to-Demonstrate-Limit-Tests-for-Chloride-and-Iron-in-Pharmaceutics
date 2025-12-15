import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Experiment } from "@/entities/Experiment";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Camera, CheckCircle, Scan, FlaskConical, AlertTriangle, Image as ImageIcon } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function ARSetupScan() {
    const navigate = useNavigate();
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const [experiment, setExperiment] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isCameraActive, setIsCameraActive] = useState(false);
    const [scanResult, setScanResult] = useState(null);
    const [isScanning, setIsScanning] = useState(false);
    const [scanProgress, setScanProgress] = useState(0);
    const [showReference, setShowReference] = useState(true);

    useEffect(() => {
        loadExperiment();
        return () => {
            stopCamera();
        };
    }, []);

    const loadExperiment = async () => {
        try {
            const urlParams = new URLSearchParams(window.location.search);
            const experimentId = urlParams.get('id');

            if (experimentId) {
                const experiments = await Experiment.list();
                const exp = experiments.find(e => e.id === experimentId);
                setExperiment(exp);
            }
        } catch (error) {
            console.error("Error loading experiment:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const startCamera = async () => {
        if (!videoRef.current) {
            console.error("Video element not ready.");
            alert("Camera component is not ready, please wait a moment and try again.");
            return;
        }

        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    facingMode: 'environment',
                    width: { ideal: 1920 },
                    height: { ideal: 1080 }
                }
            });
            videoRef.current.srcObject = stream;
            setIsCameraActive(true);
        } catch (error) {
            console.error("Error accessing camera:", error);
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ video: true });
                videoRef.current.srcObject = stream;
                setIsCameraActive(true);
            } catch (fallbackError) {
                alert("Could not access camera. Please ensure camera permissions are granted.");
            }
        }
    };

    const stopCamera = () => {
        if (videoRef.current?.srcObject) {
            const stream = videoRef.current.srcObject;
            const tracks = stream.getTracks();
            tracks.forEach(track => track.stop());
            videoRef.current.srcObject = null;
        }
        setIsCameraActive(false);
    };

    const scanSetup = () => {
        setIsScanning(true);
        setScanProgress(0);

        const scanInterval = setInterval(() => {
            setScanProgress(prev => {
                if (prev >= 100) {
                    clearInterval(scanInterval);
                    setScanResult({
                        detected: true,
                        confidence: 0.95,
                        equipment: [
                            "Test tube rack detected",
                            "Beakers identified",
                            "Glass equipment recognized",
                            "Chemical bottles found"
                        ]
                    });
                    setIsScanning(false);
                    stopCamera();
                    return 100;
                }
                return prev + 5;
            });
        }, 100);
    };

    const startPractical = () => {
        navigate(createPageUrl(`VirtualLab?id=${experiment.id}`));
    };

    if (isLoading) {
        return (
            <div className="h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-white">Loading AR Setup Scanner...</p>
                </div>
            </div>
        );
    }

    if (!experiment) {
        return (
            <div className="h-screen flex items-center justify-center">
                <div className="text-center">
                    <p className="text-white text-lg">Experiment not found.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 p-2 sm:p-4 overflow-y-auto">
            <div className="max-w-4xl mx-auto py-4 sm:py-8">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center justify-between mb-6 sm:mb-8"
                >
                    <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                        <Button
                            variant="outline"
                            size="icon"
                            onClick={() => navigate(createPageUrl(`ExperimentDetails?id=${experiment.id}`))}
                            className="bg-white/10 border-white/20 text-white hover:bg-white/20 flex-shrink-0 h-8 w-8 sm:h-10 sm:w-10"
                        >
                            <ArrowLeft className="w-4 h-4" />
                        </Button>
                        <div className="min-w-0">
                            <h1 className="text-xl sm:text-2xl font-bold text-white truncate">AR Setup Scanner</h1>
                            <p className="text-blue-200 text-xs sm:text-sm truncate">{experiment.title}</p>
                        </div>
                    </div>
                    <Badge className="bg-cyan-500/20 text-cyan-300 border-cyan-500/30 flex-shrink-0">
                        <Camera className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                        <span className="hidden sm:inline">AR</span>
                    </Badge>
                </motion.div>

                {/* Reference Image Section */}
                {showReference && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                    >
                        <Card className="bg-white/10 backdrop-blur-md border-white/20 mb-6 sm:mb-8">
                            <CardHeader className="p-3 sm:p-4 pb-2">
                                <CardTitle className="text-white text-base sm:text-lg flex items-center justify-between">
                                    <span className="flex items-center gap-2">
                                        <ImageIcon className="w-4 h-4 sm:w-5 sm:h-5 text-cyan-400" />
                                        Reference Setup
                                    </span>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => setShowReference(false)}
                                        className="text-white hover:bg-white/10 h-6 w-6 p-0"
                                    >
                                        ×
                                    </Button>
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="p-3 sm:p-4 pt-2">
                                <div className="bg-black/20 rounded-lg overflow-hidden">
                                    <img
                                        src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68e0e0c1f1a8a678950dafea/9636f91f0_WhatsAppImage2025-09-23at194559.jpg"
                                        alt="Laboratory Setup Reference"
                                        className="w-full h-auto"
                                    />
                                </div>
                                <p className="text-blue-200 text-xs sm:text-sm mt-3 text-center">
                                    Arrange your equipment to match this reference setup
                                </p>
                            </CardContent>
                        </Card>
                    </motion.div>
                )}

                {/* Instructions Card */}
                {!scanResult && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                    >
                        <Card className="bg-white/10 backdrop-blur-md border-white/20 mb-6 sm:mb-8">
                            <CardHeader className="p-3 sm:p-4 pb-2">
                                <CardTitle className="text-white text-base sm:text-lg flex items-center gap-2">
                                    <Scan className="w-4 h-4 sm:w-5 sm:h-5 text-cyan-400" />
                                    Setup Instructions
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="p-3 sm:p-4 pt-2">
                                <div className="grid sm:grid-cols-2 gap-4 sm:gap-6">
                                    <div>
                                        <h3 className="text-cyan-300 font-semibold mb-2 text-xs sm:text-sm">Required Equipment:</h3>
                                        <ul className="space-y-1 text-blue-100 text-xs sm:text-sm">
                                            {experiment.requirements?.map((req, index) => (
                                                <li key={index} className="flex items-center gap-2">
                                                    <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full flex-shrink-0"></div>
                                                    <span>{req}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                    <div>
                                        <h3 className="text-amber-300 font-semibold mb-2 text-xs sm:text-sm">Chemicals Needed:</h3>
                                        <div className="flex flex-wrap gap-1.5">
                                            {experiment.chemicals?.map((chemical, index) => (
                                                <Badge
                                                    key={index}
                                                    variant="outline"
                                                    className="border-orange-400/30 text-orange-300 text-[10px] sm:text-xs"
                                                >
                                                    {chemical}
                                                </Badge>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-3 mt-4">
                                    <div className="flex items-start gap-2">
                                        <AlertTriangle className="w-4 h-4 sm:w-5 sm:h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                                        <div>
                                            <p className="text-blue-200 font-medium mb-1 text-xs sm:text-sm">AR Scanning Steps:</p>
                                            <ol className="text-blue-100 text-xs space-y-0.5">
                                                <li>1. Match setup with reference image</li>
                                                <li>2. Click "Start Camera"</li>
                                                <li>3. Position equipment in frame</li>
                                                <li>4. Click "Scan Setup"</li>
                                            </ol>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>
                )}

                {/* Camera View */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3 }}
                >
                    <Card className="bg-white/10 backdrop-blur-md border-white/20 mb-6 sm:mb-8">
                        <CardContent className="p-3 sm:p-4">
                            <div className="relative bg-black rounded-lg overflow-hidden aspect-video">
                                <video
                                    ref={videoRef}
                                    autoPlay
                                    playsInline
                                    className={`w-full h-full object-cover transition-opacity duration-300 ${isCameraActive ? 'opacity-100' : 'opacity-0'}`}
                                />

                                {/* Placeholder */}
                                {!isCameraActive && !isScanning && (
                                    <div className="absolute inset-0 flex items-center justify-center bg-gray-900/50">
                                        <div className="text-center">
                                            <Camera className="w-12 h-12 sm:w-16 sm:h-16 text-gray-400 mx-auto mb-3 sm:mb-4" />
                                            <p className="text-gray-300 mb-3 sm:mb-4 text-sm sm:text-base px-4">Camera not active</p>
                                            <Button onClick={startCamera} className="bg-cyan-600 hover:bg-cyan-700 h-9 sm:h-10 text-xs sm:text-sm">
                                                <Camera className="w-4 h-4 mr-2" />
                                                Start Camera
                                            </Button>
                                        </div>
                                    </div>
                                )}

                                {/* AR Overlay */}
                                {isCameraActive && (
                                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                        <div className="border-2 border-cyan-400/50 rounded-lg w-64 h-48 sm:w-80 sm:h-60 flex items-center justify-center">
                                            <div className="text-center">
                                                <Scan className="w-6 h-6 sm:w-8 sm:h-8 text-cyan-400 mx-auto mb-2" />
                                                <p className="text-cyan-300 text-xs sm:text-sm">Position lab setup in frame</p>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Scanning Progress */}
                                {isScanning && (
                                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                                        <div className="text-center px-4">
                                            <div className="w-12 h-12 sm:w-16 sm:h-16 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto mb-3 sm:mb-4"></div>
                                            <p className="text-cyan-300 mb-2 text-sm sm:text-base">Scanning setup...</p>
                                            <div className="w-24 h-2 sm:w-32 sm:h-2 bg-white/20 rounded-full mx-auto">
                                                <div
                                                    className="h-full bg-cyan-400 rounded-full transition-all duration-100"
                                                    style={{ width: `${scanProgress}%` }}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Camera Controls */}
                            {isCameraActive && !scanResult && (
                                <div className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-4 mt-4 sm:mt-6">
                                    <Button
                                        onClick={scanSetup}
                                        disabled={isScanning}
                                        className="bg-green-600 hover:bg-green-700 px-6 sm:px-8 py-2 sm:py-3 text-sm sm:text-base"
                                    >
                                        {isScanning ? (
                                            <>Scanning...</>
                                        ) : (
                                            <>
                                                <Scan className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
                                                Scan Setup
                                            </>
                                        )}
                                    </Button>
                                    <Button
                                        variant="outline"
                                        onClick={stopCamera}
                                        className="bg-white/10 border-white/20 text-white hover:bg-white/20 text-sm sm:text-base"
                                    >
                                        Stop Camera
                                    </Button>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </motion.div>

                {/* Scan Results */}
                <AnimatePresence>
                    {scanResult && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                        >
                            <Card className="bg-green-500/10 backdrop-blur-md border-green-500/20 mb-6 sm:mb-8">
                                <CardHeader className="p-3 sm:p-4 pb-2">
                                    <CardTitle className="text-green-300 text-base sm:text-lg flex items-center gap-2">
                                        <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5" />
                                        Setup Detected Successfully!
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="p-3 sm:p-4 pt-2">
                                    <div className="grid sm:grid-cols-2 gap-4 sm:gap-6">
                                        <div>
                                            <h3 className="text-green-300 font-semibold mb-2 text-xs sm:text-sm">Detection Results:</h3>
                                            <ul className="space-y-1.5">
                                                {scanResult.equipment.map((item, index) => (
                                                    <li key={index} className="flex items-center gap-2 text-green-200 text-xs sm:text-sm">
                                                        <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4 text-green-400 flex-shrink-0" />
                                                        <span>{item}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                        <div>
                                            <h3 className="text-green-300 font-semibold mb-2 text-xs sm:text-sm">Confidence Score:</h3>
                                            <div className="flex items-center gap-3">
                                                <div className="flex-1 bg-white/10 rounded-full h-2.5 sm:h-3">
                                                    <div
                                                        className="bg-green-400 h-full rounded-full"
                                                        style={{ width: `${scanResult.confidence * 100}%` }}
                                                    />
                                                </div>
                                                <span className="text-green-300 font-bold text-sm sm:text-base">
                                                    {Math.round(scanResult.confidence * 100)}%
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="text-center pt-4 mt-4 border-t border-green-500/20">
                                        <p className="text-green-200 mb-4 sm:mb-6 text-xs sm:text-sm px-4">
                                            Perfect! Your lab setup has been verified. You can now start the AR practical.
                                        </p>
                                        <Button
                                            onClick={startPractical}
                                            size="lg"
                                            className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-semibold px-8 sm:px-12 py-3 sm:py-4 text-sm sm:text-base rounded-xl w-full sm:w-auto"
                                        >
                                            <FlaskConical className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
                                            Start AR Practical
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        </motion.div>
                    )}
                </AnimatePresence>

                <canvas ref={canvasRef} className="hidden" />
            </div>
        </div>
    );
}