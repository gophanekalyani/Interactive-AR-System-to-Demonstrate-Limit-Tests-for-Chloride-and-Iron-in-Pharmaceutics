
"use client";

import React, { useRef, useEffect, useState, useCallback } from "react";
import * as THREE from "three";
import { motion } from "framer-motion";

export default function ChemistryLabScene({ currentStep, experiment, onInteractionComplete }) {
  const mountRef = useRef(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const isInteractingRef = useRef(false);

  const getExpectedActionsForStep = useCallback((step) => {
    switch (step) {
      case 0:
        return { source: "test_sample_beaker", target: "test_cylinder" };
      case 1:
        return { source: "nitric_acid_bottle", target: "test_cylinder" };
      case 2:
        return { source: "water_beaker", target: "test_cylinder" };
      case 3:
        return { source: "pipette_1ml", target: "test_cylinder" }; // Pipette is the source for this step
      default:
        return null;
    }
  }, []);

  const getStepInstruction = useCallback((step) => {
    const instructions = [
      "drag the Test Sample beaker to the Nessler cylinder",
      "drag the Nitric Acid to the Nessler cylinder",
      "drag the Water beaker to the Nessler cylinder",
      "use the 1.0 mL pipette: fill from AgNO₃, then dispense into the Nessler cylinder", // Updated instruction
      "observe the turbidity results",
    ];
    return instructions[step] || "follow the procedure";
  }, []);

  useEffect(() => {
    if (!mountRef.current || isInteractingRef.current) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf5f5dc);

    const camera = new THREE.PerspectiveCamera(
      60,
      mountRef.current.clientWidth / mountRef.current.clientHeight,
      0.1,
      1000,
    );

    const cameraPivot = new THREE.Object3D();
    scene.add(cameraPivot);
    cameraPivot.add(camera);
    // Set initial camera position - FIXED throughout experiment
    camera.position.set(0, 8, 15);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    const currentMount = mountRef.current;
    currentMount.innerHTML = "";
    currentMount.appendChild(renderer.domElement);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);

    const directionalLight1 = new THREE.DirectionalLight(0xffffff, 0.9);
    directionalLight1.position.set(10, 15, 10);
    directionalLight1.castShadow = true;
    scene.add(directionalLight1);

    const directionalLight2 = new THREE.DirectionalLight(0xffffff, 0.7);
    directionalLight2.position.set(-10, 10, -10);
    scene.add(directionalLight2);

    const frontLight = new THREE.DirectionalLight(0xffffff, 0.6);
    frontLight.position.set(0, 5, 15);
    scene.add(frontLight);

    const tableGeometry = new THREE.BoxGeometry(20, 0.5, 15);
    const tableMaterial = new THREE.MeshPhongMaterial({
      color: 0x8b7355,
      shininess: 30,
    });
    const table = new THREE.Mesh(tableGeometry, tableMaterial);
    table.position.y = -1;
    table.receiveShadow = true;
    scene.add(table);

    const glassMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      metalness: 0,
      roughness: 0.1,
      transmission: 0.92,
      ior: 1.5,
      thickness: 0.05,
      transparent: true,
      opacity: 0.25,
      envMapIntensity: 1.0,
      side: THREE.DoubleSide,
      depthWrite: true,
    });

    const beakerGlassMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      metalness: 0,
      roughness: 0.1,
      transmission: 0.88,
      ior: 1.5,
      thickness: 0.05,
      transparent: true,
      opacity: 0.3,
      envMapIntensity: 1.0,
      side: THREE.DoubleSide,
      depthWrite: true,
    });

    const interactiveObjects = [];
    const dropTargets = {};
    const liquidMeshes = {};
    const dropZones = {};
    let pipetteFilled = false; // New state variable to track if pipette is filled
    let pipetteGroup = null; // Reference to the pipette object
    const fillZones = {}; // New object for fill zones

    const createTextSprite = (text, bgColor = "rgba(255, 255, 255, 0.9)", textColor = "#000000") => {
      const canvas = document.createElement("canvas");
      canvas.width = 512;
      canvas.height = 256;
      const context = canvas.getContext("2d");

      context.fillStyle = bgColor;
      context.fillRect(0, 0, 512, 256);

      context.strokeStyle = "#333333";
      context.lineWidth = 4;
      context.strokeRect(0, 0, 512, 256);

      context.fillStyle = textColor;
      context.font = "bold 38px Arial";
      context.textAlign = "center";
      context.textBaseline = "middle";

      const lines = text.split("\n");
      lines.forEach((line, index) => {
        const y = 128 + (index - (lines.length - 1) / 2) * 45;
        context.fillText(line, 256, y);
      });

      const texture = new THREE.CanvasTexture(canvas);
      const spriteMaterial = new THREE.SpriteMaterial({ map: texture });
      const sprite = new THREE.Sprite(spriteMaterial);
      sprite.scale.set(3, 1.5, 1);
      return sprite;
    };

    const createNesslerCylinder = (name, label, position) => {
      const group = new THREE.Group();
      group.position.copy(position);

      const cylinderGeo = new THREE.CylinderGeometry(0.8, 0.8, 6, 32);
      const cylinder = new THREE.Mesh(cylinderGeo, glassMaterial);
      cylinder.position.y = 3;
      cylinder.castShadow = true;
      cylinder.receiveShadow = true;
      group.add(cylinder);

      const dropZoneGeo = new THREE.CylinderGeometry(2.5, 2.5, 8, 8);
      const dropZoneMaterial = new THREE.MeshBasicMaterial({
        color: 0xff0000,
        transparent: true,
        opacity: 0,
        visible: false,
      });
      const dropZone = new THREE.Mesh(dropZoneGeo, dropZoneMaterial);
      dropZone.position.y = 3;
      group.add(dropZone);
      dropZones[name] = dropZone;

      const rimGeo = new THREE.TorusGeometry(0.82, 0.08, 16, 32);
      const rimMaterial = new THREE.MeshPhongMaterial({
        color: 0xcccccc,
        shininess: 100,
      });
      const rim = new THREE.Mesh(rimGeo, rimMaterial);
      rim.position.y = 5.9;
      rim.rotation.x = Math.PI / 2;
      group.add(rim);

      for (let i = 1; i <= 5; i++) {
        const markGeo = new THREE.RingGeometry(0.78, 0.82, 32);
        const markMat = new THREE.MeshPhongMaterial({ color: 0x333333, transparent: true, opacity: 0.7 });
        const mark = new THREE.Mesh(markGeo, markMat);
        mark.position.y = i * 1;
        mark.rotation.x = Math.PI / 2;
        group.add(mark);

        if (i === 4) {
          const markLabel = createTextSprite("50ml", "rgba(255, 255, 255, 0.8)", "#000000");
          markLabel.scale.set(1, 0.5, 1);
          markLabel.position.set(1.5, i * 1, 0);
          group.add(markLabel);
        }
      }

      const labelColor = name === "test_cylinder" ? "rgba(255, 200, 200, 0.9)" : "rgba(200, 255, 200, 0.9)";
      const labelSprite = createTextSprite(label, labelColor, "#0000CC");
      labelSprite.position.set(0, 7, 1.5);
      group.add(labelSprite);

      let liquidHeight, liquidColor, liquidOpacity, liquidShininess, liquidEmissive;

      if (name === "standard_cylinder") {
        liquidHeight = 4;
        liquidColor = 0xc5e3ed;
        liquidOpacity = 1.0;
        liquidShininess = 100;
        liquidEmissive = 0x1a2a3a;
      } else if (name === "test_cylinder") {
        if (currentStep === 0) {
          liquidHeight = 0.01;
          liquidColor = 0xc5e3ed;
          liquidOpacity = 0;
          liquidShininess = 30;
          liquidEmissive = 0x000000;
        } else if (currentStep === 1) {
          liquidHeight = 0.8;
          liquidColor = 0xb8dce8;
          liquidOpacity = 1.0;
          liquidShininess = 90;
          liquidEmissive = 0x1a2a3a;
        } else if (currentStep === 2) {
          liquidHeight = 1.6;
          liquidColor = 0xa5d0e0;
          liquidOpacity = 1.0;
          liquidShininess = 85;
          liquidEmissive = 0x1f2f3f;
        } else if (currentStep === 3) { // State after water, before AgNO3
          liquidHeight = 4;
          liquidColor = 0x8fc4d8;
          liquidOpacity = 1.0;
          liquidShininess = 80;
          liquidEmissive = 0x243444;
        } else if (currentStep >= 4) { // State after AgNO3
          liquidHeight = 4;
          liquidColor = 0x7ab8d0; // Final color with turbidity
          liquidOpacity = 1.0;
          liquidShininess = 30;
          liquidEmissive = 0x2a3a4a;
        } else {
          liquidHeight = 0.01;
          liquidColor = 0xc5e3ed;
          liquidOpacity = 0;
          liquidShininess = 30;
          liquidEmissive = 0x000000;
        }
      }

      const liquidGeo = new THREE.CylinderGeometry(0.75, 0.75, liquidHeight, 32);
      const liquidMaterial = new THREE.MeshPhongMaterial({
        color: liquidColor,
        transparent: liquidOpacity < 1.0,
        opacity: liquidOpacity,
        shininess: liquidShininess,
        specular: 0x888888,
        emissive: liquidEmissive || 0x000000,
        side: THREE.DoubleSide,
        depthWrite: true,
        depthTest: true,
      });
      const liquid = new THREE.Mesh(liquidGeo, liquidMaterial);
      liquid.position.y = liquidHeight / 2;
      liquid.visible = liquidOpacity > 0;
      liquid.castShadow = true;
      liquid.receiveShadow = true;
      liquid.renderOrder = 1;
      group.add(liquid);

      liquidMeshes[name] = liquid;

      group.userData = { isDropTarget: true, type: name };
      dropTargets[name] = group;
      scene.add(group);
      return group;
    };

    const createBeaker = (name, label, position, chemColor = 0x88aaff) => {
      const group = new THREE.Group();
      group.position.copy(position);

      const beakerGeo = new THREE.CylinderGeometry(1.2, 1.4, 3, 32);
      const beaker = new THREE.Mesh(beakerGeo, beakerGlassMaterial);
      beaker.position.y = 1.5;
      beaker.castShadow = true;
      beaker.receiveShadow = true;
      group.add(beaker);

      const spoutGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.8, 8);
      const spout = new THREE.Mesh(spoutGeo, beakerGlassMaterial);
      spout.position.set(1.3, 2.8, 0);
      spout.rotation.z = Math.PI / 2;
      group.add(spout);

      const labelSprite = createTextSprite(label, "rgba(255, 255, 255, 0.9)", "#000080");
      labelSprite.position.set(0, 3.5, 1.8);
      group.add(labelSprite);

      const liquidHeight = 2;
      const liquidGeo = new THREE.CylinderGeometry(1.1, 1.3, liquidHeight, 32);

      let emissiveColor = 0x000000;
      if (name === "test_sample_beaker")
        emissiveColor = 0x2a3a4a;
      else if (name === "nitric_acid_bottle")
        emissiveColor = 0x4a4a2a;
      else if (name === "water_beaker")
        emissiveColor = 0x2a3a3a;
      else if (name === "silver_nitrate_bottle") emissiveColor = 0x3a2a3a;

      const liquidMaterial = new THREE.MeshPhongMaterial({
        color: chemColor,
        transparent: false,
        opacity: 1.0,
        shininess: 90,
        specular: 0x888888,
        emissive: emissiveColor,
        side: THREE.DoubleSide,
        depthWrite: true,
        depthTest: true,
      });
      const liquid = new THREE.Mesh(liquidGeo, liquidMaterial);
      liquid.position.y = liquidHeight / 2 + 0.3;
      liquid.castShadow = true;
      liquid.receiveShadow = true;
      liquid.renderOrder = 1;
      group.add(liquid);

      liquidMeshes[name] = liquid;

      group.userData = {
        isDraggable: true,
        type: name,
        initialPosition: position.clone(),
      };
      interactiveObjects.push(group);
      scene.add(group);
      return group;
    };

    const createPipette = (name, label, position) => {
      const group = new THREE.Group();
      group.position.copy(position);

      // Pipette body (glass tube)
      const bodyGeo = new THREE.CylinderGeometry(0.15, 0.15, 4.2, 16);
      const bodyMat = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        roughness: 0.1,
        metalness: 0,
        transmission: 0.92,
        ior: 1.5,
        thickness: 0.04,
        transparent: true,
        opacity: 0.25,
        side: THREE.DoubleSide,
      });
      const body = new THREE.Mesh(bodyGeo, bodyMat);
      body.position.y = 2.3;
      body.castShadow = true;
      group.add(body);

      // Rubber bulb on top
      const bulbGeo = new THREE.SphereGeometry(0.3, 16, 16);
      const bulbMat = new THREE.MeshPhongMaterial({
        color: 0xff6b6b,
        shininess: 30,
      });
      const bulb = new THREE.Mesh(bulbGeo, bulbMat);
      bulb.position.y = 4.6;
      bulb.scale.set(1, 1.2, 1);
      group.add(bulb);

      // Pipette tip (narrow cone)
      const tipGeo = new THREE.ConeGeometry(0.12, 0.5, 16);
      const tip = new THREE.Mesh(tipGeo, bodyMat);
      tip.position.y = 0.2;
      tip.rotation.x = Math.PI; // Pointing downwards
      group.add(tip);

      // Internal liquid (starts invisible)
      const liqGeo = new THREE.CylinderGeometry(0.12, 0.12, 1.0, 16); // Max fill height
      const liqMat = new THREE.MeshPhongMaterial({
        color: 0xb8a5d8, // Silver nitrate color
        transparent: true,
        opacity: 0.0, // Initially invisible
        shininess: 90,
        emissive: 0x3a2a3a, // Match AgNO3 liquid emissive
        specular: 0x888888,
      });
      const liq = new THREE.Mesh(liqGeo, liqMat);
      liq.scale.y = 0.05; // Very small initial height
      liq.position.y = 1.1 + 0.5 * (1.0 * liq.scale.y); // Adjust Y position with scale
      liq.visible = true; // Still visible, but almost transparent and tiny
      group.add(liq);
      liquidMeshes[name] = liq; // Store reference to liquid

      body.renderOrder = 2; // Render glass above liquid
      tip.renderOrder = 2;
      liq.renderOrder = 3; // Render liquid below glass (better visual)

      const labelSprite = createTextSprite(label, "rgba(255,255,255,0.9)", "#000080");
      labelSprite.position.set(0.2, 5.2, 0.6); // Position above pipette
      labelSprite.scale.set(2, 1, 1);
      group.add(labelSprite);

      group.userData = {
        isDraggable: true,
        type: name,
        initialPosition: position.clone(),
      };
      interactiveObjects.push(group);
      scene.add(group);
      return group;
    };

    createNesslerCylinder("test_cylinder", "Test\nSolution", new THREE.Vector3(-2.5, 0, 0));
    createNesslerCylinder("standard_cylinder", "Standard\nSolution", new THREE.Vector3(2.5, 0, 0));

    createBeaker("test_sample_beaker", "Sample\nSolution", new THREE.Vector3(-7, 0, 4), 0x4a9fd8);
    createBeaker("nitric_acid_bottle", "Dilute\nHNO₃", new THREE.Vector3(-7, 0, -4), 0xffd700);
    createBeaker("water_beaker", "Distilled\nWater", new THREE.Vector3(7, 0, 4), 0x9dd8f0);
    const silverBottle = createBeaker("silver_nitrate_bottle", "0.1M\nAgNO₃", new THREE.Vector3(7, 0, -4), 0xb8a5d8);

    // Create pipette - positioned in front of AgNO3, beside standard cylinder
    pipetteGroup = createPipette("pipette_1ml", "1.0 mL\nPipette", new THREE.Vector3(4.2, 0, 2.6));

    // Create fill zone for silver nitrate beaker
    if (silverBottle) {
      const fillGeo = new THREE.CylinderGeometry(1.4, 1.4, 1.2, 16); // Slightly smaller than beaker base
      const fillMat = new THREE.MeshBasicMaterial({ color: 0x00ff00, transparent: true, opacity: 0, visible: false });
      const fillZone = new THREE.Mesh(fillGeo, fillMat);
      fillZone.position.set(0, 2.2, 0); // Position inside the beaker liquid
      silverBottle.add(fillZone);
      fillZones["silver_nitrate_bottle"] = fillZone;
    }

    let draggedObject = null;
    let hoverTarget = null;
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const intersection = new THREE.Vector3();

    let isPointerDown = false;
    const prevPointer = { x: 0, y: 0 };
    let initialPinchDistance = 0;

    const onPointerDown = (event) => {
      if (isInteractingRef.current) return;

      const rect = renderer.domElement.getBoundingClientRect();
      const clientX = event.touches ? event.touches[0].clientX : event.clientX;
      const clientY = event.touches ? event.touches[0].clientY : event.clientY;

      mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(interactiveObjects, true);

      if (intersects.length > 0) {
        draggedObject = intersects.find((i) => i.object.parent.userData.isDraggable)?.object.parent;
        if (draggedObject) {
          renderer.domElement.style.cursor = "grabbing";
          isPointerDown = false;
          return;
        }
      }

      isPointerDown = true;
      prevPointer.x = clientX;
      prevPointer.y = clientY;
    };

    const onPointerMove = (event) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const clientX = event.touches ? event.touches[0].clientX : event.clientX;
      const clientY = event.touches ? event.touches[0].clientY : event.clientY;

      if (draggedObject && !isInteractingRef.current) {
        mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
        mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(mouse, camera);
        if (raycaster.ray.intersectPlane(plane, intersection)) {
          draggedObject.position.set(intersection.x, draggedObject.position.y, intersection.z);
        }

        const expected = getExpectedActionsForStep(currentStep);
        hoverTarget = null; // Reset hover target

        if (currentStep === 3 && draggedObject.userData.type === "pipette_1ml") {
          // Highlight AgNO3 beaker to fill if not filled yet
          const fillZone = fillZones["silver_nitrate_bottle"];
          if (!pipetteFilled && fillZone) {
            const fillZoneWorldPos = new THREE.Vector3();
            fillZone.getWorldPosition(fillZoneWorldPos);

            const distToFill = draggedObject.position.distanceTo(fillZoneWorldPos);
            if (distToFill < 2.5) {
              hoverTarget = "pipette_fill_agno3"; // Custom hover target name
              const agnoLiquid = liquidMeshes["silver_nitrate_bottle"];
              if (agnoLiquid && agnoLiquid.material?.emissive) agnoLiquid.material.emissive.setHex(0x004400);
            }
          }
          // Highlight test cylinder when pipette is filled and ready to dispense
          const targetDropZone = dropZones["test_cylinder"];
          if (pipetteFilled && targetDropZone) {
            const distToTest = draggedObject.position.distanceTo(targetDropZone.parent.position);
            if (distToTest < 5) {
              hoverTarget = "pipette_to_test"; // Custom hover target name
              const targetCylinder = dropTargets["test_cylinder"];
              if (targetCylinder) {
                targetCylinder.children.forEach((child) => {
                  if (child instanceof THREE.Mesh && child.material.emissive) {
                    child.material.emissive.setHex(0x004400);
                  }
                });
              }
            }
          }
        } else {
          // Regular beaker interactions for other steps
          if (expected && expected.source === draggedObject.userData.type) {
            const targetDropZone = dropZones[expected.target];
            if (targetDropZone) {
              const distance = draggedObject.position.distanceTo(targetDropZone.parent.position);
              if (distance < 5) {
                hoverTarget = expected.target;
                const targetCylinder = dropTargets[expected.target];
                if (targetCylinder) {
                  targetCylinder.children.forEach((child) => {
                    if (child instanceof THREE.Mesh && child.material.emissive) {
                      child.material.emissive.setHex(0x004400);
                    }
                  });
                }
              }
            }
          }
        }

        // Reset emissive colors for non-hovered targets
        Object.keys(dropTargets).forEach((key) => {
          if (key !== hoverTarget && hoverTarget !== "pipette_fill_agno3" && hoverTarget !== "pipette_to_test") {
            const target = dropTargets[key];
            target.children.forEach((child) => {
              if (child instanceof THREE.Mesh && child.material.emissive) {
                child.material.emissive.setHex(0x000000);
              }
            });
          }
        });

        // Specifically reset AgNO3 beaker if pipette is not hovering over its fill zone
        if (hoverTarget !== "pipette_fill_agno3") {
          const agnoLiquid = liquidMeshes["silver_nitrate_bottle"];
          if (agnoLiquid && agnoLiquid.material?.emissive) agnoLiquid.material.emissive.setHex(0x3a2a3a); // Reset to original emissive
        }
      } else if (isPointerDown) {
        const deltaX = clientX - prevPointer.x;
        const deltaY = clientY - prevPointer.y;

        cameraPivot.rotation.y += deltaX * 0.005;
        cameraPivot.rotation.x += deltaY * 0.005;
        cameraPivot.rotation.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, cameraPivot.rotation.x));

        prevPointer.x = clientX;
        prevPointer.y = clientY;
      }
    };

    const onPointerUp = () => {
      isPointerDown = false;
      if (!draggedObject || isInteractingRef.current) return;
      renderer.domElement.style.cursor = "grab";

      const expected = getExpectedActionsForStep(currentStep);
      let isValidDrop = false;

      // Handle Pipette interaction for step 3
      if (currentStep === 3 && draggedObject.userData.type === "pipette_1ml") {
        const fillZone = fillZones["silver_nitrate_bottle"];
        const testZone = dropZones["test_cylinder"]; // Target for dispensing

        // Check for filling the pipette
        if (!pipetteFilled && fillZone) {
          const fillZoneWorldPos = new THREE.Vector3();
          fillZone.getWorldPosition(fillZoneWorldPos);
          const distToFill = draggedObject.position.distanceTo(fillZoneWorldPos);
          if (distToFill < 2.5) {
            isValidDrop = true;
            setSuccessMessage("✓ Filling pipette with 1.0 mL AgNO₃...");
            isInteractingRef.current = true;
            animatePipetteFill(draggedObject, fillZone.parent, () => { // Pass the beaker group
              isInteractingRef.current = false;
              pipetteFilled = true;
              setSuccessMessage("✓ Pipette filled! Now move it to the test cylinder.");
            });
          }
        }
        // Check for dispensing from the filled pipette
        else if (pipetteFilled && testZone) {
          const distToTest = draggedObject.position.distanceTo(testZone.parent.position);
          if (distToTest < 5) {
            isValidDrop = true;
            setSuccessMessage("✓ Dispensing 1.0 mL AgNO₃ into test cylinder...");
            isInteractingRef.current = true;
            animatePipetteDispense(draggedObject, dropTargets["test_cylinder"], () => {
              pipetteFilled = false; // Reset pipette state
              isInteractingRef.current = false;
              onInteractionComplete();
            });
          }
        }

        // Specific error messages for pipette interaction
        if (!isValidDrop) {
          if (!pipetteFilled) {
            setErrorMessage("⚠️ Move the pipette closer to the AgNO₃ beaker to fill it!");
          } else {
            setErrorMessage("⚠️ Move the filled pipette closer to the test cylinder!");
          }
        }
      } else {
        // Existing beaker interaction logic for other steps
        if (expected && expected.source === draggedObject.userData.type) {
          const targetDropZone = dropZones[expected.target];
          if (targetDropZone) {
            const distance = draggedObject.position.distanceTo(targetDropZone.parent.position);
            if (distance < 5) {
              isValidDrop = true;
              setSuccessMessage(`✓ Correct! Pouring ${draggedObject.userData.type.replace(/_/g, " ")}...`);
              isInteractingRef.current = true;
              animatePour(draggedObject, dropTargets[expected.target], () => {
                isInteractingRef.current = false;
                onInteractionComplete();
              });
            }
          }
        }

        if (!isValidDrop) {
          setErrorMessage("⚠️ Move the beaker closer to the test cylinder!");
        }
      }

      // Reset object position if invalid drop
      if (!isValidDrop) {
        const startPos = draggedObject.position.clone();
        const endPos = draggedObject.userData.initialPosition;
        let t = 0;
        const animateBack = () => {
          t += 0.05;
          if (draggedObject) draggedObject.position.lerpVectors(startPos, endPos, t);
          if (t < 1) {
            requestAnimationFrame(animateBack);
          } else {
            draggedObject = null;
          }
        };
        animateBack();
      } else {
        draggedObject = null;
      }

      // Reset all emissive colors
      Object.keys(dropTargets).forEach((key) => {
        const target = dropTargets[key];
        target.children.forEach((child) => {
          if (child instanceof THREE.Mesh && child.material.emissive) {
            child.material.emissive.setHex(0x000000);
          }
        });
      });

      // Also reset the AgNO3 beaker liquid's emissive color
      const agnoLiquid = liquidMeshes["silver_nitrate_bottle"];
      if (agnoLiquid && agnoLiquid.material?.emissive) agnoLiquid.material.emissive.setHex(0x3a2a3a);

      setTimeout(() => {
        setErrorMessage("");
        setSuccessMessage("");
      }, 3000);
    };

    const animatePipetteFill = (pipette, beaker, onComplete) => {
      const startPos = pipette.position.clone();
      // Calculate a position slightly submerged into the beaker liquid
      const fillPos = beaker.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 3.2, 0)); // Adjust Y for tip to be in liquid

      let t = 0;
      const duration = 2; // Total animation duration
      const pipetteLiq = liquidMeshes["pipette_1ml"];

      function step() {
        t += 1 / 60; // Assuming 60fps
        const phase = Math.min(t / duration, 1);

        if (phase < 0.4) { // Move to beaker
          const moveP = phase / 0.4;
          pipette.position.lerpVectors(startPos, fillPos, moveP);
          pipette.rotation.z = (-Math.PI / 10) * moveP; // Tilt slightly
        } else if (phase < 0.8) { // Fill pipette
          const fillP = (phase - 0.4) / 0.4;
          if (pipetteLiq) {
            const scale = THREE.MathUtils.lerp(0.05, 1.0, fillP); // Animate scale from tiny to full
            pipetteLiq.material.opacity = 0.9 * fillP; // Animate opacity
            pipetteLiq.scale.y = scale;
            pipetteLiq.position.y = 1.1 + 0.5 * (1.0 * scale); // Adjust Y position with scale
          }
        } else { // Pull out
          const outP = (phase - 0.8) / 0.2;
          pipette.rotation.z = (-Math.PI / 10) * (1 - outP);
        }

        if (phase < 1) {
          requestAnimationFrame(step);
        } else {
          pipette.rotation.set(0, 0, 0); // Reset rotation
          onComplete();
        }
      }
      step();
    };

    const animatePipetteDispense = (pipette, target, onComplete) => {
      const pipetteLiq = liquidMeshes["pipette_1ml"];
      const targetLiquid = liquidMeshes[target.userData.type];

      const startPos = pipette.position.clone();
      const aboveTarget = target.position.clone().add(new THREE.Vector3(0, 6.5, 0)); // Position above cylinder

      // Final state of the test cylinder liquid for step 3
      const finalTargetHeight = 4;
      const finalTargetColor = 0x7ab8d0; // Specific color for step 3 turbidity
      const finalTargetOpacity = 1.0;
      const finalTargetShininess = 30;
      const finalTargetEmissive = 0x2a3a4a;

      // Stream of liquid geometry and material
      const streamGeometry = new THREE.CylinderGeometry(0.05, 0.08, 0.8, 12);
      const streamMaterial = new THREE.MeshPhongMaterial({
        color: 0xb8a5d8, // AgNO3 liquid color
        transparent: true,
        opacity: 0.95,
        shininess: 80,
        emissive: 0x3a2a3a, // AgNO3 liquid emissive
        specular: 0x888888,
      });
      const stream = new THREE.Mesh(streamGeometry, streamMaterial);
      stream.visible = false;
      scene.add(stream);

      let t = 0;
      const duration = 2.5;

      function step() {
        t += 1 / 60;
        const phase = Math.min(t / duration, 1);

        if (phase < 0.25) { // Move to above target
          const moveP = phase / 0.25;
          pipette.position.lerpVectors(startPos, aboveTarget, moveP);
        } else if (phase < 0.8) { // Dispense liquid
          const pourP = (phase - 0.25) / 0.55;
          pipette.rotation.z = -Math.PI / 6; // Tilt to dispense

          if (pipetteLiq) {
            const newScale = Math.max(0.05, 1 - pourP); // Scale down liquid in pipette
            pipetteLiq.scale.y = newScale;
            pipetteLiq.material.opacity = 0.9 * (1 - pourP * 0.9); // Fade out liquid in pipette
            pipetteLiq.position.y = 1.1 + 0.5 * (1.0 * newScale);
          }

          if (targetLiquid) {
            targetLiquid.visible = true;
            // Get initial liquid properties for interpolation (state of test_cylinder before AgNO3)
            let initialTargetHeight = 4;
            let initialTargetColorHex = 0x8fc4d8;
            let initialTargetOpacityVal = 1.0;
            let initialTargetShininessVal = 80;
            let initialTargetEmissiveVal = 0x243444;

            const eased = pourP < 0.5 ? 2 * pourP * pourP : 1 - Math.pow(-2 * pourP + 2, 2) / 2; // Ease-out

            const newH = initialTargetHeight + (finalTargetHeight - initialTargetHeight) * eased;

            if (targetLiquid.geometry) targetLiquid.geometry.dispose();
            targetLiquid.geometry = new THREE.CylinderGeometry(0.75, 0.75, newH, 32);
            targetLiquid.position.y = newH / 2;

            const startColor = new THREE.Color(initialTargetColorHex);
            const endColor = new THREE.Color(finalTargetColor);
            const interpolatedColor = new THREE.Color();
            interpolatedColor.lerpColors(startColor, endColor, eased);
            targetLiquid.material.color.set(interpolatedColor);

            targetLiquid.material.opacity =
              initialTargetOpacityVal + (finalTargetOpacity - initialTargetOpacityVal) * eased;
            targetLiquid.material.transparent = targetLiquid.material.opacity < 1.0;
            targetLiquid.material.shininess =
              initialTargetShininessVal + (finalTargetShininess - initialTargetShininessVal) * eased;

            const startEmissive = new THREE.Color(initialTargetEmissiveVal);
            const endEmissive = new THREE.Color(finalTargetEmissive);
            const interpolatedEmissive = new THREE.Color();
            interpolatedEmissive.lerpColors(startEmissive, endEmissive, eased);
            targetLiquid.material.emissive.set(interpolatedEmissive);
          }

          // Animate liquid stream
          stream.visible = true;
          const pipetteTip = pipette.localToWorld(new THREE.Vector3(0, 0.1, 0)); // Get world pos of pipette tip
          const cylinderTop = new THREE.Vector3(0, 6, 0).add(target.position); // Top of test cylinder
          const dist = pipetteTip.distanceTo(cylinderTop);

          stream.position.copy(pipetteTip).lerp(cylinderTop, 0.5);
          stream.scale.y = dist;
          stream.lookAt(cylinderTop);
          stream.rotateX(Math.PI / 2);
        } else { // Return to initial rotation
          const returnP = (phase - 0.8) / 0.2;
          pipette.rotation.z = (-Math.PI / 6) * (1 - returnP);
          stream.visible = false;
        }

        if (phase < 1) {
          requestAnimationFrame(step);
        } else {
          pipette.rotation.set(0, 0, 0); // Reset rotation
          stream.visible = false;
          scene.remove(stream);
          streamGeometry.dispose();
          streamMaterial.dispose();

          // Ensure final state of target liquid
          if (targetLiquid) {
            if (targetLiquid.geometry) targetLiquid.geometry.dispose();
            targetLiquid.geometry = new THREE.CylinderGeometry(0.75, 0.75, finalTargetHeight, 32);
            targetLiquid.position.y = finalTargetHeight / 2;
            targetLiquid.material.color.setHex(finalTargetColor);
            targetLiquid.material.opacity = finalTargetOpacity;
            targetLiquid.material.transparent = finalTargetOpacity < 1.0;
            targetLiquid.material.shininess = finalTargetShininess;
            targetLiquid.material.emissive.setHex(finalTargetEmissive);
            targetLiquid.visible = true;
          }

          // Ensure pipette liquid is reset
          if (pipetteLiq) {
            pipetteLiq.scale.y = 0.05;
            pipetteLiq.material.opacity = 0.0;
          }

          onComplete();
        }
      }
      step();
    };

    const animatePour = (source, target, onComplete) => {
      const sourceLiquid = liquidMeshes[source.userData.type];
      const targetLiquid = liquidMeshes[target.userData.type];

      const startPos = source.position.clone();
      const pourPos = target.position.clone().add(new THREE.Vector3(-2, 6, 0));

      let t = 0;
      const duration = 4;

      let targetHeight, targetColor, targetOpacity, targetShininess, targetEmissive;

      switch (currentStep) {
        case 0:
          targetHeight = 0.8;
          targetColor = 0xb8dce8;
          targetOpacity = 1.0;
          targetShininess = 90;
          targetEmissive = 0x1a2a3a;
          break;
        case 1:
          targetHeight = 1.6;
          targetColor = 0xa5d0e0;
          targetOpacity = 1.0;
          targetShininess = 85;
          targetEmissive = 0x1f2f3f;
          break;
        case 2:
          targetHeight = 4; // Fullness from water
          targetColor = 0x8fc4d8; // Water color + previous
          targetOpacity = 1.0;
          targetShininess = 80;
          targetEmissive = 0x243444;
          break;
        // currentStep 3 is handled by pipette, animatePour will not be called for it.
        default: // Fallback for unexpected currentStep, use state before AgNO3
          targetHeight = 4;
          targetColor = 0x8fc4d8;
          targetOpacity = 1.0;
          targetShininess = 40;
          targetEmissive = 0x2a3a4a;
      }

      const streamGeometry = new THREE.CylinderGeometry(0.08, 0.12, 1, 16);
      const streamMaterial = new THREE.MeshPhongMaterial({
        color:
          source.userData.type === "test_sample_beaker"
            ? 0xb8dce8
            : source.userData.type === "nitric_acid_bottle"
              ? 0xa5d0e0
              : source.userData.type === "water_beaker"
                ? 0x8fc4d8
                : 0x87ceeb, // Removed silver_nitrate_bottle as it's now pipette
        transparent: true,
        opacity: 0.95,
        shininess: 80,
        emissive:
          source.userData.type === "test_sample_beaker"
            ? 0x1a2a3a
            : source.userData.type === "nitric_acid_bottle"
              ? 0x1f2f3f
              : source.userData.type === "water_beaker"
                ? 0x243444
                : 0x1a2a3a, // Removed silver_nitrate_bottle as it's now pipette
        specular: 0x888888,
      });
      const stream = new THREE.Mesh(streamGeometry, streamMaterial);
      stream.visible = false;
      scene.add(stream);

      const droplets = [];
      for (let i = 0; i < 15; i++) {
        const dropletGeo = new THREE.SphereGeometry(0.08, 8, 8);
        const dropletMat = new THREE.MeshPhongMaterial({
          color: streamMaterial.color,
          transparent: true,
          opacity: 0.92,
          shininess: 80,
          emissive: streamMaterial.emissive,
          specular: 0x888888,
        });
        const droplet = new THREE.Mesh(dropletGeo, dropletMat);
        droplet.visible = false;
        scene.add(droplet);
        droplets.push(droplet);
      }

      function pourAnimation() {
        t += 1 / 60;
        const phase = Math.min(t / duration, 1);

        if (phase < 0.2) {
          const movePhase = phase / 0.2;
          source.position.lerpVectors(startPos, pourPos, movePhase);
          source.rotation.z = (-Math.PI / 6) * movePhase;
        } else if (phase < 0.8) {
          const pourPhase = (phase - 0.2) / 0.6;
          source.rotation.z = -Math.PI / 4;

          if (sourceLiquid) {
            const newScale = Math.max(0.2, 1 - pourPhase * 0.8);
            sourceLiquid.scale.y = newScale;
            sourceLiquid.position.y = (2 * newScale) / 2 + 0.3;
            sourceLiquid.material.opacity = 1.0;
          }

          if (targetLiquid) {
            targetLiquid.visible = true;

            let initialTargetHeight = 0.01;
            let initialTargetColorHex = 0xc5e3ed;
            let initialTargetOpacityVal = 0;
            let initialTargetShininessVal = 30;
            let initialTargetEmissiveVal = 0x000000;

            if (currentStep === 0) {
              initialTargetHeight = 0.01;
              initialTargetColorHex = 0xc5e3ed;
              initialTargetOpacityVal = 0;
              initialTargetShininessVal = 30;
              initialTargetEmissiveVal = 0x000000;
            } else if (currentStep === 1) {
              initialTargetHeight = 0.8;
              initialTargetColorHex = 0xb8dce8;
              initialTargetOpacityVal = 1.0;
              initialTargetShininessVal = 90;
              initialTargetEmissiveVal = 0x1a2a3a;
            } else if (currentStep === 2) {
              initialTargetHeight = 1.6;
              initialTargetColorHex = 0xa5d0e0;
              initialTargetOpacityVal = 1.0;
              initialTargetShininessVal = 85;
              initialTargetEmissiveVal = 0x1f2f3f;
            }
            // Removed currentStep === 3 block, as animatePour won't be called for it.

            const easedPhase = pourPhase < 0.5 ? 2 * pourPhase * pourPhase : 1 - Math.pow(-2 * pourPhase + 2, 2) / 2;

            const newHeight = initialTargetHeight + (targetHeight - initialTargetHeight) * easedPhase;

            if (targetLiquid.geometry) targetLiquid.geometry.dispose();
            targetLiquid.geometry = new THREE.CylinderGeometry(0.75, 0.75, newHeight, 32);
            targetLiquid.position.y = newHeight / 2;

            const startColor = new THREE.Color(initialTargetColorHex);
            const endColor = new THREE.Color(targetColor);
            const interpolatedColor = new THREE.Color();
            interpolatedColor.lerpColors(startColor, endColor, easedPhase);
            targetLiquid.material.color.set(interpolatedColor);

            targetLiquid.material.opacity =
              initialTargetOpacityVal + (targetOpacity - initialTargetOpacityVal) * easedPhase;
            targetLiquid.material.transparent = targetLiquid.material.opacity < 1.0;
            targetLiquid.material.shininess =
              initialTargetShininessVal + (targetShininess - initialTargetShininessVal) * easedPhase;

            const startEmissive = new THREE.Color(initialTargetEmissiveVal);
            const endEmissive = new THREE.Color(targetEmissive);
            const interpolatedEmissive = new THREE.Color();
            interpolatedEmissive.lerpColors(startEmissive, endEmissive, easedPhase);
            targetLiquid.material.emissive.set(interpolatedEmissive);
          }

          stream.visible = true;
          const beakerSpout = new THREE.Vector3(1.3, 2.8, 0).applyQuaternion(source.quaternion).add(source.position);
          const cylinderTop = new THREE.Vector3(0, 6, 0).add(target.position);
          const streamDistance = beakerSpout.distanceTo(cylinderTop);

          stream.position.copy(beakerSpout).lerp(cylinderTop, 0.5);
          stream.scale.y = streamDistance;
          stream.lookAt(cylinderTop);
          stream.rotateX(Math.PI / 2);

          droplets.forEach((droplet, i) => {
            const dropletDelay = i * 0.04;
            if (pourPhase > dropletDelay) {
              droplet.visible = true;
              const dropletPhase = (pourPhase - dropletDelay) / (1 - dropletDelay);
              droplet.position.lerpVectors(beakerSpout, cylinderTop, dropletPhase);
              droplet.position.y -= Math.pow(dropletPhase, 2) * 0.6;
              droplet.scale.setScalar(0.8 + 0.4 * Math.sin(dropletPhase * Math.PI * 4));
              droplet.material.opacity = 0.92 * (1 - dropletPhase * 0.2);
            }
          });
        } else {
          const returnPhase = (phase - 0.8) / 0.2;
          source.rotation.z = (-Math.PI / 4) * (1 - returnPhase);

          stream.visible = false;
          droplets.forEach((droplet) => (droplet.visible = false));
        }

        if (phase < 1) {
          requestAnimationFrame(pourAnimation);
        } else {
          source.rotation.set(0, 0, 0);

          scene.remove(stream);
          droplets.forEach((droplet) => scene.remove(droplet));
          if (streamGeometry) streamGeometry.dispose();
          if (streamMaterial) streamMaterial.dispose();
          droplets.forEach((droplet) => {
            if (droplet.geometry) droplet.geometry.dispose();
            if (droplet.material) droplet.material.dispose();
          });

          if (targetLiquid) {
            if (targetLiquid.geometry) targetLiquid.geometry.dispose();
            targetLiquid.geometry = new THREE.CylinderGeometry(0.75, 0.75, targetHeight, 32);
            targetLiquid.position.y = targetHeight / 2;
            targetLiquid.material.color.setHex(targetColor);
            targetLiquid.material.opacity = targetOpacity;
            targetLiquid.material.transparent = targetOpacity < 1.0;
            targetLiquid.material.shininess = targetShininess;
            targetLiquid.material.emissive.setHex(targetEmissive);
            targetLiquid.visible = true;
          }

          if (sourceLiquid) {
            // Keep liquid in source beaker after pouring (reduced amount)
            sourceLiquid.scale.y = 0.3;
            sourceLiquid.position.y = (2 * 0.3) / 2 + 0.3;
            sourceLiquid.visible = true;
            sourceLiquid.material.opacity = 0.8;
          }

          onComplete();
        }
      }

      pourAnimation();
    };

    const onWheel = (event) => {
      event.preventDefault();
      const zoomAmount = event.deltaY * 0.01;
      camera.position.z = Math.min(25, Math.max(8, camera.position.z + zoomAmount));
    };

    const getPinchDistance = (event) => {
      const dx = event.touches[0].clientX - event.touches[1].clientX;
      const dy = event.touches[0].clientY - event.touches[1].clientY;
      return Math.sqrt(dx * dx + dy * dy);
    };

    const onTouchStart = (event) => {
      if (event.touches.length === 2) {
        isPointerDown = false;
        initialPinchDistance = getPinchDistance(event);
      } else {
        onPointerDown(event);
      }
    };

    const onTouchMove = (event) => {
      if (event.touches.length === 2) {
        const newDist = getPinchDistance(event);
        const zoomAmount = (initialPinchDistance - newDist) * 0.05;
        camera.position.z = Math.min(25, Math.max(8, camera.position.z + zoomAmount));
        initialPinchDistance = newDist;
      } else {
        onPointerMove(event);
      }
    };

    const handleResize = () => {
      if (currentMount) {
        camera.aspect = currentMount.clientWidth / currentMount.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(currentMount.clientWidth, currentMount.clientHeight);
      }
    };

    window.addEventListener("resize", handleResize);
    renderer.domElement.addEventListener("pointerdown", onPointerDown, false);
    renderer.domElement.addEventListener("pointermove", onPointerMove, false);
    renderer.domElement.addEventListener("pointerup", onPointerUp, false);
    renderer.domElement.addEventListener("wheel", onWheel, { passive: false });
    renderer.domElement.addEventListener("touchstart", onTouchStart, { passive: false });
    renderer.domElement.addEventListener("touchmove", onTouchMove, { passive: false });
    renderer.domElement.addEventListener("touchend", onPointerUp, false);

    const animate = () => {
      requestAnimationFrame(animate);
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      window.removeEventListener("resize", handleResize);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      renderer.domElement.removeEventListener("wheel", onWheel);
      renderer.domElement.removeEventListener("touchstart", onTouchStart);
      renderer.domElement.removeEventListener("touchmove", onTouchMove);
      renderer.domElement.removeEventListener("touchend", onPointerUp);
      if (currentMount) {
        currentMount.innerHTML = "";
      }
      renderer.dispose();
    };
  }, [currentStep, onInteractionComplete, getExpectedActionsForStep, getStepInstruction]);

  return (
    <div className="relative w-full h-full">
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing touch-none" />

      {/* Success Message */}
      {successMessage && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: -20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: -20 }}
          className="absolute top-4 left-1/2 -translate-x-1/2 bg-green-500 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg z-20 shadow-2xl font-semibold text-sm sm:text-base max-w-[90%] text-center"
        >
          {successMessage}
        </motion.div>
      )}

      {/* Error Message */}
      {errorMessage && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: -20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: -20 }}
          className="absolute top-20 left-1/2 -translate-x-1/2 bg-red-500 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg z-20 shadow-2xl font-semibold text-sm sm:text-base max-w-[90%] text-center"
        >
          {errorMessage}
        </motion.div>
      )}

      {/* Mobile Instructions Overlay */}
      {typeof window !== "undefined" && window.innerWidth < 768 && currentStep === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="absolute bottom-20 left-4 right-4 bg-black/70 backdrop-blur-sm p-4 rounded-xl z-10 text-center"
        >
          <p className="text-white text-sm font-medium mb-2">📱 Mobile Controls</p>
          <div className="grid grid-cols-3 gap-2 text-xs text-blue-200">
            <div>
              <p className="font-semibold">Drag</p>
              <p>Move items</p>
            </div>
            <div>
              <p className="font-semibold">Pinch</p>
              <p>Zoom in/out</p>
            </div>
            <div>
              <p className="font-semibold">Swipe</p>
              <p>Rotate view</p>
            </div>
          </div>
        </motion.div>
      )}
      <div className="absolute bottom-4 left-4 right-4 bg-black/70 p-3 rounded-lg text-center lg:hidden">
        <p className="text-white text-sm">
          {isInteractingRef.current ? "Performing action..." : `Next: ${getStepInstruction(currentStep)}`}
        </p>
      </div>
    </div>
  );
}
