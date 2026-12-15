
import 'aframe';

document.addEventListener("DOMContentLoaded", () => {

  const scene = document.querySelector("a-scene");

  scene.addEventListener("loaded", () => {

    const reticule = document.querySelector("#reticule");
    const train = document.querySelector("#train");

    let timer = null;
    let trainTriggered = false;

    reticule.addEventListener("raycaster-intersection", (event) => {

      const intersections = event.detail.els;

      const lookingAtTrain = intersections.some(el =>
        el.classList.contains("cible")
      );

      if (lookingAtTrain && !timer && !trainTriggered) {

        timer = setTimeout(() => {

          trainTriggered = true;
          train.emit("departTrain");
          timer = null;

        }, 1500);

      }

    });

    reticule.addEventListener("raycaster-intersection-cleared", () => {

      clearTimeout(timer);
      timer = null;

    });

  });

});
