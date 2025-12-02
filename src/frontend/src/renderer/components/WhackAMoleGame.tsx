import { useEffect, useMemo, useRef } from "react";
import Phaser from "phaser";
import { bluetoothService, SensorData } from "../services/bluetooth";
import backgroundImage from "../assets/fundogametoupeira.png";
import moleImage from "../assets/toupeira.png";
import hammerImage from "../assets/martelo.png";

type WhackAMoleGameProps = {
  fingerLabels?: string[];
  speedMultiplier?: number; // Acelera ou desacelera o surgimento e saída das toupeiras (1 = padrão)
  allowDoubleMole?: boolean; // Permite duas toupeiras simultâneas
  runKey?: number | string; // Força recriação do jogo (reset)
  gloveThreshold?: number; // Percentual mínimo (0-100) para considerar que o dedo foi pressionado
  onScoreChange?: (score: number) => void;
  onStatsUpdate?: (stats: { score: number; hits: number; misses: number }) => void;
};

const defaultLabels = ["Polegar", "Indicador", "Médio", "Anular", "Mínimo"];

/**
 * Minigame de toupeira com 5 túneis (um por dedo).
 * Suporta clique/toque e teclas 1-5. Para integrar com a luva, dispare:
 * window.dispatchEvent(new CustomEvent("glove-finger", { detail: { finger: 0-4 } }));
 */
export default function WhackAMoleGame({
  fingerLabels = defaultLabels,
  speedMultiplier = 1,
  allowDoubleMole = true,
  runKey,
  gloveThreshold = 65,
  onScoreChange,
  onStatsUpdate,
}: WhackAMoleGameProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const glovePressRef = useRef<boolean[]>(new Array(fingerLabels.length).fill(false));
  const scoreCallbackRef = useRef<typeof onScoreChange>();
  const statsCallbackRef = useRef<typeof onStatsUpdate>();

  scoreCallbackRef.current = onScoreChange;
  statsCallbackRef.current = onStatsUpdate;

  const labelsKey = useMemo(() => fingerLabels.join("|"), [fingerLabels]);

  useEffect(() => {
    if (!containerRef.current) return;

    const width = containerRef.current.clientWidth || 720;
    const height = 420;
    let sceneRef: MoleScene | null = null;
    const labelsForRun = [...fingerLabels];
    const manualHoles = [
      { x: 0.16, y: 0.90 },
      { x: 0.4, y: 0.73 },
      { x: 0.59, y: 0.73 },
      { x: 0.81, y: 0.90 },
      { x: 0.94, y: 0.90 },
    ];

    const detectHoles = (
      texture: Phaser.Textures.Texture,
      desiredCount: number
    ): { x: number; y: number }[] => {
      const source = texture.getSourceImage() as HTMLImageElement | HTMLCanvasElement | undefined;
      if (!source) return [];

      const imgWidth = (source as HTMLImageElement).naturalWidth || source.width;
      const imgHeight = (source as HTMLImageElement).naturalHeight || source.height;
      const canvas = document.createElement("canvas");
      canvas.width = imgWidth;
      canvas.height = imgHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) return [];

      ctx.drawImage(source, 0, 0);
      const { data } = ctx.getImageData(0, 0, imgWidth, imgHeight);

      const yStart = Math.floor(imgHeight * 0.55);
      const yEnd = Math.floor(imgHeight * 0.82);
      const step = 6;
      const candidates: { x: number; y: number; brightness: number }[] = [];

      for (let y = yStart; y < yEnd; y += step) {
        for (let x = 0; x < imgWidth; x += step) {
          const idx = (y * imgWidth + x) * 4;
          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];
          const brightness = (r + g + b) / 3;
          candidates.push({ x, y, brightness });
        }
      }

      candidates.sort((a, b) => a.brightness - b.brightness);

      const minDistance = imgWidth * 0.12;
      const centers: { x: number; y: number }[] = [];

      for (const candidate of candidates) {
        const farEnough = centers.every((center) => {
          const dx = center.x - candidate.x;
          const dy = center.y - candidate.y;
          return Math.hypot(dx, dy) > minDistance;
        });
        if (farEnough) {
          centers.push(candidate);
        }
        if (centers.length >= desiredCount) break;
      }

      centers.sort((a, b) => a.x - b.x);

      return centers.map((center) => ({
        x: center.x / imgWidth,
        y: center.y / imgHeight,
      }));
    };

    class MoleScene extends Phaser.Scene {
      holes: { x: number; y: number; label: string }[] = [];
      activeMoles = new Set<number>();
      moleSprites: Record<number, Phaser.GameObjects.Image> = {};
      score = 0;
      hits = 0;
      misses = 0;
      scoreText!: Phaser.GameObjects.Text;

      constructor() {
        super("MoleScene");
      }

      preload() {
        if (!this.textures.exists("mole-background")) {
          this.load.image("mole-background", backgroundImage);
        }
        if (!this.textures.exists("mole-sprite")) {
          this.load.image("mole-sprite", moleImage);
        }
        if (!this.textures.exists("mole-hammer")) {
          this.load.image("mole-hammer", hammerImage);
        }
      }

      create() {
        sceneRef = this;
        this.cameras.main.setBackgroundColor("#000000");

        const background = this.add
          .image(width / 2, height / 2, "mole-background")
          .setDisplaySize(width, height);

        const normalizedHoles =
          manualHoles.length === labelsForRun.length
            ? manualHoles
            : detectHoles(this.textures.get("mole-background"), labelsForRun.length);

        if (normalizedHoles.length) {
          this.holes = normalizedHoles.map((pos, index) => ({
            x: pos.x * width,
            y: pos.y * height,
            label: labelsForRun[index] ?? `Dedo ${index + 1}`,
          }));
        } else {
          const padding = 60;
          const gap = (width - padding * 2) / (labelsForRun.length - 1);
          this.holes = labelsForRun.map((label, index) => ({
            x: padding + gap * index,
            y: height * 0.7,
            label,
          }));
        }

        this.holes.forEach((hole) => {
          this.add
            .text(hole.x, hole.y - 15 , hole.label, {
              fontFamily: "Montserrat, sans-serif",
              fontSize: "13px",
              color: "#ffffff",
              stroke: "#1a1a1a",
              strokeThickness: 3,
            })
            .setOrigin(0.5, 0);
        });

        this.scoreText = this.add.text(16, 12, "Pontos: 0", {
          fontFamily: "Montserrat, sans-serif",
          fontSize: "18px",
          color: "#ffffff",
          stroke: "#1a1a1a",
          strokeThickness: 4,
          fontStyle: "bold",
        });

        if (!bluetoothService.isConnected()) {
          this.add
            .text(width - 14, 12, "Use as teclas 1-5 (luva desconectada)", {
              fontFamily: "Montserrat, sans-serif",
              fontSize: "12px",
              color: "#ffffff",
              align: "right",
              stroke: "#1a1a1a",
              strokeThickness: 3,
            })
            .setOrigin(1, 0);
        }

        scoreCallbackRef.current?.(0);
        statsCallbackRef.current?.({ score: 0, hits: 0, misses: 0 });

        // Spawn periódico: 1 ou 2 toupeiras
        const spawnDelay = Math.max(700, 1600 / speedMultiplier);
        this.time.addEvent({
          delay: spawnDelay,
          loop: true,
          callback: () => {
            const maxCount = allowDoubleMole ? 2 : 1;
            const count = Phaser.Math.Between(1, maxCount);
            const available = Phaser.Utils.Array.Shuffle(
              [...Array(fingerLabels.length).keys()].filter((i) => !this.activeMoles.has(i))
            );
            for (let i = 0; i < count && i < available.length; i += 1) {
              this.spawnMole(available[i]);
            }
          },
        });

        // Clique/toque: encontra túnel mais próximo
        this.input.on("pointerdown", (pointer: Phaser.Input.Pointer) => {
          const nearest = this.getNearestHoleIndex(pointer.x, pointer.y);
          this.handleHit(nearest);
        });

        // Teclado 1-5
        this.input.keyboard?.on("keydown", (event: KeyboardEvent) => {
          const value = Number(event.key);
          if (Number.isInteger(value) && value >= 1 && value <= fingerLabels.length) {
            this.handleHit(value - 1);
          }
        });
      }

      getNearestHoleIndex(x: number, y: number) {
        let best = 0;
        let bestDist = Number.MAX_VALUE;
        this.holes.forEach((hole, index) => {
          const dist = Phaser.Math.Distance.Between(x, y, hole.x, hole.y);
          if (dist < bestDist) {
            bestDist = dist;
            best = index;
          }
        });
        return best;
      }

      spawnMole(index: number) {
        if (this.activeMoles.has(index)) return;
        const hole = this.holes[index];
        const mole = this.add.image(hole.x, hole.y, "mole-sprite").setOrigin(0.5, 1);
        mole.setScale(0.05);
        this.moleSprites[index] = mole;
        this.activeMoles.add(index);

        const targetScale = 0.38;
        const popHeight = 24;

        this.tweens.add({
          targets: mole,
          y: hole.y - popHeight,
          scale: targetScale,
          duration: 140,
          ease: "Back.Out",
        });

        // Sai sozinho após tempo
        const lifetime = Math.max(900, 1800 / speedMultiplier);
        this.time.delayedCall(lifetime, () => {
          if (this.activeMoles.has(index)) {
            this.hideMole(index);
          }
        });
      }

      hideMole(index: number) {
        const mole = this.moleSprites[index];
        if (!mole) return;
        const hole = this.holes[index];
        this.tweens.add({
          targets: mole,
          y: hole.y,
          scale: 0.05,
          duration: 140,
          ease: "Back.In",
          onComplete: () => mole.destroy(),
        });
        delete this.moleSprites[index];
        this.activeMoles.delete(index);
      }

      emitStats() {
        onStatsUpdate?.({
          score: this.score,
          hits: this.hits,
          misses: this.misses,
        });
      }

      handleHit(index: number | undefined) {
        if (index === undefined) return;
        if (this.activeMoles.has(index)) {
          this.score += 10;
          this.hits += 1;
          this.spawnHammer(index);
          this.hideMole(index);
        } else {
          this.misses += 1;
          this.score = Math.max(0, this.score - 2);
        }
        this.scoreText.setText(`Pontos: ${this.score}`);
        scoreCallbackRef.current?.(this.score);
        this.emitStats();
      }

      spawnHammer(index: number) {
        const hole = this.holes[index];
        if (!hole) return;
        const hammer = this.add.image(hole.x + 10, hole.y - 36, "mole-hammer").setOrigin(0.28, 0.92);
        hammer.setScale(0.32);
        hammer.setAngle(-25);
        hammer.setDepth(10);

        this.tweens.add({
          targets: hammer,
          angle: 22,
          duration: 120,
          yoyo: true,
          ease: "Cubic.InOut",
          onComplete: () => hammer.destroy(),
        });
      }
    }

    const game = new Phaser.Game({
      type: Phaser.AUTO,
      width,
      height,
      parent: containerRef.current,
      scene: [MoleScene],
      physics: { default: "arcade" },
    });

    glovePressRef.current = new Array(fingerLabels.length).fill(false);

    // Integração opcional com luva via evento customizado
    const fingerHandler = (event: Event) => {
      const finger = (event as CustomEvent).detail?.finger;
      if (typeof finger === "number") {
        sceneRef?.handleHit(finger);
      }
    };
    window.addEventListener("glove-finger", fingerHandler);

    const gloveSensorHandler = (data: SensorData) => {
      const releaseThreshold = Math.max(10, gloveThreshold - 15);
      const values = [data.polegar, data.indicador, data.medio, data.anular, data.mindinho];

      values.slice(0, fingerLabels.length).forEach((value, index) => {
        const pressed = value >= gloveThreshold;
        const wasPressed = glovePressRef.current[index];

        if (pressed && !wasPressed) {
          sceneRef?.handleHit(index);
          glovePressRef.current[index] = true;
        } else if (!pressed && wasPressed && value <= releaseThreshold) {
          glovePressRef.current[index] = false;
        } else if (!pressed && !wasPressed && value <= releaseThreshold) {
          glovePressRef.current[index] = false;
        }
      });
    };

    bluetoothService.onSensorUpdate(gloveSensorHandler);

    return () => {
      window.removeEventListener("glove-finger", fingerHandler);
      bluetoothService.offSensorUpdate(gloveSensorHandler);
      game.destroy(true);
    };
  }, [allowDoubleMole, fingerLabels.length, gloveThreshold, labelsKey, runKey, speedMultiplier]);

  return <div ref={containerRef} style={{ width: "100%", minHeight: 420 }} />;
}
