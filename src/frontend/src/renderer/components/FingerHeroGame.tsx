import { useEffect, useRef } from "react";
import Phaser from "phaser";
import { bluetoothService, SensorData } from "../services/bluetooth";

type FingerHeroGameProps = {
  difficulty?: "easy" | "medium" | "hard";
  speedMultiplier?: number;
  runKey?: number;
  gloveThreshold?: number;
  onScoreChange?: (score: number) => void;
  onStatsUpdate?: (stats: { score: number; hits: number; misses: number }) => void;
};

// Configurações do jogo
const GAME_WIDTH = 800;
const GAME_HEIGHT = 600;
const NOTE_WIDTH = 60;
const NOTE_HEIGHT = 20;
const TARGET_Y = 500;

// Cores dos dedos
const FINGER_COLORS = {
  polegar: 0xff6b6b,    // Vermelho
  indicador: 0x4ecdc4,  // Azul turquesa
  medio: 0xffe66d,      // Amarelo
  anular: 0x95e1d3,     // Verde claro
  mindinho: 0xa29bfe,   // Roxo
};

// Classe da nota (barra) que desce
class Note {
  sprite: Phaser.GameObjects.Rectangle;
  finger: string;
  lane: number;
  hit: boolean = false;

  constructor(scene: Phaser.Scene, lane: number, finger: string, color: number, speed: number) {
    this.lane = lane;
    this.finger = finger;

    const x = 150 + lane * 130;
    this.sprite = scene.add.rectangle(x, -NOTE_HEIGHT, NOTE_WIDTH, NOTE_HEIGHT, color);
    this.sprite.setData("speed", speed);
    this.sprite.setData("note", this);
  }

  update() {
    const speed = this.sprite.getData("speed");
    this.sprite.y += speed * (1 / 60); // 60 FPS
  }

  isInHitZone(): boolean {
    return Math.abs(this.sprite.y - TARGET_Y) < 50;
  }

  isPerfectHit(): boolean {
    return Math.abs(this.sprite.y - TARGET_Y) < 20;
  }

  destroy() {
    this.sprite.destroy();
  }
}

interface GameStats {
  score: number;
  maxCombo: number;
  hits: number;
  misses: number;
  accuracy: number;
}

/**
 * Minigame Finger Hero - estilo Guitar Hero para treinar coordenação dos dedos.
 * Suporta integração com luva Bluetooth e teclas 1-5.
 */
export default function FingerHeroGame({
  difficulty = "medium",
  speedMultiplier = 1,
  runKey = 0,
  gloveThreshold = 40,
  onScoreChange,
  onStatsUpdate,
}: FingerHeroGameProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    let sceneRef: GameScene | null = null;

    // Calcular velocidade baseada na dificuldade
    const getDifficultySettings = () => {
      switch (difficulty) {
        case "easy":
          return { speed: 150 * speedMultiplier, spawnInterval: 1500 };
        case "medium":
          return { speed: 250 * speedMultiplier, spawnInterval: 1000 };
        case "hard":
          return { speed: 350 * speedMultiplier, spawnInterval: 700 };
        default:
          return { speed: 250 * speedMultiplier, spawnInterval: 1000 };
      }
    };

    const { speed: noteSpeed, spawnInterval } = getDifficultySettings();

    class GameScene extends Phaser.Scene {
      private notes: Note[] = [];
      private score: number = 0;
      private combo: number = 0;
      private maxCombo: number = 0;
      private hits: number = 0;
      private misses: number = 0;
      private scoreText?: Phaser.GameObjects.Text;
      private comboText?: Phaser.GameObjects.Text;
      private feedbackText?: Phaser.GameObjects.Text;
      private targetLines: Phaser.GameObjects.Rectangle[] = [];
      private fingerLabels: Phaser.GameObjects.Text[] = [];
      private pressIndicators: Phaser.GameObjects.Rectangle[] = [];
      private clickAreas: Phaser.GameObjects.Rectangle[] = [];
      private sensorData: SensorData | null = null;
      private pressThreshold: number = gloveThreshold;
      private lastPressedFingers: Set<string> = new Set();
      private noteSpawnTimer: number = 0;
      private gameTime: number = 0;
      private gameDuration: number = 60000; // 60 segundos

      constructor() {
        super({ key: "GameScene" });
      }

      create() {
        sceneRef = this;

        // Título
        this.add.text(GAME_WIDTH / 2, 30, "FINGER HERO", {
          fontSize: "32px",
          color: "#fff",
          fontStyle: "bold",
        }).setOrigin(0.5);

        // Instruções de controle
        this.add.text(GAME_WIDTH / 2, 65, "🖱️ Mouse | ⌨️ Teclas 1-5 | 🧤 Luva Bluetooth", {
          fontSize: "14px",
          color: "#FFE66D",
          fontStyle: "italic",
        }).setOrigin(0.5);

        // Desenhar as 5 pistas (lanes) para cada dedo
        const fingers = ["polegar", "indicador", "medio", "anular", "mindinho"];
        const fingerNames = ["Polegar", "Indicador", "Médio", "Anular", "Mindinho"];

        fingers.forEach((finger, i) => {
          const x = 150 + i * 130;
          const color = FINGER_COLORS[finger as keyof typeof FINGER_COLORS];

          // Linha vertical da pista
          this.add.rectangle(x, GAME_HEIGHT / 2, 2, GAME_HEIGHT, 0x444444);

          // Indicador de pressão
          const pressIndicator = this.add.rectangle(x, GAME_HEIGHT / 2, 110, GAME_HEIGHT, color, 0);
          pressIndicator.setStrokeStyle(4, color, 0);
          this.pressIndicators.push(pressIndicator);

          // Área de alvo
          const targetLine = this.add.rectangle(x, TARGET_Y, NOTE_WIDTH, NOTE_HEIGHT, color, 0.3);
          targetLine.setStrokeStyle(3, color);
          this.targetLines.push(targetLine);

          // Label do dedo
          const label = this.add.text(x, TARGET_Y + 40, fingerNames[i], {
            fontSize: "14px",
            color: "#fff",
          }).setOrigin(0.5);
          this.fingerLabels.push(label);

          // Área clicável para mouse (cobre toda a lane)
          const clickArea = this.add.rectangle(x, GAME_HEIGHT / 2, 110, GAME_HEIGHT, 0xffffff, 0);
          clickArea.setInteractive({ useHandCursor: true });
          clickArea.setData("finger", finger);
          clickArea.setData("laneIndex", i);

          // Efeito hover
          clickArea.on("pointerover", () => {
            pressIndicator.setStrokeStyle(4, color, 0.4);
          });

          clickArea.on("pointerout", () => {
            // Só remove o stroke se não estiver sendo pressionado
            if (pressIndicator.alpha < 0.1) {
              pressIndicator.setStrokeStyle(4, color, 0);
            }
          });

          // Clique do mouse
          clickArea.on("pointerdown", () => {
            this.handleFingerPress(finger);

            // Feedback visual de clique
            pressIndicator.setAlpha(0.5);
            pressIndicator.setStrokeStyle(4, color, 0.8);

            // Remove o feedback após um tempo
            this.time.delayedCall(150, () => {
              pressIndicator.setAlpha(0);
              pressIndicator.setStrokeStyle(4, color, 0);
            });
          });

          this.clickAreas.push(clickArea);
        });

        // UI - Score e Combo
        this.scoreText = this.add.text(20, 20, "Score: 0", {
          fontSize: "24px",
          color: "#fff",
          fontStyle: "bold",
        });

        this.comboText = this.add.text(20, 50, "Combo: 0", {
          fontSize: "20px",
          color: "#FFE66D",
        });

        // Feedback text
        this.feedbackText = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 100, "", {
          fontSize: "48px",
          color: "#4ECDC4",
          fontStyle: "bold",
        }).setOrigin(0.5).setAlpha(0);

        // Timer
        const timeText = this.add.text(GAME_WIDTH - 20, 20, "Time: 60", {
          fontSize: "24px",
          color: "#fff",
        }).setOrigin(1, 0);

        this.time.addEvent({
          delay: 1000,
          callback: () => {
            const remaining = Math.ceil((this.gameDuration - this.gameTime) / 1000);
            timeText.setText(`Time: ${remaining}`);
          },
          loop: true,
        });

        // Bluetooth sensor integration
        bluetoothService.onSensorUpdate((data) => {
          this.sensorData = data;
          this.checkFingerPresses();
        });

        // Teclado 1-5 para teste
        this.input.keyboard?.on("keydown", (event: KeyboardEvent) => {
          const fingerMap: Record<string, string> = {
            "1": "polegar",
            "2": "indicador",
            "3": "medio",
            "4": "anular",
            "5": "mindinho",
          };
          const finger = fingerMap[event.key];
          if (finger) {
            this.handleFingerPress(finger);
          }
        });
      }

      update(_time: number, delta: number) {
        this.gameTime += delta;

        // Verificar fim do jogo
        if (this.gameTime >= this.gameDuration) {
          this.endGame();
          return;
        }

        // Spawnar novas notas
        this.noteSpawnTimer += delta;
        if (this.noteSpawnTimer >= spawnInterval) {
          this.spawnRandomNote();
          this.noteSpawnTimer = 0;
        }

        // Atualizar notas existentes
        for (let i = this.notes.length - 1; i >= 0; i--) {
          const note = this.notes[i];
          note.update();

          // Remover notas que saíram da tela (miss)
          if (note.sprite.y > GAME_HEIGHT + 50 && !note.hit) {
            this.handleMiss(note);
            note.destroy();
            this.notes.splice(i, 1);
          }
        }
      }

      spawnRandomNote() {
        const fingers = ["polegar", "indicador", "medio", "anular", "mindinho"];
        const randomFinger = fingers[Math.floor(Math.random() * fingers.length)];
        const lane = fingers.indexOf(randomFinger);
        const color = FINGER_COLORS[randomFinger as keyof typeof FINGER_COLORS];

        const note = new Note(this, lane, randomFinger, color, noteSpeed);
        this.notes.push(note);
      }

      checkFingerPresses() {
        if (!this.sensorData) return;

        const fingers = ["polegar", "indicador", "medio", "anular", "mindinho"];
        const currentPressedFingers = new Set<string>();

        fingers.forEach((finger, i) => {
          const value = this.sensorData![finger as keyof SensorData];
          const isPressed = typeof value === "number" && value >= this.pressThreshold;

          if (isPressed) {
            currentPressedFingers.add(finger);
          }

          // Atualizar indicador visual
          const pressIndicator = this.pressIndicators[i];
          if (pressIndicator) {
            const intensity = typeof value === "number" ? Math.min(value / 100, 1) * 0.6 : 0;
            const color = FINGER_COLORS[finger as keyof typeof FINGER_COLORS];

            pressIndicator.setAlpha(isPressed ? intensity : 0);

            if (isPressed) {
              pressIndicator.setStrokeStyle(4, color, 0.8);
            } else {
              pressIndicator.setStrokeStyle(4, color, 0);
            }
          }
        });

        // Detectar dedos recém pressionados
        currentPressedFingers.forEach((finger) => {
          if (!this.lastPressedFingers.has(finger)) {
            this.handleFingerPress(finger);
          }
        });

        this.lastPressedFingers = currentPressedFingers;
      }

      handleFingerPress(finger: string) {
        let closestNote: Note | null = null;
        let closestDistance = Infinity;

        for (const note of this.notes) {
          if (note.finger === finger && !note.hit && note.isInHitZone()) {
            const distance = Math.abs(note.sprite.y - TARGET_Y);
            if (distance < closestDistance) {
              closestDistance = distance;
              closestNote = note;
            }
          }
        }

        if (closestNote) {
          this.handleHit(closestNote);
        }
      }

      handleHit(note: Note) {
        note.hit = true;

        const isPerfect = note.isPerfectHit();
        const points = isPerfect ? 100 : 50;

        this.score += points * (1 + this.combo * 0.1);
        this.combo++;
        this.hits++;

        if (this.combo > this.maxCombo) {
          this.maxCombo = this.combo;
        }

        // Feedback visual
        this.showFeedback(isPerfect ? "PERFECT!" : "GOOD!", isPerfect ? "#4ECDC4" : "#FFE66D");

        const lane = note.lane;
        const x = 150 + lane * 130;
        const color = FINGER_COLORS[note.finger as keyof typeof FINGER_COLORS];

        // Efeito de acerto
        const hitCircle = this.add.circle(x, TARGET_Y, 10, color, 0.8);
        this.tweens.add({
          targets: hitCircle,
          radius: isPerfect ? 80 : 60,
          alpha: 0,
          duration: isPerfect ? 400 : 300,
          ease: "Power2",
          onComplete: () => hitCircle.destroy(),
        });

        // Atualizar UI
        if (this.scoreText) {
          this.scoreText.setText(`Score: ${Math.round(this.score)}`);
        }
        if (this.comboText) {
          this.comboText.setText(`Combo: ${this.combo}x`);
        }

        // Notificar componente pai
        if (onScoreChange) {
          onScoreChange(Math.round(this.score));
        }
        if (onStatsUpdate) {
          onStatsUpdate({
            score: Math.round(this.score),
            hits: this.hits,
            misses: this.misses,
          });
        }

        // Remover nota
        note.destroy();
        const index = this.notes.indexOf(note);
        if (index > -1) {
          this.notes.splice(index, 1);
        }
      }

      handleMiss(note: Note) {
        this.combo = 0;
        this.misses++;

        this.showFeedback("MISS!", "#FF6B6B");

        if (this.comboText) {
          this.comboText.setText("Combo: 0x");
        }

        // Notificar componente pai sobre o miss
        if (onStatsUpdate) {
          onStatsUpdate({
            score: Math.round(this.score),
            hits: this.hits,
            misses: this.misses,
          });
        }
      }

      showFeedback(text: string, color: string) {
        if (!this.feedbackText) return;

        this.feedbackText.setText(text);
        this.feedbackText.setColor(color);
        this.feedbackText.setAlpha(1);

        this.tweens.add({
          targets: this.feedbackText,
          alpha: 0,
          y: this.feedbackText.y - 30,
          duration: 800,
          ease: "Power2",
          onComplete: () => {
            if (this.feedbackText) {
              this.feedbackText.y = GAME_HEIGHT / 2 - 100;
            }
          },
        });
      }

      endGame() {
        const stats: GameStats = {
          score: Math.round(this.score),
          maxCombo: this.maxCombo,
          hits: this.hits,
          misses: this.misses,
          accuracy: this.hits + this.misses > 0
            ? Math.round((this.hits / (this.hits + this.misses)) * 100)
            : 0,
        };

        // Parar o jogo
        this.scene.pause();

        console.log("🎮 Jogo finalizado!", stats);

        // Mostrar estatísticas na tela
        const overlay = this.add.rectangle(
          GAME_WIDTH / 2,
          GAME_HEIGHT / 2,
          GAME_WIDTH,
          GAME_HEIGHT,
          0x000000,
          0.8
        );

        this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 100, "JOGO FINALIZADO!", {
          fontSize: "48px",
          color: "#fff",
          fontStyle: "bold",
        }).setOrigin(0.5);

        this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 20, `Score: ${stats.score}`, {
          fontSize: "32px",
          color: "#4ECDC4",
        }).setOrigin(0.5);

        this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 20, `Precisão: ${stats.accuracy}%`, {
          fontSize: "24px",
          color: "#FFE66D",
        }).setOrigin(0.5);

        this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 50, `Combo Máximo: ${stats.maxCombo}x`, {
          fontSize: "24px",
          color: "#95e1d3",
        }).setOrigin(0.5);
      }
    }

    const game = new Phaser.Game({
      type: Phaser.CANVAS,
      width: GAME_WIDTH,
      height: GAME_HEIGHT,
      parent: containerRef.current,
      backgroundColor: "#1a1a1a",
      scene: GameScene,
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
      render: {
        pixelArt: false,
        antialias: true,
      },
    });

    return () => {
      game.destroy(true);
    };
  }, [difficulty, speedMultiplier, runKey, gloveThreshold]);

  return (
    <div
      ref={containerRef}
      style={{
        width: "100%",
        height: `${GAME_HEIGHT}px`,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    />
  );
}
