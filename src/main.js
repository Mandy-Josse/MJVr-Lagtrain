
import 'aframe';

document.addEventListener("DOMContentLoaded", () => {

  const scene = document.querySelector("a-scene");
  const ecran = document.querySelector("#ecran-entree");
  const bouton = document.querySelector("#btn-entrer");

  let gameStarted = false;

  // ---------------------
  // ENTRY SCREEN
  // ---------------------

  bouton.addEventListener("click", async () => {

    if (gameStarted) return;

    gameStarted = true;
    bouton.disabled = true;

    // Unlock audio
    const audioContext = AFRAME.audioContext;

    if (audioContext && audioContext.state === "suspended") {
      await audioContext.resume();
    }

    // Fade out entry screen
    ecran.style.transition = "opacity 1s ease";
    ecran.style.opacity = "0";

    setTimeout(() => {
      ecran.remove();
    }, 1000);

    // Start ambient audio
    const ambiance = document.querySelector("#ambiance");

    if (ambiance && ambiance.components.sound) {
      ambiance.components.sound.playSound();
    }

  });

  // ---------------------
  // MAIN SCENE
  // ---------------------

  scene.addEventListener("loaded", () => {

    const train = document.querySelector("#train");
    const trainModel = train.querySelector(".cible");

    let trainTriggered = false;
    let currentStep = 0;

    // ---------------------
    // MODEL COLOR GLITCH
    // ---------------------

    const modelElements = [
      document.querySelector("#train-model"),
      document.querySelector("#station-model")
    ].filter(Boolean);

    const modelMaterials = [];

    function prepareModelColors(modelElement) {

      modelElement.object3D.traverse((object) => {

        if (!object.isMesh) return;

        const materials = Array.isArray(object.material)
          ? object.material
          : [object.material];

        materials.forEach((material) => {

          if (!material || !material.color) return;

          // Avoid storing the same material twice
          if (modelMaterials.some(
            entry => entry.material === material
          )) return;

          modelMaterials.push({
            material: material,
            originalColor: material.color.clone()
          });

        });

      });

      console.log(
        "Model materials registered:",
        modelMaterials.length
      );

    }

    // Register model materials when each GLB loads
    modelElements.forEach((model) => {

      model.addEventListener("model-loaded", () => {
        prepareModelColors(model);
      });

      // In case the model is already loaded
      if (model.getObject3D("mesh")) {
        prepareModelColors(model);
      }

    });

    let colorAnimationId = null;

    function animateModelColors(toRed, duration = 2000) {

      if (colorAnimationId !== null) {
        cancelAnimationFrame(colorAnimationId);
      }

      const startTime = performance.now();

      const targetColor = new AFRAME.THREE.Color("#8B0000");

      const startColors = modelMaterials.map(entry => ({
        material: entry.material,
        color: entry.material.color.clone(),
        original: entry.originalColor
      }));

      function updateColors(time) {

        const progress = Math.min(
          (time - startTime) / duration,
          1
        );

        // Smooth transition
        const eased = progress * progress * (3 - 2 * progress);

        startColors.forEach(entry => {

          if (toRed) {

            entry.material.color.copy(entry.color).lerp(
              targetColor,
              eased
            );

          } else {

            entry.material.color.copy(entry.color).lerp(
              entry.original,
              eased
            );

          }

        });

        if (progress < 1) {

          colorAnimationId = requestAnimationFrame(updateColors);

        } else {

          colorAnimationId = null;

        }

      }

      colorAnimationId = requestAnimationFrame(updateColors);

    }

    // ---------------------
    // ENVIRONMENT GLITCH
    // ---------------------

    function activateRedFog() {

      // Turn model materials red
      animateModelColors(true, 2000);

      scene.setAttribute("animation__fog", {
        property: "fog.color",
        from: "#389DB0",
        to: "#8B0000",
        dur: 2000,
        easing: "easeInOutSine"
      });

      scene.setAttribute("animation__redfog", {
        property: "background.color",
        to: "#8B0000",
        dur: 2000,
        easing: "easeInOutSine"
      });

    }

    function restoreBlueFog() {

      // Restore original model material colors
      animateModelColors(false, 2000);

      scene.setAttribute("fog", {
        type: "exponential",
        color: "#389DB0",
        density: 0.05
      });

      scene.setAttribute("animation__redfog", {
        property: "background.color",
        to: "#389DB0",
        dur: 1500,
        easing: "easeInOutSine"
      });

    }

    // ---------------------
    // LAG CONFIGURATION
    // ---------------------

    const lagOffsets = [
      2, 4, 7, 11, 16, 22, 15, 10,
      -10, -20, -100, -50, 50, -20, 100, -100,
      100, 10, 10, -10, 10, -10, -10, -10,
      10, -20, -10, -30,-10 -50
    ];

    let lagIndex = 0;
    let lagPlaying = false;

    function playLagStep() {

      if (!lagPlaying) return;

      if (lagIndex >= lagOffsets.length) {

        console.log("Lag sequence finished!");

        lagPlaying = false;

        // // Restore the environment and models
        // restoreBlueFog();

        train.emit("lagFinished", null, false);

        return;
      }

      const position = train.getAttribute("position");

      const nextX = position.x - lagOffsets[lagIndex];

      train.setAttribute(
        "animation__lag",
        "to",
        `${nextX} ${position.y} ${position.z}`
      );

      console.log(
        "Glitch step:",
        lagIndex + 1,
        "Offset:",
        lagOffsets[lagIndex]
      );

      train.emit("lagStep", null, false);

    }

    // ---------------------
    // LAG COMPLETION
    // ---------------------

    train.addEventListener("animationcomplete__lag", () => {

      if (!lagPlaying) return;

      lagIndex++;

      setTimeout(playLagStep, 100);

    });

    // ---------------------
    // MAIN SEQUENCE
    // ---------------------

    const sequence = [
      {
        id: "depart",
        event: "departTrain"
      },
      {
        id: "backwards",
        event: "departTrainReverse"
      },
      {
        id: "lag",
        custom: true
      }
    ];

    function playNextAnimation() {

      if (currentStep >= sequence.length) {

        console.log("Sequence finished!");

        return;
      }

      const step = sequence[currentStep];

      console.log("Starting animation:", step.id);

      if (step.custom) {

        lagIndex = 0;
        lagPlaying = true;

        activateRedFog();

        playLagStep();

      } else {
        train.emit(step.event, null, false);
      }
    }

    // ---------------------
    // COMPLETION LISTENERS
    // ---------------------

    sequence.forEach((step, index) => {

      if (step.custom) {
        train.addEventListener("lagFinished", () => {
          if (currentStep !== index) return;
          currentStep++;
          playNextAnimation();

        });

        return;
      }

      train.addEventListener(
        `animationcomplete__${step.id}`,
        () => {

          if (currentStep !== index) return;

          currentStep++;

          playNextAnimation();

        }
      );

    });

    // ---------------------
    // GAZE INTERACTION
    // ---------------------

    trainModel.addEventListener("click", () => {

      if (!gameStarted || trainTriggered) return;

      trainTriggered = true;

      playNextAnimation();

    });

  });

});
