// Written by make-scene.py
const SCENE_COLORS = {
 "morning": {
  "sky": [
   "#b3d0ef",
   "#e2e4ef",
   "#fde4cd",
   "#ffe9c4"
  ],
  "fog": [
   "#dcdcec",
   "#efe6ea",
   "#fbf0e6",
   "#fffaf0"
  ],
  "glint": [
   "#ffeccb",
   "#fffaf0"
  ],
  "fogginess": 1.6,
  "sail": "#f9ffe9",
  "jib": "#f4ddd3",
  "deck": "#e8ebe3",
  "hull": "#54536b",
  "ship": {
   "green": "#8dc4a4",
   "greenHi": "#acdcb8",
   "greenLo": "#709e96",
   "white": "#f1fde8",
   "shade": "#d4d9d7",
   "pink": "#e3d3ce",
   "blue": "#a6c0d6",
   "cream": "#e9ead6",
   "keel": "#b199a4",
   "dark": "#8588a4",
   "red": "#c6888e",
   "redHi": "#deb5b2"
  }
 },
 "day": {
  "sky": [
   "#74aeec",
   "#a2cbf4",
   "#cbe3f9",
   "#e6f2fb"
  ],
  "fog": [
   "#c9dbf0",
   "#dfeaf6",
   "#f0f6fb",
   "#ffffff"
  ],
  "glint": [
   "#d5ecfb",
   "#ffffff"
  ],
  "fogginess": 0.7,
  "sail": "#f5fff3",
  "jib": "#efe3d7",
  "deck": "#e0f5ec",
  "hull": "#283052",
  "ship": {
   "green": "#6fc29a",
   "greenHi": "#96e2b4",
   "greenLo": "#4c9289",
   "white": "#ebfff2",
   "shade": "#c7dedc",
   "pink": "#dad6d0",
   "blue": "#8ebdda",
   "cream": "#e1f4da",
   "keel": "#9c8b9a",
   "dark": "#66759a",
   "red": "#b5747f",
   "redHi": "#d3afac"
  }
 },
 "dusk": {
  "sky": [
   "#90a3e6",
   "#c0bcef",
   "#ecc6e0",
   "#fcd9d2"
  ],
  "fog": [
   "#d3bde6",
   "#ecc8e0",
   "#fbdbe0",
   "#fff1ec"
  ],
  "glint": [
   "#fbd3dc",
   "#fff1ec"
  ],
  "fogginess": 1,
  "sail": "#fffaf5",
  "jib": "#f9c9d9",
  "deck": "#e9d9ee",
  "hull": "#2a2653",
  "ship": {
   "green": "#74ab9c",
   "greenHi": "#9cc8b6",
   "greenLo": "#4f7f8a",
   "white": "#f5eef4",
   "shade": "#cfc4de",
   "pink": "#e3bdd2",
   "blue": "#94a6dc",
   "cream": "#ead8dc",
   "keel": "#a3799c",
   "dark": "#6a659c",
   "red": "#bd6480",
   "redHi": "#dc9aae"
  }
 },
 "golden": {
  "sky": [
   "#a3b4da",
   "#e3cbc6",
   "#ffd38f",
   "#ffd68a"
  ],
  "fog": [
   "#e6c0ae",
   "#f6d0aa",
   "#ffe2b8",
   "#fff2d8"
  ],
  "glint": [
   "#ffd98f",
   "#fff2cf"
  ],
  "fogginess": 0.8,
  "sail": "#ffebc2",
  "jib": "#ffc2ae",
  "deck": "#f4d0bd",
  "hull": "#4c3a4d",
  "ship": {
   "green": "#8da981",
   "greenHi": "#b0c194",
   "greenLo": "#6c8574",
   "white": "#fee1c1",
   "shade": "#ddbeb1",
   "pink": "#eeb8a9",
   "blue": "#a9a5b0",
   "cream": "#f4cfb0",
   "keel": "#b68081",
   "dark": "#846f81",
   "red": "#cd6e6d",
   "redHi": "#e89b8e"
  }
 },
 "blue": {
  "sky": [
   "#38509a",
   "#5a75ba",
   "#9299c9",
   "#d6b2bf"
  ],
  "fog": [
   "#6f7bb8",
   "#8f8fc2",
   "#b0a4c9",
   "#cfbccf"
  ],
  "glint": [
   "#b6b0d8",
   "#e6c9cf"
  ],
  "fogginess": 1,
  "sail": "#939ed5",
  "jib": "#8f83c1",
  "deck": "#878cd0",
  "hull": "#24275d",
  "ship": {
   "green": "#4a7293",
   "greenHi": "#5f82a7",
   "greenLo": "#375986",
   "white": "#8d97d5",
   "shade": "#7a80c4",
   "pink": "#847cbb",
   "blue": "#5b6fc3",
   "cream": "#888bc3",
   "keel": "#635693",
   "dark": "#454b93",
   "red": "#704a7f",
   "redHi": "#8068a1"
  }
 },
 "night": {
  "sky": [
   "#1b2156",
   "#2d3476",
   "#474b92",
   "#6a69a8"
  ],
  "fog": [
   "#3c4088",
   "#51549a",
   "#696aac",
   "#8483bd"
  ],
  "glint": [
   "#7f84c4",
   "#b9b6e0"
  ],
  "fogginess": 1,
  "sail": "#6464a1",
  "jib": "#625292",
  "deck": "#5c589d",
  "hull": "#171646",
  "ship": {
   "green": "#32476f",
   "greenHi": "#40527e",
   "greenLo": "#243765",
   "white": "#6060a1",
   "shade": "#535194",
   "pink": "#5a4e8e",
   "blue": "#3d4593",
   "cream": "#5c5893",
   "keel": "#43356f",
   "dark": "#2e2d6f",
   "red": "#4c2d60",
   "redHi": "#574179"
  }
 }
};
