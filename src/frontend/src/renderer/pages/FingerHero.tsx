import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import Alert from "@mui/material/Alert";
import AlertTitle from "@mui/material/AlertTitle";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import MusicNoteIcon from "@mui/icons-material/MusicNote";
import BluetoothIcon from "@mui/icons-material/Bluetooth";
import Phaser from "phaser";
import { bluetoothService, SensorData } from "../services/bluetooth";
import BluetoothComponent from "../components/BluetoothComponent";

// Configurações do jogo
const GAME_WIDTH = 800;
const GAME_HEIGHT = 600;
const NOTE_WIDTH = 60;
const NOTE_HEIGHT = 20;
const TARGET_Y = 500;
const NOTE_SPEED_EASY = 150;
const NOTE_SPEED_MEDIUM = 250;
const NOTE_SPEED_HARD = 350;

// Cores dos dedos
const FINGER_COLORS = {
  polegar: 0xff6b6b,    // Vermelho
  indicador: 0x4ecdc4,  // Azul turquesa
  medio: 0xffe66d,      // Amarelo
  anular: 0x95e1d3,     // Verde claro
  mindinho: 0xa29bfe,   // Roxo
};

interface FingerHeroProps {
  difficulty?: "easy" | "medium" | "hard";
}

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

// Cena principal do jogo Phaser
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
  private pressIndicators: Phaser.GameObjects.Rectangle[] = []; // Indicadores de pressão nas lanes
  private sensorData: SensorData | null = null;
  private pressThreshold: number = 40; // 40% de força para considerar pressionado
  private lastPressedFingers: Set<string> = new Set();
  private noteSpawnTimer: number = 0;
  private noteSpawnInterval: number = 1000; // 1 segundo entre notas
  private gameTime: number = 0;
  private gameDuration: number = 60000; // 60 segundos
  private difficulty: "easy" | "medium" | "hard" = "medium";
  private noteSpeed: number = NOTE_SPEED_MEDIUM;
  private onGameEnd?: (stats: GameStats) => void;

  constructor() {
    super({ key: "GameScene" });
  }

  init(data: { difficulty: string; onGameEnd: (stats: GameStats) => void }) {
    console.log("🎯 [GameScene] init() chamado com data:", data);
    this.difficulty = data.difficulty as "easy" | "medium" | "hard";
    this.onGameEnd = data.onGameEnd;

    // Define velocidade baseada na dificuldade
    switch (this.difficulty) {
      case "easy":
        this.noteSpeed = NOTE_SPEED_EASY;
        this.noteSpawnInterval = 1500;
        break;
      case "medium":
        this.noteSpeed = NOTE_SPEED_MEDIUM;
        this.noteSpawnInterval = 1000;
        break;
      case "hard":
        this.noteSpeed = NOTE_SPEED_HARD;
        this.noteSpawnInterval = 700;
        break;
    }
    console.log(`🎯 [GameScene] Dificuldade configurada: ${this.difficulty}, Speed: ${this.noteSpeed}, Interval: ${this.noteSpawnInterval}`);
  }

  create() {
    console.log("🎨 [GameScene] create() - Criando elementos visuais...");

    // Título
    this.add.text(GAME_WIDTH / 2, 30, "FINGER HERO", {
      fontSize: "32px",
      color: "#fff",
      fontStyle: "bold",
    }).setOrigin(0.5);

    // Desenhar as 5 pistas (lanes) para cada dedo
    const fingers = ["polegar", "indicador", "medio", "anular", "mindinho"];
    const fingerNames = ["Polegar", "Indicador", "Médio", "Anular", "Mindinho"];

    fingers.forEach((finger, i) => {
      const x = 150 + i * 130;
      const color = FINGER_COLORS[finger as keyof typeof FINGER_COLORS];

      // Linha vertical da pista
      this.add.rectangle(x, GAME_HEIGHT / 2, 2, GAME_HEIGHT, 0x444444);

      // Indicador de pressão MAIOR e mais visível (110px de largura)
      const pressIndicator = this.add.rectangle(x, GAME_HEIGHT / 2, 110, GAME_HEIGHT, color, 0);
      pressIndicator.setStrokeStyle(4, color, 0); // Borda que vai aparecer quando pressionado
      this.pressIndicators.push(pressIndicator);

      // Área de alvo (onde o jogador deve pressionar)
      const targetLine = this.add.rectangle(x, TARGET_Y, NOTE_WIDTH, NOTE_HEIGHT, color, 0.3);
      targetLine.setStrokeStyle(3, color);
      this.targetLines.push(targetLine);

      // Label do dedo
      const label = this.add.text(x, TARGET_Y + 40, fingerNames[i], {
        fontSize: "14px",
        color: "#fff",
      }).setOrigin(0.5);
      this.fingerLabels.push(label);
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

    // Feedback text (PERFECT! / GOOD! / MISS!)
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

    // Atualizar timer
    this.time.addEvent({
      delay: 1000,
      callback: () => {
        const remaining = Math.ceil((this.gameDuration - this.gameTime) / 1000);
        timeText.setText(`Time: ${remaining}`);
      },
      loop: true,
    });

    // Registrar callback de sensor Bluetooth
    bluetoothService.onSensorUpdate((data) => {
      this.sensorData = data;
      this.checkFingerPresses();
    });

    console.log("✓ [GameScene] create() finalizado - Finger Hero iniciado!");
    console.log("🎮 [GameScene] Canvas size:", this.scale.width, "x", this.scale.height);
    console.log("🎮 [GameScene] Camera bounds:", this.cameras.main.getBounds());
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
    if (this.noteSpawnTimer >= this.noteSpawnInterval) {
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

    const note = new Note(this, lane, randomFinger, color, this.noteSpeed);
    this.notes.push(note);
  }

  checkFingerPresses() {
    if (!this.sensorData) return;

    const fingers = ["polegar", "indicador", "medio", "anular", "mindinho"];
    const currentPressedFingers = new Set<string>();

    // Detectar quais dedos estão pressionados AGORA e atualizar indicadores visuais
    fingers.forEach((finger, i) => {
      const value = this.sensorData![finger as keyof SensorData];
      const isPressed = typeof value === "number" && value >= this.pressThreshold;

      if (isPressed) {
        currentPressedFingers.add(finger);
      }

      // Atualizar indicador visual da lane
      const pressIndicator = this.pressIndicators[i];
      if (pressIndicator) {
        // Calcular intensidade baseado na força de pressão (0-100 -> 0-0.6 para ficar BEM VISÍVEL)
        const intensity = typeof value === "number" ? Math.min(value / 100, 1) * 0.6 : 0;
        const color = FINGER_COLORS[finger as keyof typeof FINGER_COLORS];

        // Atualizar alpha e borda
        pressIndicator.setAlpha(isPressed ? intensity : 0);

        // Ativar borda brilhante quando pressionado
        if (isPressed) {
          pressIndicator.setStrokeStyle(4, color, 0.8);
        } else {
          pressIndicator.setStrokeStyle(4, color, 0);
        }

        // Se pressionado, fazer pulsar FORTE
        if (isPressed && !this.lastPressedFingers.has(finger)) {
          this.tweens.add({
            targets: pressIndicator,
            alpha: { from: 0.9, to: intensity },
            scaleX: { from: 1.3, to: 1 },
            duration: 200,
            ease: "Bounce.easeOut",
          });

          // Flash rápido no alvo
          const targetLine = this.targetLines[i];
          if (targetLine) {
            this.tweens.add({
              targets: targetLine,
              alpha: { from: 1, to: 0.3 },
              scaleX: { from: 1.5, to: 1 },
              scaleY: { from: 1.5, to: 1 },
              duration: 200,
              ease: "Elastic.easeOut",
            });
          }

          // Label do dedo pulsa também
          const label = this.fingerLabels[i];
          if (label) {
            this.tweens.add({
              targets: label,
              scaleX: { from: 1.3, to: 1 },
              scaleY: { from: 1.3, to: 1 },
              duration: 200,
              ease: "Bounce.easeOut",
            });
          }
        }
      }
    });

    // Detectar dedos que ACABARAM DE SER PRESSIONADOS (transição)
    currentPressedFingers.forEach((finger) => {
      if (!this.lastPressedFingers.has(finger)) {
        // Dedo foi pressionado agora!
        this.handleFingerPress(finger);
      }
    });

    this.lastPressedFingers = currentPressedFingers;
  }

  handleFingerPress(finger: string) {
    console.log(` Dedo pressionado: ${finger}`);

    // Buscar a nota mais próxima da zona de acerto para este dedo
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

    // 1. Círculo expandindo no ponto de acerto
    const hitCircle = this.add.circle(x, TARGET_Y, 10, color, 0.8);
    this.tweens.add({
      targets: hitCircle,
      radius: isPerfect ? 80 : 60,
      alpha: 0,
      duration: isPerfect ? 400 : 300,
      ease: "Power2",
      onComplete: () => hitCircle.destroy(),
    });

    // 2. Flash intenso na linha alvo
    const target = this.targetLines[lane];
    this.tweens.add({
      targets: target,
      alpha: { from: 1, to: 0.3 },
      scaleX: { from: 1.5, to: 1 },
      scaleY: { from: 1.5, to: 1 },
      duration: 200,
      ease: "Bounce.easeOut",
    });

    // 3. Partículas coloridas (estrelinhas)
    for (let i = 0; i < (isPerfect ? 8 : 4); i++) {
      const angle = (Math.PI * 2 * i) / (isPerfect ? 8 : 4);
      const distance = isPerfect ? 60 : 40;
      const particle = this.add.circle(x, TARGET_Y, 4, color, 1);

      this.tweens.add({
        targets: particle,
        x: x + Math.cos(angle) * distance,
        y: TARGET_Y + Math.sin(angle) * distance,
        alpha: 0,
        radius: 0,
        duration: 400,
        ease: "Power2",
        onComplete: () => particle.destroy(),
      });
    }

    // 4. Shake leve de celebração (apenas para PERFECT)
    if (isPerfect) {
      this.cameras.main.shake(100, 0.003);
    }

    // Som de acerto (placeholder - adicionar audio posteriormente)
    console.log(`✓ HIT! ${isPerfect ? "PERFECT" : "GOOD"} - Score: ${Math.round(this.score)} Combo: ${this.combo}x`);

    // Atualizar UI
    if (this.scoreText) {
      this.scoreText.setText(`Score: ${Math.round(this.score)}`);
    }
    if (this.comboText) {
      this.comboText.setText(`Combo: ${this.combo}x`);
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

    this.showFeedback("MISS! ✗", "#FF6B6B");

    const lane = note.lane;
    const x = 150 + lane * 130;

    // 1. X vermelho gigante na lane
    const graphics = this.add.graphics();
    graphics.lineStyle(8, 0xff6b6b, 1);

    // Desenhar X
    const size = 50;
    graphics.beginPath();
    graphics.moveTo(x - size, TARGET_Y - size);
    graphics.lineTo(x + size, TARGET_Y + size);
    graphics.moveTo(x + size, TARGET_Y - size);
    graphics.lineTo(x - size, TARGET_Y + size);
    graphics.strokePath();

    // Animar X
    this.tweens.add({
      targets: graphics,
      alpha: 0,
      scaleX: 2,
      scaleY: 2,
      duration: 600,
      ease: "Power2",
      onComplete: () => graphics.destroy(),
    });

    // 2. Flash vermelho na tela toda
    const flashOverlay = this.add.rectangle(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      GAME_WIDTH,
      GAME_HEIGHT,
      0xff6b6b,
      0.3
    );
    this.tweens.add({
      targets: flashOverlay,
      alpha: 0,
      duration: 300,
      ease: "Power2",
      onComplete: () => flashOverlay.destroy(),
    });

    // 3. Shake forte da câmera
    this.cameras.main.shake(200, 0.01);

    // 4. Linha alvo pisca vermelho
    const target = this.targetLines[lane];
    const originalColor = FINGER_COLORS[note.finger as keyof typeof FINGER_COLORS];

    this.tweens.add({
      targets: target,
      alpha: { from: 0.8, to: 0.3 },
      duration: 150,
      yoyo: true,
      repeat: 2,
      onStart: () => {
        target.setFillStyle(0xff6b6b, 0.5);
      },
      onComplete: () => {
        target.setFillStyle(originalColor, 0.3);
      },
    });

    if (this.comboText) {
      this.comboText.setText("Combo: 0x");

      // Animar texto do combo caindo
      this.tweens.add({
        targets: this.comboText,
        y: this.comboText.y + 10,
        alpha: 0.5,
        duration: 200,
        yoyo: true,
        ease: "Bounce.easeOut",
      });
    }

    console.log(`✗ MISS - Combo perdido`);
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
    console.log("Jogo finalizado!");

    const stats: GameStats = {
      score: Math.round(this.score),
      maxCombo: this.maxCombo,
      hits: this.hits,
      misses: this.misses,
      accuracy: this.hits + this.misses > 0
        ? Math.round((this.hits / (this.hits + this.misses)) * 100)
        : 0,
      difficulty: this.difficulty,
    };

    // Parar o jogo
    this.scene.pause();

    // Callback para React
    if (this.onGameEnd) {
      this.onGameEnd(stats);
    }
  }
}

interface GameStats {
  score: number;
  maxCombo: number;
  hits: number;
  misses: number;
  accuracy: number;
  difficulty: string;
}

export default function FingerHero({ difficulty: propDifficulty = "medium" }: FingerHeroProps) {
  const navigate = useNavigate();
  const { id } = useParams(); // ID do paciente (opcional)
  const searchParams = new URLSearchParams(window.location.search);
  const queryDifficulty = searchParams.get("difficulty") as "easy" | "medium" | "hard" | null;
  const difficulty = queryDifficulty || propDifficulty;

  const gameRef = useRef<Phaser.Game | null>(null);
  const [gameEnded, setGameEnded] = useState(false);
  const [gameStats, setGameStats] = useState<GameStats | null>(null);
  const [isBluetoothConnected, setIsBluetoothConnected] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const [pressedFingers, setPressedFingers] = useState<Set<string>>(new Set());

  useEffect(() => {
    // Verificar conexão Bluetooth real
    const checkBluetooth = () => {
      const connected = bluetoothService.isConnected();
      setIsBluetoothConnected(connected);

      if (!connected) {
        console.log("⚠️ Luva Bluetooth não conectada - modo simulado disponível");
      } else {
        console.log("✓ Luva Bluetooth conectada!");
      }
    };
    checkBluetooth();

    // Verificar periodicamente (a cada 2 segundos)
    const interval = setInterval(checkBluetooth, 2000);

    return () => clearInterval(interval);
  }, []);

  // Listener para atualizar indicadores visuais dos dedos
  useEffect(() => {
    const pressThreshold = 40; // 40% de força

    const updateFingerIndicators = (data: SensorData) => {
      const fingers = ["polegar", "indicador", "medio", "anular", "mindinho"];
      const currentPressed = new Set<string>();

      fingers.forEach((finger) => {
        const value = data[finger as keyof SensorData];
        if (typeof value === "number" && value >= pressThreshold) {
          currentPressed.add(finger);
        }
      });

      setPressedFingers(currentPressed);
    };

    bluetoothService.onSensorUpdate(updateFingerIndicators);

    return () => {
      // Limpar listener se necessário
    };
  }, []);

  // Inicializar jogo quando clicar em "Iniciar Jogo"
  const startGame = () => {
    console.log("🎮 [DEBUG] Iniciando jogo...");

    if (gameRef.current) {
      console.log("🎮 [DEBUG] Destruindo jogo anterior");
      gameRef.current.destroy(true);
    }

    // Definir gameStarted ANTES de criar o jogo para garantir que o container existe no DOM
    setGameStarted(true);

    // Esperar o próximo ciclo de renderização para garantir que o DOM foi atualizado
    setTimeout(() => {
      // Verificar se o container existe
      const container = document.getElementById("phaser-game");
      if (!container) {
        console.error("❌ [DEBUG] Container #phaser-game não encontrado no DOM!");
        return;
      }

      console.log("✓ [DEBUG] Container encontrado:", container);
      container.innerHTML = "";

      // Configuração do Phaser
      const config: Phaser.Types.Core.GameConfig = {
        type: Phaser.CANVAS,
        width: GAME_WIDTH,
        height: GAME_HEIGHT,
        parent: "phaser-game",
        backgroundColor: "#1a1a1a",
        scene: GameScene,
        scale: {
          mode: Phaser.Scale.NONE,
          autoCenter: Phaser.Scale.NO_CENTER,
        },
        render: {
          pixelArt: false,
          antialias: true,
        },
      };

      console.log("🎮 [DEBUG] Criando instância do Phaser com config:", config);

      // Criar instância do jogo
      try {
        gameRef.current = new Phaser.Game(config);
        console.log("✓ [DEBUG] Phaser.Game criado:", gameRef.current);

        // Passar dados iniciais e callback
        gameRef.current.scene.start("GameScene", {
          difficulty,
          onGameEnd: (stats: GameStats) => {
            console.log("📊 [DEBUG] Jogo finalizado com stats:", stats);
            setGameStats(stats);
            setGameEnded(true);
            setGameStarted(false);
          },
        });

        console.log("✓ [DEBUG] Cena GameScene iniciada com dificuldade:", difficulty);
      } catch (error) {
        console.error("❌ [DEBUG] Erro ao criar Phaser.Game:", error);
      }
    }, 100);
  };

  // Cleanup ao desmontar
  useEffect(() => {
    return () => {
      if (gameRef.current) {
        gameRef.current.destroy(true);
        gameRef.current = null;
      }
    };
  }, []);

  // Adicionar estilo global para o canvas do Phaser
  useEffect(() => {
    const style = document.createElement("style");
    style.textContent = `
      #phaser-game {
        line-height: 0 !important;
      }
      #phaser-game canvas {
        display: block !important;
        width: 100% !important;
        height: 100% !important;
        margin: 0 !important;
        padding: 0 !important;
        position: relative !important;
      }
    `;
    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  const handleRestart = () => {
    setGameEnded(false);
    setGameStats(null);
    startGame();
  };

  const getDifficultyColor = () => {
    switch (difficulty) {
      case "easy": return "#4ECDC4";
      case "medium": return "#FFE66D";
      case "hard": return "#FF6B6B";
      default: return "#4ECDC4";
    }
  };

  const getDifficultyLabel = () => {
    switch (difficulty) {
      case "easy": return "Fácil";
      case "medium": return "Médio";
      case "hard": return "Difícil";
      default: return "Médio";
    }
  };

  return (
    <Box sx={{ minHeight: "100vh", backgroundColor: "#FAFAFA", p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 3, pb: 2, borderBottom: "2px solid #E8E8E8" }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2 }}>
          <Button
            variant="text"
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate(id ? `/pacientes/${id}` : "/dashboard")}
            sx={{ color: "#1A535C" }}
          >
            Voltar
          </Button>
        </Box>

        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Box>
            <Typography
              variant="h5"
              sx={{
                fontFamily: "Montserrat, sans-serif",
                fontWeight: 700,
                color: "#1A1A1A",
                mb: 0.5,
              }}
            >
              Finger Hero - Coordenação Fina
            </Typography>
            <Typography
              sx={{
                color: "#666",
                fontFamily: "Roboto, sans-serif",
                fontSize: "14px",
              }}
            >
              Pressione cada dedo quando a barra colorida atingir a zona alvo
            </Typography>
          </Box>

          <Box sx={{ display: "flex", gap: 1 }}>
            <Chip
              label={isBluetoothConnected ? "🔗 Luva Conectada" : "📱 Modo Simulado"}
              sx={{
                backgroundColor: isBluetoothConnected ? "#4ECDC4" : "#FFB515",
                color: "#FFF",
                fontFamily: "Roboto, sans-serif",
                fontWeight: 600,
                fontSize: "12px",
              }}
            />
            <Chip
              label={`Dificuldade: ${getDifficultyLabel()}`}
              sx={{
                backgroundColor: getDifficultyColor(),
                color: "#FFF",
                fontFamily: "Roboto, sans-serif",
                fontWeight: 600,
                fontSize: "14px",
                padding: "8px 16px",
              }}
            />
          </Box>
        </Box>
      </Box>

      {/* Tela de Setup do Bluetooth */}
      {!gameStarted && !gameEnded && (
        <Box
          sx={{
            maxWidth: "1000px",
            mx: "auto",
            display: "flex",
            flexDirection: "column",
            gap: 3,
          }}
        >
          {/* Alert de Informação */}
          <Alert severity={isBluetoothConnected ? "success" : "warning"} icon={<BluetoothIcon />}>
            <AlertTitle sx={{ fontWeight: 600 }}>
              {isBluetoothConnected ? "Luva Bluetooth Conectada!" : "Luva Bluetooth Não Conectada"}
            </AlertTitle>
            {isBluetoothConnected ? (
              "Sua luva está conectada e pronta para uso. Você terá controle preciso dos dedos!"
            ) : (
              "Conecte sua luva Bluetooth para melhor experiência ou jogue no modo simulado."
            )}
          </Alert>

          {/* Componente de Bluetooth */}
          {!isBluetoothConnected && (
            <BluetoothComponent />
          )}

          {/* Botão Iniciar Jogo */}
          <Card sx={{ boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)" }}>
            <CardContent sx={{ p: 4, textAlign: "center" }}>
              <Typography
                variant="h6"
                sx={{
                  fontFamily: "Montserrat, sans-serif",
                  fontWeight: 600,
                  color: "#1A1A1A",
                  mb: 2,
                }}
              >
                Pronto para começar?
              </Typography>

              <Typography
                sx={{
                  color: "#666",
                  fontFamily: "Roboto, sans-serif",
                  fontSize: "14px",
                  mb: 3,
                }}
              >
                {isBluetoothConnected
                  ? "Use a luva conectada para controlar os dedos no jogo."
                  : "O jogo funcionará em modo simulado. Você pode conectar a luva a qualquer momento."}
              </Typography>

              <Button
                variant="contained"
                size="large"
                startIcon={<MusicNoteIcon />}
                onClick={startGame}
                sx={{
                  backgroundColor: getDifficultyColor(),
                  color: "#FFF",
                  fontFamily: "Roboto, sans-serif",
                  fontWeight: 600,
                  fontSize: "18px",
                  padding: "14px 48px",
                  borderRadius: "8px",
                  textTransform: "none",
                  "&:hover": {
                    backgroundColor: getDifficultyColor(),
                    opacity: 0.9,
                  },
                }}
              >
                Iniciar Jogo
              </Button>
            </CardContent>
          </Card>
        </Box>
      )}

      {/* Game Container */}
      {gameStarted && !gameEnded && (
        <Box
          sx={{
            maxWidth: "1000px",
            mx: "auto",
            display: "flex",
            flexDirection: "column",
            gap: 3,
          }}
        >
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Box
              sx={{
                boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
                border: "2px solid #1A535C",
                borderRadius: "12px",
                overflow: "hidden",
                width: `${GAME_WIDTH}px`,
                height: `${GAME_HEIGHT}px`,
                backgroundColor: "#1a1a1a",
                position: "relative",
              }}
            >
              {/* Container do Phaser */}
              <div
                id="phaser-game"
                style={{
                  width: "100%",
                  height: "100%",
                  position: "absolute",
                  top: 0,
                  left: 0,
                }}
              />
            </Box>
          </Box>

          {/* Legenda dos dedos com indicador de pressão */}
          <Box sx={{ display: "flex", justifyContent: "center", gap: 3 }}>
            {[
              { name: "Polegar", key: "polegar", color: "#ff6b6b" },
              { name: "Indicador", key: "indicador", color: "#4ecdc4" },
              { name: "Médio", key: "medio", color: "#ffe66d" },
              { name: "Anular", key: "anular", color: "#95e1d3" },
              { name: "Mindinho", key: "mindinho", color: "#a29bfe" },
            ].map((finger) => {
              const isPressed = pressedFingers.has(finger.key);
              return (
                <Box
                  key={finger.name}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    padding: "8px 12px",
                    borderRadius: "8px",
                    backgroundColor: isPressed ? `${finger.color}20` : "transparent",
                    border: isPressed ? `2px solid ${finger.color}` : "2px solid transparent",
                    transition: "all 0.15s ease",
                    transform: isPressed ? "scale(1.1)" : "scale(1)",
                  }}
                >
                  <Box
                    sx={{
                      width: isPressed ? "28px" : "20px",
                      height: isPressed ? "28px" : "20px",
                      backgroundColor: finger.color,
                      borderRadius: "4px",
                      transition: "all 0.15s ease",
                      boxShadow: isPressed ? `0 0 20px ${finger.color}, 0 0 40px ${finger.color}` : "none",
                    }}
                  />
                  <Typography
                    sx={{
                      fontSize: "14px",
                      color: isPressed ? finger.color : "#666",
                      fontWeight: isPressed ? 700 : 400,
                      transition: "all 0.15s ease",
                    }}
                  >
                    {finger.name}
                  </Typography>
                </Box>
              );
            })}
          </Box>
        </Box>
      )}

      {/* Overlay de resultado */}
      {gameEnded && gameStats && (
        <Box
          sx={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            backgroundColor: "rgba(0, 0, 0, 0.95)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 3,
            zIndex: 2000,
          }}
        >
          <Card
            sx={{
              maxWidth: "600px",
              p: 4,
              textAlign: "center",
              backgroundColor: "#1a1a1a",
              color: "#FFF",
            }}
          >
            <CardContent>
              <MusicNoteIcon sx={{ fontSize: "80px", color: "#4ECDC4", mb: 2 }} />

              <Typography
                sx={{
                  fontSize: "48px",
                  fontWeight: 700,
                  color: "#FFF",
                  fontFamily: "Montserrat, sans-serif",
                  mb: 3,
                }}
              >
                Jogo Finalizado!
              </Typography>

              <Box sx={{ textAlign: "center", color: "#FFF", mb: 4 }}>
                <Typography sx={{ fontSize: "24px", mb: 1 }}>
                  Score: <strong>{gameStats.score}</strong>
                </Typography>
                <Typography sx={{ fontSize: "18px", mb: 1 }}>
                  Precisão: <strong>{gameStats.accuracy}%</strong>
                </Typography>
                <Typography sx={{ fontSize: "18px", mb: 1 }}>
                  Combo Máximo: <strong>{gameStats.maxCombo}x</strong>
                </Typography>
                <Typography sx={{ fontSize: "16px", color: "#AAA" }}>
                  Acertos: {gameStats.hits} | Erros: {gameStats.misses}
                </Typography>
              </Box>

              <Box sx={{ display: "flex", gap: 2, justifyContent: "center" }}>
                <Button
                  variant="contained"
                  onClick={handleRestart}
                  sx={{
                    backgroundColor: "#4ECDC4",
                    color: "#FFF",
                    fontWeight: 600,
                    padding: "12px 32px",
                    fontSize: "16px",
                    "&:hover": { backgroundColor: "#3EBCB4" },
                  }}
                >
                  Jogar Novamente
                </Button>
                <Button
                  variant="outlined"
                  onClick={() => navigate(id ? `/pacientes/${id}` : "/dashboard")}
                  sx={{
                    borderColor: "#FFF",
                    color: "#FFF",
                    fontWeight: 600,
                    padding: "12px 32px",
                    fontSize: "16px",
                    "&:hover": {
                      borderColor: "#4ECDC4",
                      backgroundColor: "rgba(78, 205, 196, 0.1)",
                    },
                  }}
                >
                  Sair
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Box>
      )}

    </Box>
  );
}
