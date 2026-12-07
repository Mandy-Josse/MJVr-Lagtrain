// src/main.js
import AFRAME from "aframe";
import "./style.css";

const THREE = AFRAME.THREE; // à utiliser dans vos composants


const train = document.querySelector('#train');

train.addEventListener('model-loaded', () => {
    console.log('Train loaded successfully!');
});

train.addEventListener('model-error', (event) => {
    console.error('Train failed to load:', event.detail);
});