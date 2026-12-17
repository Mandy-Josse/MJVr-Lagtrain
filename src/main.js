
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
    // LAG CONFIGURATION
    // ---------------------

    const lagOffsets = [2, 4, 7, 11, 16, 22, 15, 10, -10, -20, -100 , -50, 50, -20, 70];
    let lagIndex = 0;

    function playLagStep() {

      if (lagIndex >= lagOffsets.length) {

        console.log("Lag sequence finished!");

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

      console.log("Glitch step:", lagIndex + 1);

      train.emit("lagStep", null, false);
    }

    // ---------------------
    // LAG COMPLETION
    // ---------------------

    train.addEventListener("animationcomplete__lag", () => {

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
        event: "lagStep",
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
