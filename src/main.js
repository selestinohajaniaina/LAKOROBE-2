import Phaser from "phaser";
import { Capacitor } from "@capacitor/core";
import Startup from "./scenes/startup";
import MovementScene from "./scenes/MovementScene";
import ProgrammingLabScene from "./scenes/ProgrammingLabScene";
import SquareBlocksScene from "./scenes/SquareBlocksScene";
import LoadingScene from "./scenes/LoadingScene";

const movementTestRequested =
  new URLSearchParams(window.location.search).get("scene") === "movement";
const mobileInput = Capacitor.getPlatform() === "android" ||
  window.matchMedia("(pointer: coarse)").matches;

const config = {
  type: Phaser.AUTO,
  parent: "app",
  backgroundColor: "#102f20",
  scale: mobileInput
    ? {
        // Keep the mobile UI scale and expand the game to the available width.
        mode: Phaser.Scale.EXPAND,
        width: 1280,
        height: 720,
      }
    : {
        mode: Phaser.Scale.RESIZE,
        width: "100%",
        height: "100%",
      },
  input: { activePointers: mobileInput ? 2 : 1 },
  physics: {
    default: "arcade",
    arcade: {
      gravity: { x: 0, y: 1400 },
      debug: false,
    },
  },
  scene: [
    LoadingScene,
    movementTestRequested ? MovementScene : Startup,
    movementTestRequested ? Startup : MovementScene,
    ProgrammingLabScene,
    SquareBlocksScene,
  ],
};

const game = new Phaser.Game(config);
const mobilePortrait = window.matchMedia(
  "(orientation: portrait) and (pointer: coarse)"
);
const syncOrientation = () => {
  if (mobilePortrait.matches) game.pause();
  else game.resume();
};

game.events.once(Phaser.Core.Events.READY, () => {
  mobilePortrait.addEventListener("change", syncOrientation);
  syncOrientation();
});
game.events.once(Phaser.Core.Events.DESTROY, () => {
  mobilePortrait.removeEventListener("change", syncOrientation);
});
