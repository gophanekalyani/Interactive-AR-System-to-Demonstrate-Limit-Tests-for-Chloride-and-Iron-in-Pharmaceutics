import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FlaskConical, Beaker, TestTube, ArrowRight, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

export default function Home() {
  const [experiments, setExperiments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadExperiments();
  }, []);

  const loadExperiments = async () => {
    try {
      const data = await base44.entities.Experiment.list();
      setExperiments(data);
    } catch (error) {
      console.error("Error loading experiments:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const experimentIcons = [FlaskConical, Beaker, TestTube];

  return (
    <div className="relative z-10">
      <div className="max-w-4xl mx-auto px-4 py-12">
        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md rounded-full px-6 py-2 mb-6">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <span className="text-sm text-cyan-200 font-medium">Augmented Reality Chemistry Lab</span>
          </div>
          
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 leading-tight">
            Explore Chemistry in
            <span className="block bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500 bg-clip-text text-transparent">
              Augmented Reality
            </span>
          </h1>
          
          <p className="text-xl text-blue-200 mb-8 max-w-2xl mx-auto leading-relaxed">
            Perform interactive chemistry experiments with 3D models, AI voice guidance, 
            and real-time visual feedback. Safe, immersive, and educational.
          </p>
        </motion.div>

        {/* Experiments Grid */}
        <div className="grid md:grid-cols-2 gap-8 mb-12">
          {isLoading ? (
            Array(2).fill(0).map((_, i) => (
              <Card key={i} className="bg-white/5 backdrop-blur-md border-white/10 animate-pulse">
                <CardHeader className="p-8">
                  <div className="w-16 h-16 bg-white/10 rounded-full mb-4"></div>
                  <div className="h-6 bg-white/10 rounded mb-2"></div>
                  <div className="h-4 bg-white/10 rounded w-3/4"></div>
                </CardHeader>
              </Card>
            ))
          ) : experiments.length > 0 ? (
            experiments.map((experiment, index) => {
              const IconComponent = experimentIcons[index % experimentIcons.length];
              return (
                <motion.div
                  key={experiment.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="group bg-white/5 backdrop-blur-md border-white/10 hover:bg-white/10 hover:border-white/20 transition-all duration-300 cursor-pointer h-full">
                    <CardHeader className="p-8">
                      <div className="flex items-start justify-between mb-6">
                        <div className="w-16 h-16 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                          <IconComponent className="w-8 h-8 text-white" />
                        </div>
                        <Badge className="bg-cyan-400/20 text-cyan-300 border-cyan-400/30">
                          AR Experiment
                        </Badge>
                      </div>
                      
                      <CardTitle className="text-2xl text-white mb-3 group-hover:text-cyan-300 transition-colors">
                        {experiment.title}
                      </CardTitle>
                      
                      <p className="text-blue-200 mb-6 leading-relaxed">
                        {experiment.aim}
                      </p>
                      
                      <div className="flex flex-wrap gap-2 mb-6">
                        {experiment.chemicals?.slice(0, 3).map((chemical, idx) => (
                          <Badge 
                            key={idx} 
                            variant="outline" 
                            className="border-blue-400/30 text-blue-300 text-xs"
                          >
                            {chemical.split(' ').slice(0, 2).join(' ')}
                          </Badge>
                        ))}
                        {experiment.chemicals?.length > 3 && (
                          <Badge variant="outline" className="border-blue-400/30 text-blue-300 text-xs">
                            +{experiment.chemicals.length - 3} more
                          </Badge>
                        )}
                      </div>
                    </CardHeader>
                    
                    <CardContent className="p-8 pt-0">
                      <Link to={createPageUrl(`ExperimentDetails?id=${experiment.id}`)}>
                        <Button className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-semibold py-3 rounded-lg group-hover:shadow-lg transition-all duration-300">
                          Start Experiment
                          <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                        </Button>
                      </Link>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })
          ) : (
            <div className="col-span-2 text-center py-16">
              <FlaskConical className="w-16 h-16 text-blue-400 mx-auto mb-4 opacity-50" />
              <p className="text-blue-200 text-lg">No experiments available yet.</p>
            </div>
          )}
        </div>

        {/* Features Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="grid md:grid-cols-3 gap-6 mt-16"
        >
          {[
            {
              icon: Sparkles,
              title: "3D Interactions",
              description: "Manipulate lab equipment in virtual 3D space"
            },
            {
              icon: Beaker,
              title: "AI Voice Guide", 
              description: "Step-by-step audio instructions for each experiment"
            },
            {
              icon: TestTube,
              title: "Real-time Results",
              description: "See visual changes and chemical reactions instantly"
            }
          ].map((feature, index) => (
            <Card key={index} className="bg-white/5 backdrop-blur-md border-white/10 text-center p-6">
              <feature.icon className="w-12 h-12 text-cyan-400 mx-auto mb-4" />
              <h3 className="text-white font-semibold mb-2">{feature.title}</h3>
              <p className="text-blue-200 text-sm">{feature.description}</p>
            </Card>
          ))}
        </motion.div>
      </div>
    </div>
  );
}