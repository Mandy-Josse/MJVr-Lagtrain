
import 'aframe';

document.addEventListener("DOMContentLoaded", () => {

  const scene = document.querySelector("a-scene");

  scene.addEventListener("loaded", () => {

    const train = document.querySelector("#train");
    const trainModel = train.querySelector(".cible");

    let trainTriggered = false;
    let currentStep = 0;

    // ---------------------
    // LAG CONFIGURATION
    // ---------------------

    const lagOffsets = [2, 4, 7, 11, 16, 22];
    let lagIndex = 0;

    function playLagStep() {

      if (lagIndex >= lagOffsets.length) {
        console.log("Lag sequence finished!");

        // Tell the main sequence that the entire lag effect is done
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

    // Each individual glitch movement completes here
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
      // {
      //   id: "shake",
      //   event: "shakeTrain"
      // },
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

      if (trainTriggered) return;

      trainTriggered = true;
      playNextAnimation();

    });

  });

});
