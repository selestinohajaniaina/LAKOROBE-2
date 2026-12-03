import Phaser from "phaser";
import backgroundUrl from "../assets/lakorobe/backgroundBamboo.png";
import lakorobeUrl from "../assets/lakorobe/lakorobe.png";
import litleBambooUrl from "../assets/lakorobe/litle-bamboo.png";
import bararataUrl from "../assets/lakorobe/bararata.png";
import feuilleUrl from "../assets/lakorobe/feuille.png";
import fontUrl from "../assets/fonts/SuperPixel.ttf";
import musicUrl from "../assets/song/startup1.mp3";
import clickUrl from "../assets/song/popup.mp3";
import { compactMobileButton, configureButtonInput } from "../ui/configureButtonInput.js";
import createKeyboardMenu from "../ui/createKeyboardMenu.js";

const BUTTON_HEIGHT = 50;
const BUTTON_COUNT = 5;
const SUPER_PIXEL_FAMILY = "SuperPixel";
const isSuperPixelLoaded = () =>
  Array.from(document.fonts).some(
    (font) =>
      font.family.replace(/["']/g, "") === SUPER_PIXEL_FAMILY &&
      font.status === "loaded"
  );
const COLORS = {
  normal: 0x6f321b,
  hover: 0x934821,
  pressed: 0x4c2116,
  selected: 0x3f7d32,
  border: 0xf2bd55,
};

export default class Startup extends Phaser.Scene {
  constructor() {
    super("Startup");
  }

  preload() {
    // image
    this.load.image("startup-background", backgroundUrl);
    this.load.image("startup-logo", lakorobeUrl);
    this.load.spritesheet("litle-bamboo", litleBambooUrl, {
      frameWidth: 335,
      frameHeight: 480,
    });

    // 11 × 11 images de 184 px gardent la planche sous 2048 px.
    this.load.spritesheet("bararata", bararataUrl, {
      frameWidth: 184,
      frameHeight: 184,
    });

    this.load.spritesheet("feuille", feuilleUrl, {
      frameWidth: 480,
      frameHeight: 480,
    });

    this.load.audio("startup", musicUrl);
    this.load.audio("click", clickUrl);

    // font
    // Phaser's FontFile isn't cached. Starting this scene again would create a
    // second FontFace promise for the same global browser font.
    if (!isSuperPixelLoaded()) {
      this.load.font(SUPER_PIXEL_FAMILY, fontUrl, "truetype");
    }
  }

  create() {
    this.background = this.add.image(0, 0, "startup-background");
    this.logo = this.add.image(0, 0, "startup-logo").setDepth(10); // z-index

    this.bamboo = this.showAnimations(
      "bamboo",
      "litle-bamboo",
      20,
      this.scale.height,
      0,
      3,
      3,
      1
    );
    this.bararata = this.showAnimations(
      "bararata",
      "bararata",
      (2 * this.scale.width) / 3 + 60,
      this.scale.height + 20,
      0,
      120,
      11
    );
    this.feuille = this.showAnimations(
      "feuille",
      "feuille",
      0,
      this.scale.height / 2 - 80,
      0,
      5,
      7
    );
    // Scene instances are reused. Clear containers destroyed by the previous
    // shutdown before setResize() performs its immediate layout.
    this.buttons = [];
    this.setResize();
    this.startupSong = this.sound.add("startup", {
      loop: true,
    });

    this.startupSong.play();
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.startupSong.stop();
      this.startupSong.destroy();
    });

    this.clickSong = this.sound.add("click", {
      loop: false,
    });

    this.createButton(["TRAVEL", "Movement"], 0);
    this.createButton(["ALGO", "ProgrammingLabScene"], 1);
    this.createButton(["VISION", "SquareBlocksScene"], 2);

    this.keyboardMenu = createKeyboardMenu(this, {
      getButtons: () => this.buttons,
      setSelected: (b, on) =>
        this.setButtonState(b, on ? "selected" : "normal"),
      activate: (b) => b.activate(),
    });
  }

  setResize() {
    this.scale.on("resize", this.layout, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () =>
      this.scale.off("resize", this.layout, this)
    );
    this.layout({
      width: this.scale.width,
      height: this.scale.height,
    });
  }

  layout({ width, height }) {
    this.layoutBackground({
      width: this.scale.width,
      height: this.scale.height,
    });
    this.layoutLogo({
      width: this.scale.width,
      height: this.scale.height,
    });
    this.layoutBamboo({
      width: this.scale.width,
      height: this.scale.height,
    });
    this.layoutBararata({
      width: this.scale.width,
      height: this.scale.height,
    });
    this.layoutFeuille({
      width: this.scale.width,
      height: this.scale.height,
    });
    this.layoutButtons({
      width: this.scale.width,
      height: this.scale.height,
    });
  }

  layoutBackground({ width, height }) {
    this.background
      .setPosition(width / 2, height / 2)
      .setScale(
        Math.max(width / this.background.width, height / this.background.height)
      );
  }

  layoutLogo({ width, height }) {
    const portrait = height > width;
    const compact = width < 600 || height < 650;
    const percent = 0.9;
    const logoScale = Math.min(
      (portrait ? width * percent : Math.min(width * percent, 640)) /
        this.logo.width,
      (portrait ? height * percent : height * percent) / this.logo.height
    );
    const logoY = height * (portrait ? 0.3 : 0.3);
    this.logo.setPosition(width / 2, logoY).setScale(logoScale);
  }

  layoutBamboo({ width, height }) {
    const portrait = height > width;
    const compact = width < 600 || height < 650;
    const percent = 0.3;
    const bambooScale = Math.min(
      (portrait ? width * percent : Math.min(width * percent, 640)) /
        this.bamboo.width,
      (portrait ? height * percent : height * percent) / this.bamboo.height
    );
    this.bamboo.setOrigin(0, 1).setScale(bambooScale);
  }

  layoutBararata({ width, height }) {
    const portrait = height > width;
    const compact = width < 600 || height < 650;
    const percent = 0.4;
    const bararataScale = Math.min(
      (portrait ? width * percent : Math.min(width * percent, 640)) /
        this.bararata.width,
      (portrait ? height * percent : height * percent) / this.bararata.height
    );
    this.bararata.setOrigin(0, 1).setScale(bararataScale);
    this.bararata.setPosition(
      (2 * this.scale.width) / 3 + 60,
      this.scale.height + 20
    );
  }

  layoutFeuille({ width, height }) {
    const portrait = height > width;
    const compact = width < 600 || height < 650;
    const percent = 0.4;
    const feuilleScale = Math.min(
      (portrait ? width * percent : Math.min(width * percent, 640)) /
        this.feuille.width,
      (portrait ? height * percent : height * percent) / this.feuille.height
    );
    this.feuille.setOrigin(0, 1).setScale(feuilleScale);
  }

  layoutButtons({ width, height }) {
    this.buttons?.map((e, i) => {
      const { x, y, w } = this.getButtonPosition(BUTTON_COUNT, i);
      e.setPosition(x, y);
      configureButtonInput(e, w, BUTTON_HEIGHT);
      this.drawButton(e);
    });
  }

  showAnimations(
    key,
    name,
    x,
    y,
    start = 0,
    end = 44,
    frameRate = 12,
    scale = 0.5
  ) {
    if (!this.anims.exists(key)) {
      this.anims.create({
        key: key,
        frames: this.anims.generateFrameNumbers(name, {
          start: start,
          end: end,
        }),
        frameRate: frameRate,
        repeat: -1,
      });
    }

    const anim = this.add.sprite(x, y, name);
    anim.setScale(scale);
    anim.setOrigin(0, 1);
    anim.play(key);
    return anim;
  }

  createButton([labelText, message], index) {
    const { x, y, w } = this.getButtonPosition(BUTTON_COUNT, index);
    const button = this.add.container(x, y).setDepth(10).setAlpha(1);
    button.background = this.add.graphics();
    button.label = this.add
      .text(0, -3, labelText, {
        fontFamily: "SuperPixel, Arial, sans-serif",
        fontSize: "24px",
        color: "#fff0b5",
        stroke: "#35160e",
        strokeThickness: 5,
      })
      .setOrigin(0.5);
    button.add([button.background, button.label]);
    compactMobileButton(button, button.background, button.label);
    configureButtonInput(button, w, BUTTON_HEIGHT);
    button.state = "normal";
    button.message = message;
    button.on("pointerover", () => this.setButtonState(button, "hover"));
    button.on("pointerout", () => this.setButtonState(button, "normal"));
    button.on("pointerdown", () => this.setButtonState(button, "pressed"));

    // button.on("pointerup", (pointer) => {
    //   this.clickSong.play();
    //   this.setButtonState(button, "hover");
    //   if (["Movement", "ProgrammingLabScene"].includes(button.message))
    //     this.scene.start(button.message);
    // });

    button.activate = () => {
      this.clickSong.play();
      if (
        ["Movement", "ProgrammingLabScene", "SquareBlocksScene"].includes(
          button.message
        )
      )
        this.scene.start(
          button.message === "Movement" ? "Loading" : button.message,
          button.message === "Movement" ? { target: "Movement" } : undefined
        );
    };
    button.on("pointerup", () => {
      this.setButtonState(button, "hover");
      button.activate();
    });

    this.drawButton(button);
    this.buttons.push(button);
  }

  drawButton(button) {
    const width = button.width;
    const height = button.height;
    button.background.clear();
    button.background.fillStyle(0x091d12, 0.4);
    button.background.fillRoundedRect(
      -width / 2 + 4,
      -height / 2 + 6,
      width - 8,
      height - 2,
      15
    );
    button.background.fillStyle(COLORS[button.state], 0.98);
    button.background.fillRoundedRect(
      -width / 2,
      -height / 2,
      width,
      height - 6,
      15
    );
    button.background.lineStyle(
      button.state === "selected" ? 4 : 3,
      COLORS.border,
      1
    );
    button.background.strokeRoundedRect(
      -width / 2,
      -height / 2,
      width,
      height - 6,
      15
    );
    button.background.lineStyle(2, 0xffd77b, 0.4);
    button.background.lineBetween(
      -width / 2 + 22,
      -height / 2 + 9,
      width / 2 - 22,
      -height / 2 + 9
    );
  }

  setButtonState(button, state) {
    button.state = state;
    this.drawButton(button);
    this.tweens.killTweensOf(button);
    // const scale = state === "pressed" ? 0.96 : state === "hover" ? 1.035 : 1;
    const scale =
      state === "pressed"
        ? 0.96
        : state === "hover" || state === "selected"
        ? 1.035
        : 1;

    this.tweens.add({ targets: button, scale, duration: 90, ease: "Quad.Out" });
  }

  getButtonPosition(nomberOfButton, position) {
    const W = this.scale.width;
    const H = this.scale.height;
    const gap = 10;

    const twoColumns = nomberOfButton > 4 && W > 620;
    const column = twoColumns ? position % 2 : 0;
    const row = twoColumns ? Math.floor(position / 2) : position;
    let x = twoColumns ? W * (column ? 0.7 : 0.3) : W / 2;
    let y = H / 2 + BUTTON_HEIGHT * 1.55 + row * (BUTTON_HEIGHT + gap);
    let w = Math.min(twoColumns ? 280 : 320, twoColumns ? W * 0.38 : W / 2);
    w = Math.max(150, w);
    return { x, y, w };
  }
}
