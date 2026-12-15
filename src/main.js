
import 'aframe';

document.addEventListener("DOMContentLoaded", () => {

  const scene = document.querySelector("a-scene");

  scene.addEventListener("loaded", () => {

    const train = document.querySelector("#train");
    const trainModel = train.querySelector(".cible");

    let trainTriggered = false;
    let currentStep = 0;

    // ---------------------
    // ANIMATION SEQUENCE CONFIGURATION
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
        id: "shake",
        event: "shakeTrain"
      },
      {
        id: "flyoff",
        event: "flyoff"
      },
    ];


    // ---------------------
    // SEQUENCE PLAYER
    // ---------------------

    function playNextAnimation() {
      if (currentStep >= sequence.length) {
        console.log("Sequence finished!");
        return;
      }
      const step = sequence[currentStep];
      console.log("Starting animation:", step.id);
      train.emit(step.event, null, false);

    }


    // ---------------------
    // AUTOMATIC COMPLETION LISTENERS
    // ---------------------
    sequence.forEach((step, index) => {

      train.addEventListener(
        `animationcomplete__${step.id}`,
        () => {
          // Ignore events from animations that aren't the current step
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
