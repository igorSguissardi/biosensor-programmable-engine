import { useEffect, useRef } from "react";
import Phaser from "phaser";
import { bluetoothService, SensorData } from "../services/bluetooth";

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

  useEffect(() => {
    if (!containerRef.current) return;

    const width = containerRef.current.clientWidth || 720;
    const height = 420;
    let sceneRef: MoleScene | null = null;

    class MoleScene extends Phaser.Scene {
      holes: { x: number; y: number; label: string }[] = [];
      activeMoles = new Set<number>();
      moleSprites: Record<number, Phaser.GameObjects.Container> = {};
      score = 0;
      hits = 0;
      misses = 0;
      scoreText!: Phaser.GameObjects.Text;

      constructor() {
        super("MoleScene");
      }

      create() {
        sceneRef = this;
        this.cameras.main.setBackgroundColor("#E8F5F4");

        const padding = 60;
        const gap = (width - padding * 2) / (fingerLabels.length - 1);
        this.holes = fingerLabels.map((label, index) => ({
          x: padding + gap * index,
          y: height - 100,
          label,
        }));

        // Chão visual
        this.add.rectangle(width / 2, height - 40, width, 120, 0xdfe8ed).setOrigin(0.5, 1);

        // Túneis
        this.holes.forEach((hole) => {
          this.add.ellipse(hole.x, hole.y + 10, 110, 45, 0xc8dbe0).setStrokeStyle(2, 0x8ab1bc);
          this.add.text(hole.x, hole.y + 36, hole.label, {
            fontFamily: "Roboto, sans-serif",
            fontSize: "13px",
            color: "#1A535C",
          }).setOrigin(0.5, 0);
        });

        this.scoreText = this.add.text(16, 12, "Pontos: 0", {
          fontFamily: "Montserrat, sans-serif",
          fontSize: "18px",
          color: "#1A535C",
          fontStyle: "bold",
        });

        onScoreChange?.(0);
        onStatsUpdate?.({ score: 0, hits: 0, misses: 0 });

        // Spawn periódico: 1 ou 2 toupeiras
        const spawnDelay = Math.max(350, 1100 / speedMultiplier);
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
        const body = this.add.circle(0, 0, 26, 0xffc48c);
        const eyeLeft = this.add.circle(-8, -4, 4, 0x1a535c);
        const eyeRight = this.add.circle(8, -4, 4, 0x1a535c);
        const nose = this.add.triangle(0, 6, -6, 10, 6, 10, 0, 18, 0xee3f00);

        const mole = this.add.container(hole.x, hole.y + 20, [body, eyeLeft, eyeRight, nose]);
        mole.setScale(0);
        this.moleSprites[index] = mole;
        this.activeMoles.add(index);

        this.tweens.add({
          targets: mole,
          scale: 1,
          duration: 140,
          ease: "Back.Out",
        });

        // Sai sozinho após tempo
        const lifetime = Math.max(500, 1200 / speedMultiplier);
        this.time.delayedCall(lifetime, () => {
          if (this.activeMoles.has(index)) {
            this.hideMole(index);
          }
        });
      }

      hideMole(index: number) {
        const mole = this.moleSprites[index];
        if (!mole) return;
        this.tweens.add({
          targets: mole,
          scale: 0,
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
          this.hideMole(index);
        } else {
          this.misses += 1;
          this.score = Math.max(0, this.score - 2);
        }
        this.scoreText.setText(`Pontos: ${this.score}`);
        onScoreChange?.(this.score);
        this.emitStats();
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
  }, [fingerLabels, speedMultiplier, allowDoubleMole, runKey, gloveThreshold, onScoreChange, onStatsUpdate]);

  return <div ref={containerRef} style={{ width: "100%", minHeight: 420 }} />;
}
