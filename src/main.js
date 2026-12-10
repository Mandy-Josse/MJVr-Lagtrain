// src/main.js
import AFRAME from "aframe";
import "./style.css";

const THREE = AFRAME.THREE; // à utiliser dans vos composants
const train = document.querySelector('#train');

window.addEventListener("DOMContentLoaded", () => {
  const ecran = document.getElementById("ecran-entree");
  const bouton = document.getElementById("btn-entrer");

  bouton.addEventListener("click", () => {
    // 1. Masquer l'écran d'accueil
    ecran.style.opacity = "0";
    setTimeout(() => ecran.remove(), 1000);

    // 2. Réveiller le contexte audio et lancer les sons en autoplay
    const scene = document.querySelector("a-scene");
    if (
      scene.audioListener &&
      scene.audioListener.context.state === "suspended"
    ) {
      scene.audioListener.context.resume();
    }

    document.querySelectorAll("[sound]").forEach((el) => {
      const comp = el.components.sound;
      if (comp && comp.data.autoplay && !comp.isPlaying) {
        comp.playSound();
      }
    });
  });
});