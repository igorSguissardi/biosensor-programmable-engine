import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";
import Chip from "@mui/material/Chip";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Slider from "@mui/material/Slider";
import Switch from "@mui/material/Switch";
import Autocomplete from "@mui/material/Autocomplete";
import TextField from "@mui/material/TextField";
import CircularProgress from "@mui/material/CircularProgress";
import Alert from "@mui/material/Alert";
import Divider from "@mui/material/Divider";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { minigamesCatalog, Minigame } from "../data/minigames";
import { mapBackendMinigames } from "../data/minigameMapper";
import WhackAMoleGame from "../components/WhackAMoleGame";
import FingerHeroGame from "../components/FingerHeroGame";
import { minigamesService, MinigameResult } from "../services/minigamesService";
import { patientsService, Patient } from "../services/patientsService";
import { bluetoothService, SensorData } from "../services/bluetooth";

const ArrowLeftIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
    <path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const TargetIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="12" r="8" stroke="#1A535C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="12" cy="12" r="4" stroke="#1A535C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="12" cy="12" r="1" fill="#1A535C" />
  </svg>
);

const CheckIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
    <path d="M20 6L9 17L4 12" stroke="#4ECDC4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const PlayIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
    <path d="M8 5V19L19 12L8 5Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export default function MinigameDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [catalog, setCatalog] = useState<Minigame[]>(minigamesCatalog);
  const minigame = useMemo(() => catalog.find((item) => item.id === id), [catalog, id]);
  const isMoleGame = minigame?.id === "toupeira-luva";
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const [loadingCatalog, setLoadingCatalog] = useState(false);
  const [catalogLoaded, setCatalogLoaded] = useState(false);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatientId, setSelectedPatientId] = useState<string>("");
  const [loadingPatients, setLoadingPatients] = useState(false);
  const [patientError, setPatientError] = useState<string | null>(null);
  const [history, setHistory] = useState<MinigameResult[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [difficultyPreset, setDifficultyPreset] = useState<"Iniciante" | "Intermediário" | "Avançado">("Iniciante");
  const [speedMultiplier, setSpeedMultiplier] = useState(1);
  const [allowDoubleMole, setAllowDoubleMole] = useState(true);
  const [gloveThreshold, setGloveThreshold] = useState(65);
  const [gloveConnected, setGloveConnected] = useState(bluetoothService.isConnected());
  const [lastGloveSample, setLastGloveSample] = useState<{ finger: string; value: number }[]>([]);
  const [runKey, setRunKey] = useState(0);
  const [currentScore, setCurrentScore] = useState(0);
  const [moleStats, setMoleStats] = useState<{ hits: number; misses: number }>({ hits: 0, misses: 0 });
  const [runStartTs, setRunStartTs] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [targetScore, setTargetScore] = useState<number>(150);
  const [maxDurationSec, setMaxDurationSec] = useState<number>(90);
  const runEndReasonRef = useRef<string | null>(null);
  const triedRegisterRef = useRef<string | null>(null);
  const [syncingMinigame, setSyncingMinigame] = useState(false);

  useEffect(() => {
    let mounted = true;
    setCatalogLoaded(false);
    const loadCatalog = async () => {
      setLoadingCatalog(true);
      try {
        const apiMinigames = await minigamesService.listMinigames();
        if (!mounted) return;
        setCatalog(mapBackendMinigames(apiMinigames, minigamesCatalog));
        setCatalogError(null);
      } catch (err) {
        console.error("Erro ao sincronizar minigames com backend", err);
        if (!mounted) return;
        setCatalogError(err instanceof Error ? err.message : "Não foi possível carregar os minigames do servidor.");
      } finally {
        if (mounted) {
          setLoadingCatalog(false);
          setCatalogLoaded(true);
        }
      }
    };

    loadCatalog();
    return () => {
      mounted = false;
    };
  }, [id]);

  // Se o minigame ainda não tem backendId, tenta registrá-lo no servidor (para evitar 404 ao salvar resultado)
  useEffect(() => {
    const needsSync = minigame && !minigame.backendId;
    if (!needsSync) return;
    if (!catalogLoaded || loadingCatalog) return;
    if (triedRegisterRef.current === minigame.id) return;

    let active = true;
    triedRegisterRef.current = minigame.id;
    setSyncingMinigame(true);

    const syncMinigame = async () => {
      try {
        const created = await minigamesService.createMinigame({
          name: minigame.name,
          description: minigame.description,
          isActive: true,
        });
        if (!active) return;
        setCatalog((prev) =>
          prev.map((item) =>
            item.id === minigame.id ? { ...item, backendId: created.id } : item
          )
        );
        setSaveMessage((prev) => prev ?? "Minigame registrado no servidor.");
      } catch (err) {
        if (!active) return;
        console.error("Erro ao registrar minigame no backend", err);
        setSaveMessage(
          err instanceof Error
            ? `Erro ao registrar minigame: ${err.message}`
            : "Erro ao registrar minigame no servidor."
        );
      } finally {
        if (active) setSyncingMinigame(false);
      }
    };

    syncMinigame();
    return () => {
      active = false;
    };
  }, [catalogLoaded, loadingCatalog, minigame, setCatalog]);

  useEffect(() => {
    let mounted = true;
    const loadPatients = async () => {
      setLoadingPatients(true);
      try {
        const items = await patientsService.listPatients();
        if (!mounted) return;
        setPatients(items);
        if (!selectedPatientId && items.length > 0) {
          setSelectedPatientId(items[0].id);
        }
        setPatientError(null);
      } catch (err) {
        console.error("Erro ao buscar pacientes", err);
        if (!mounted) return;
        setPatientError(err instanceof Error ? err.message : "Não foi possível carregar pacientes.");
      } finally {
        if (mounted) setLoadingPatients(false);
      }
    };
    loadPatients();
    return () => {
      mounted = false;
    };
  }, []);

  const loadHistory = useCallback(async () => {
    if (!selectedPatientId || !minigame?.backendId) {
      setHistory([]);
      return;
    }
    setHistoryLoading(true);
    try {
      const response = await minigamesService.getResults({
        patientId: selectedPatientId,
        minigameId: minigame.backendId,
        pageSize: 5,
      });
      setHistory(response.items);
      setHistoryError(null);
    } catch (err) {
      console.error("Erro ao buscar histórico do minigame", err);
      setHistoryError(err instanceof Error ? err.message : "Não foi possível carregar o histórico deste minigame.");
    } finally {
      setHistoryLoading(false);
    }
  }, [selectedPatientId, minigame?.backendId]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  useEffect(() => {
    const gloveWatcher = (data: SensorData) => {
      setGloveConnected(true);
      setLastGloveSample([
        { finger: "Polegar", value: data.polegar },
        { finger: "Indicador", value: data.indicador },
        { finger: "Médio", value: data.medio },
        { finger: "Anular", value: data.anular },
        { finger: "Mínimo", value: data.mindinho },
      ]);
    };

    bluetoothService.onSensorUpdate(gloveWatcher);
    const connectionPoll = setInterval(() => setGloveConnected(bluetoothService.isConnected()), 4000);

    return () => {
      bluetoothService.offSensorUpdate(gloveWatcher);
      clearInterval(connectionPoll);
    };
  }, []);

  const applyPreset = (preset: "Iniciante" | "Intermediário" | "Avançado") => {
    setDifficultyPreset(preset);
    if (preset === "Iniciante") {
      setSpeedMultiplier(0.9);
      setAllowDoubleMole(false);
    } else if (preset === "Intermediário") {
      setSpeedMultiplier(1.1);
      setAllowDoubleMole(true);
    } else {
      setSpeedMultiplier(1.35);
      setAllowDoubleMole(true);
    }
  };

  const finishGame = useCallback(
    async (options?: { reason?: "manual" | "targetScore" | "timeLimit" }) => {
      if (isSaving) return;

      runEndReasonRef.current = options?.reason ?? "manual";
      setIsPlaying(false);

      const minigameId = minigame?.backendId || minigame?.id;
      if (!minigameId) {
        setSaveMessage("Minigame sem ID válido. Sincronize com o servidor.");
        runEndReasonRef.current = null;
        return;
      }
      if (!selectedPatientId) {
        setSaveMessage("Selecione um paciente para registrar o resultado.");
        runEndReasonRef.current = null;
        return;
      }

      const attempts = moleStats.hits + moleStats.misses;
      const accuracyPct = attempts > 0 ? Math.round((moleStats.hits / attempts) * 100) : undefined;
      const startedAt = runStartTs ?? Date.now();
      const durationSec = Math.max(1, Math.round((Date.now() - startedAt) / 1000));

      setIsSaving(true);
      try {
        await minigamesService.recordResult({
          patientId: selectedPatientId,
          minigameId,
          score: currentScore,
          maxScore: targetScore || undefined,
          accuracyPct,
          durationSec,
          level: difficultyPreset,
          playedAt: new Date().toISOString(),
          metadata: {
            endReason: runEndReasonRef.current,
            hits: moleStats.hits,
            misses: moleStats.misses,
            speedMultiplier,
            allowDoubleMole,
            gloveThreshold,
            gloveConnected,
            targetScore,
            maxDurationSec,
          },
        });
        setSaveMessage("Resultado registrado no histórico do paciente.");
        setIsPlaying(false);
        setRunStartTs(null);
        setRunKey((prev) => Number(prev) + 1);
        loadHistory();
      } catch (err) {
        console.error("Erro ao registrar minigame", err);
        runEndReasonRef.current = null;
        setSaveMessage(err instanceof Error ? err.message : "Erro ao registrar resultado.");
      } finally {
        setIsSaving(false);
        runEndReasonRef.current = null;
      }
    },
    [
      allowDoubleMole,
      currentScore,
      difficultyPreset,
      gloveConnected,
      gloveThreshold,
      isSaving,
      loadHistory,
      maxDurationSec,
      minigame?.backendId,
      moleStats.hits,
      moleStats.misses,
      runStartTs,
      selectedPatientId,
      speedMultiplier,
      targetScore,
    ]
  );

  const handleScoreChange = useCallback(
    (score: number) => {
      setCurrentScore(score);
      if (isPlaying && targetScore > 0 && score >= targetScore) {
        finishGame({ reason: "targetScore" });
      }
    },
    [finishGame, isPlaying, targetScore]
  );

  const handleStatsUpdate = useCallback((stats: { score: number; hits: number; misses: number }) => {
    setMoleStats({ hits: stats.hits, misses: stats.misses });
  }, []);

  const attempts = moleStats.hits + moleStats.misses;
  const accuracyPct = attempts > 0 ? Math.round((moleStats.hits / attempts) * 100) : 0;
  const saveSeverity: "success" | "error" | "info" = saveMessage && saveMessage.toLowerCase().includes("erro") ? "error" : "success";

  const startGame = () => {
    runEndReasonRef.current = null;
    setRunKey((prev) => Number(prev) + 1);
    setCurrentScore(0);
    setMoleStats({ hits: 0, misses: 0 });
    setRunStartTs(Date.now());
    setIsPlaying(true);
    setSaveMessage(null);
  };

  useEffect(() => {
    if (!isPlaying || !runStartTs || !maxDurationSec) return;
    const timeout = setTimeout(() => {
      finishGame({ reason: "timeLimit" });
    }, maxDurationSec * 1000);
    return () => clearTimeout(timeout);
  }, [finishGame, isPlaying, maxDurationSec, runStartTs]);

  const finishManually = () => finishGame({ reason: "manual" });

  const saveDisabled = !selectedPatientId || !minigame?.backendId || isSaving;

  if (!minigame) {
    return (
      <Box sx={{ padding: "32px", backgroundColor: "#F7F7F7", minHeight: "100vh" }}>
        <Button
          variant="text"
          startIcon={<ArrowLeftIcon />}
          onClick={() => navigate("/minigames")}
          sx={{ color: "#1A535C", textTransform: "none", fontWeight: 700 }}
        >
          Voltar para minigames
        </Button>
        <Paper
          elevation={0}
          sx={{
            marginTop: "16px",
            padding: "24px",
            borderRadius: "12px",
            border: "1px solid #E8E8E8",
            boxShadow: "0 2px 8px rgba(0, 0, 0, 0.04)",
          }}
        >
          <Typography variant="h6" sx={{ fontFamily: "Montserrat, sans-serif", color: "#2C3E50", fontWeight: 700 }}>
            Minigame não encontrado
          </Typography>
          <Typography variant="body2" sx={{ fontFamily: "Roboto, sans-serif", color: "#7F8C8D" }}>
            Selecione novamente um minigame na lista para visualizar os detalhes.
          </Typography>
        </Paper>
      </Box>
    );
  }

  return (
    <Box sx={{ padding: "32px", backgroundColor: "#F7F7F7", minHeight: "100vh" }}>
      {/* Header */}
      <Box sx={{ display: "flex", flexDirection: { xs: "column", md: "row" }, alignItems: { xs: "flex-start", md: "center" }, justifyContent: "space-between", gap: "12px", marginBottom: "20px" }}>
        <Button
          variant="text"
          startIcon={<ArrowLeftIcon />}
          onClick={() => navigate("/minigames")}
          sx={{ color: "#1A535C", textTransform: "none", fontWeight: 700 }}
        >
          Voltar para minigames
        </Button>
      </Box>

      {catalogError && (
        <Alert severity="warning" sx={{ marginBottom: "12px", borderRadius: "10px" }}>
          {catalogError}
        </Alert>
      )}

      {patientError && (
        <Alert severity="warning" sx={{ marginBottom: "12px", borderRadius: "10px" }}>
          {patientError}
        </Alert>
      )}

      {saveMessage && (
        <Alert severity={saveSeverity} sx={{ marginBottom: "12px", borderRadius: "10px" }}>
          {saveMessage}
        </Alert>
      )}

      <Paper
        elevation={0}
        sx={{
          padding: "24px",
          borderRadius: "12px",
          border: "1px solid #E8E8E8",
          boxShadow: "0 2px 8px rgba(0, 0, 0, 0.04)",
          marginBottom: "24px",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "8px" }}>
          <Box
            sx={{
              width: 52,
              height: 52,
              borderRadius: "12px",
              backgroundColor: "#E8F5F4",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <TargetIcon />
          </Box>
          <Box>
            <Typography variant="h5" sx={{ fontFamily: "Montserrat, sans-serif", color: "#2C3E50", fontWeight: 700 }}>
              {minigame.name}
            </Typography>
            <Typography variant="body2" sx={{ fontFamily: "Roboto, sans-serif", color: "#7F8C8D" }}>
              Ritmo curto para treinar coordenação.
            </Typography>
          </Box>
        </Box>

        <Stack direction="row" spacing={1} flexWrap="wrap">
          <Chip label={minigame.difficulty} sx={{ backgroundColor: "#E8F5F4", color: "#1A535C", fontWeight: 700, fontFamily: "Roboto, sans-serif" }} />
          <Chip label={minigame.status} sx={{ backgroundColor: "#FFFFFF", border: "1px solid #1A535C", color: "#1A535C", fontWeight: 700, fontFamily: "Roboto, sans-serif" }} />
          <Chip
            label={minigame.backendId ? "Histórico ativo" : "Somente demonstração"}
            sx={{
              backgroundColor: minigame.backendId ? "#E8F5F4" : "#FFE8E0",
              color: minigame.backendId ? "#1A535C" : "#C23400",
              fontWeight: 700,
              fontFamily: "Roboto, sans-serif",
            }}
          />
        </Stack>

        <Typography variant="body1" sx={{ fontFamily: "Roboto, sans-serif", color: "#2C3E50", marginTop: "10px" }}>
          {minigame.description}
        </Typography>
      </Paper>

      <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "20px" }}>
        {/* Área principal do jogo */}
        <Paper
          elevation={0}
          sx={{
            padding: "20px",
            borderRadius: "12px",
            border: "1px solid #E8E8E8",
            boxShadow: "0 2px 8px rgba(0, 0, 0, 0.04)",
            background: "linear-gradient(135deg, #E8F5F4 0%, #F7F9FC 100%)",
            minHeight: minigame?.id === "finger-hero" ? "660px" : "260px",
            display: "flex",
            flexDirection: "column",
            gap: "16px",
            justifyContent: "space-between",
            width: "100%",
            maxWidth: "1100px",
          }}
        >
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: "12px", alignItems: "center" }}>
            <Autocomplete
              size="small"
              options={patients}
              loading={loadingPatients}
              getOptionLabel={(option) => option.fullName}
              value={patients.find((p) => p.id === selectedPatientId) ?? null}
              noOptionsText={loadingPatients ? "Carregando..." : "Nenhum paciente encontrado"}
              onChange={(_, value) => setSelectedPatientId(value?.id ?? "")}
              sx={{ minWidth: 260 }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Paciente"
                  placeholder="Selecione o paciente"
                  InputProps={{
                    ...params.InputProps,
                    endAdornment: (
                      <>
                        {loadingPatients ? <CircularProgress color="inherit" size={16} /> : null}
                        {params.InputProps.endAdornment}
                      </>
                    ),
                  }}
                />
              )}
            />

            <Chip
              label={gloveConnected ? "Luva conectada" : "Luva não conectada"}
              sx={{
                backgroundColor: gloveConnected ? "#E8F5F4" : "#FFE8E0",
                color: gloveConnected ? "#1A535C" : "#C23400",
                fontWeight: 700,
                fontFamily: "Roboto, sans-serif",
              }}
            />

            <Chip
              label={`Precisão: ${accuracyPct}%`}
              sx={{
                backgroundColor: "#FFFFFF",
                border: "1px solid #1A535C",
                color: "#1A535C",
                fontWeight: 700,
                fontFamily: "Roboto, sans-serif",
              }}
            />

            {loadingCatalog && <CircularProgress size={18} sx={{ color: "#1A535C" }} />}
          </Box>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
              gap: "12px",
            }}
          >
            <Box
              sx={{
                padding: "12px",
                borderRadius: "10px",
                border: "1px solid #D7E4E8",
                backgroundColor: "#FFFFFF",
              }}
            >
              <Typography variant="subtitle2" sx={{ fontFamily: "Montserrat, sans-serif", color: "#1A535C", fontWeight: 700, marginBottom: "8px" }}>
                Placar da rodada
              </Typography>
              <Stack direction="row" spacing={2} flexWrap="wrap">
                {[
                  { label: "Pontos", value: currentScore },
                  { label: "Acertos", value: moleStats.hits },
                  { label: "Erros", value: moleStats.misses },
                  { label: "Precisão", value: `${accuracyPct}%` },
                ].map((item) => (
                  <Box key={item.label} sx={{ padding: "8px 10px", borderRadius: "8px", backgroundColor: "#F2F8FA" }}>
                    <Typography variant="caption" sx={{ fontFamily: "Roboto, sans-serif", color: "#51616A" }}>
                      {item.label}
                    </Typography>
                    <Typography variant="subtitle1" sx={{ fontFamily: "Montserrat, sans-serif", color: "#1A535C", fontWeight: 700 }}>
                      {item.value}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            </Box>

            <Box
              sx={{
                padding: "12px",
                borderRadius: "10px",
                border: "1px solid #D7E4E8",
                backgroundColor: "#FFFFFF",
              }}
            >
              <Typography variant="subtitle2" sx={{ fontFamily: "Montserrat, sans-serif", color: "#1A535C", fontWeight: 700, marginBottom: "6px" }}>
                Luva - sensibilidade e última leitura
              </Typography>
              <Slider
                min={40}
                max={90}
                step={1}
                value={gloveThreshold}
                onChange={(_, value) => setGloveThreshold(value as number)}
                valueLabelDisplay="auto"
                sx={{ color: "#1A535C", marginTop: "4px" }}
              />
              <Typography variant="caption" sx={{ fontFamily: "Roboto, sans-serif", color: "#51616A" }}>
                Acima de {gloveThreshold}% conta como toque no dedo.
              </Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ marginTop: "8px" }}>
                {lastGloveSample.length === 0 ? (
                  <Typography variant="body2" sx={{ fontFamily: "Roboto, sans-serif", color: "#51616A" }}>
                    Aguarde leituras da luva ou conecte-se em "Configurações da Luva".
                  </Typography>
                ) : (
                  lastGloveSample.map((sample) => (
                    <Chip
                      key={sample.finger}
                      label={`${sample.finger}: ${sample.value}%`}
                      sx={{ backgroundColor: "#F2F8FA", color: "#1A535C", fontWeight: 700, fontFamily: "Roboto, sans-serif" }}
                    />
                  ))
                )}
              </Stack>
            </Box>
          </Box>

          <Divider />

          <Box>
            <Typography variant="subtitle1" sx={{ fontFamily: "Montserrat, sans-serif", color: "#1A535C", fontWeight: 700 }}>
              Área do minigame
            </Typography>
            <Typography variant="body2" sx={{ fontFamily: "Roboto, sans-serif", color: "#2C3E50", marginTop: "6px" }}>
              {isMoleGame
                ? "Cinco túneis (dedos). As toupeiras sobem e você acerta com o dedo correspondente."
                : "Toque as notas no ritmo da música usando os dedos ou sensores da luva."}
            </Typography>
          </Box>

          {isMoleGame ? (
            <WhackAMoleGame
              fingerLabels={["Polegar", "Indicador", "Médio", "Anular", "Mínimo"]}
              speedMultiplier={speedMultiplier}
              allowDoubleMole={allowDoubleMole}
              gloveThreshold={gloveThreshold}
              runKey={runKey}
              onScoreChange={handleScoreChange}
              onStatsUpdate={handleStatsUpdate}
            />
          ) : minigame?.id === "finger-hero" ? (
            <FingerHeroGame
              difficulty={difficultyPreset === "Iniciante" ? "easy" : difficultyPreset === "Intermediário" ? "medium" : "hard"}
              speedMultiplier={speedMultiplier}
              runKey={runKey}
              gloveThreshold={gloveThreshold}
              onScoreChange={handleScoreChange}
              onStatsUpdate={handleStatsUpdate}
            />
          ) : (
            <Paper
              elevation={0}
              sx={{
                border: "1px dashed #1A535C",
                backgroundColor: "#FFFFFF",
                borderRadius: "12px",
                padding: "16px",
                minHeight: "140px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#1A535C",
                fontFamily: "Montserrat, sans-serif",
                fontWeight: 700,
              }}
            >
              Pré-visualização do minigame
            </Paper>
          )}

          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
            <Typography variant="body2" sx={{ fontFamily: "Roboto, sans-serif", color: "#51616A" }}>
              Pontuação atual: {currentScore} | Acertos {moleStats.hits} | Erros {moleStats.misses}
            </Typography>
            <Box sx={{ display: "flex", gap: "10px" }}>
              <Button
                variant="outlined"
                startIcon={<PlayIcon />}
                onClick={startGame}
                sx={{
                  textTransform: "none",
                  fontWeight: 700,
                  color: "#1A535C",
                  borderColor: "#1A535C",
                  "&:hover": { borderColor: "#1A535C" },
                }}
              >
                Iniciar nova rodada
              </Button>
              <Button
                variant="contained"
                onClick={finishManually}
                disabled={saveDisabled}
                sx={{
                  backgroundColor: "#1A535C",
                  color: "#FFFFFF",
                  textTransform: "none",
                  fontWeight: 700,
                  "&:hover": {
                    backgroundColor: "#215761",
                  },
                }}
              >
                {isSaving ? "Salvando..." : "Salvar resultado"}
              </Button>
            </Box>
          </Box>
        </Paper>

        {/* Cards abaixo do jogo */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" },
            gap: "16px",
            width: "100%",
            maxWidth: "1100px",
          }}
        >
          <Paper
            elevation={0}
            sx={{
              padding: "16px",
              borderRadius: "12px",
              border: "1px solid #E8E8E8",
              boxShadow: "0 2px 8px rgba(0, 0, 0, 0.04)",
            }}
          >
            <Typography variant="subtitle1" sx={{ fontFamily: "Montserrat, sans-serif", color: "#2C3E50", fontWeight: 700, marginBottom: "8px" }}>
              Antes de começar
            </Typography>
            <Stack spacing={1.2}>
              {[
                "Bluetooth e sensores calibrados",
                "Bateria acima de 50%",
                "Paciente confortável e posicionado",
              ].map((item) => (
                <Box key={item} sx={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <CheckIcon />
                  <Typography variant="body2" sx={{ fontFamily: "Roboto, sans-serif", color: "#2C3E50" }}>
                    {item}
                  </Typography>
                </Box>
              ))}
            </Stack>
            <Button
              variant="text"
              size="small"
              onClick={() => navigate("/configuracoes-luva")}
              sx={{ marginTop: "10px", color: "#1A535C", textTransform: "none", fontWeight: 700 }}
            >
              Ajustar conexão da luva
            </Button>
          </Paper>

          {/* Painel de configuração de dificuldade */}
          <Paper
            elevation={0}
            sx={{
              padding: "16px",
              borderRadius: "12px",
              border: "1px solid #E8E8E8",
              boxShadow: "0 2px 8px rgba(0, 0, 0, 0.04)",
            }}
          >
            <Typography variant="subtitle1" sx={{ fontFamily: "Montserrat, sans-serif", color: "#2C3E50", fontWeight: 700, marginBottom: "8px" }}>
              Configurar dificuldade
            </Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ marginBottom: "10px" }}>
              {(["Iniciante", "Intermediário", "Avançado"] as const).map((preset) => (
                <Button
                  key={preset}
                  variant={difficultyPreset === preset ? "contained" : "outlined"}
                  size="small"
                  onClick={() => applyPreset(preset)}
                  sx={{
                    textTransform: "none",
                    fontWeight: 700,
                    backgroundColor: difficultyPreset === preset ? "#1A535C" : undefined,
                    color: difficultyPreset === preset ? "#FFFFFF" : "#1A535C",
                    borderColor: "#1A535C",
                  }}
                >
                  {preset}
                </Button>
              ))}
            </Stack>

            {isMoleGame ? (
              <>
                <Typography variant="body2" sx={{ fontFamily: "Roboto, sans-serif", color: "#51616A", marginBottom: "6px" }}>
                  Velocidade das toupeiras
                </Typography>
                <Slider
                  min={0.7}
                  max={1.6}
                  step={0.05}
                  value={speedMultiplier}
                  onChange={(_, value) => setSpeedMultiplier(value as number)}
                  valueLabelDisplay="auto"
                  sx={{ color: "#1A535C", marginBottom: "8px" }}
                />
                <Typography variant="caption" sx={{ fontFamily: "Roboto, sans-serif", color: "#51616A" }}>
                  Mais alto = mais rápido. Preset atual: {difficultyPreset}
                </Typography>

              <Box sx={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "12px" }}>
                <Switch
                  checked={allowDoubleMole}
                  onChange={(e) => setAllowDoubleMole(e.target.checked)}
                  color="primary"
                  inputProps={{ "aria-label": "Permitir duas toupeiras simultâneas" }}
                />
                <Typography variant="body2" sx={{ fontFamily: "Roboto, sans-serif", color: "#51616A" }}>
                  Permitir duas toupeiras ao mesmo tempo (treinar pinça)
                </Typography>
              </Box>

              <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ marginTop: "14px" }}>
                <TextField
                  label="Meta de pontos"
                  type="number"
                  size="small"
                  value={targetScore}
                  onChange={(e) => setTargetScore(Math.max(10, Number(e.target.value) || 0))}
                  inputProps={{ min: 10, step: 10 }}
                />
                <TextField
                  label="Tempo da rodada (s)"
                  type="number"
                  size="small"
                  value={maxDurationSec}
                  onChange={(e) => setMaxDurationSec(Math.max(15, Number(e.target.value) || 0))}
                  inputProps={{ min: 15, step: 5 }}
                />
              </Stack>
              <Typography variant="caption" sx={{ fontFamily: "Roboto, sans-serif", color: "#51616A", display: "block", marginTop: "4px" }}>
                A rodada termina ao atingir a meta de pontos ou o tempo configurado.
              </Typography>
              </>
            ) : null}
          </Paper>

          <Paper
            elevation={0}
            sx={{
              padding: "16px",
              borderRadius: "12px",
              border: "1px solid #E8E8E8",
              boxShadow: "0 2px 8px rgba(0, 0, 0, 0.04)",
              gridColumn: { xs: "span 1", md: isMoleGame ? "span 1" : "span 2" },
            }}
          >
            <Typography variant="subtitle1" sx={{ fontFamily: "Montserrat, sans-serif", color: "#2C3E50", fontWeight: 700, marginBottom: "8px" }}>
              Histórico do paciente
            </Typography>
            {historyError && (
              <Alert severity="warning" sx={{ marginBottom: "8px", borderRadius: "8px" }}>
                {historyError}
              </Alert>
            )}
            {historyLoading ? (
              <Box sx={{ display: "flex", alignItems: "center", gap: "8px", color: "#1A535C" }}>
                <CircularProgress size={18} sx={{ color: "#1A535C" }} />
                <Typography variant="body2" sx={{ fontFamily: "Roboto, sans-serif" }}>
                  Buscando resultados...
                </Typography>
              </Box>
            ) : history.length === 0 ? (
              <Typography variant="body2" sx={{ fontFamily: "Roboto, sans-serif", color: "#51616A" }}>
                Nenhum registro deste minigame para este paciente.
              </Typography>
            ) : (
              <Stack spacing={1.2}>
                {history.map((result) => (
                  <Box
                    key={result.id}
                    sx={{
                      padding: "10px 12px",
                      borderRadius: "10px",
                      border: "1px solid #E8E8E8",
                      backgroundColor: "#FFFFFF",
                    }}
                  >
                    <Typography variant="subtitle2" sx={{ fontFamily: "Montserrat, sans-serif", color: "#1A535C", fontWeight: 700 }}>
                      Pontos: {result.score} {result.accuracyPct !== null && result.accuracyPct !== undefined ? `• Precisão ${result.accuracyPct}%` : ""}
                    </Typography>
                    <Typography variant="body2" sx={{ fontFamily: "Roboto, sans-serif", color: "#51616A" }}>
                      {new Date(result.playedAt).toLocaleString("pt-BR")} {result.durationSec ? `• ${result.durationSec}s` : ""}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            )}
          </Paper>

          <Paper
            elevation={0}
            sx={{
              padding: "16px",
              borderRadius: "12px",
              border: "1px solid #E8E8E8",
              boxShadow: "0 2px 8px rgba(0, 0, 0, 0.04)",
              gridColumn: { xs: "span 1", md: "span 3" },
            }}
          >
            <Typography variant="subtitle1" sx={{ fontFamily: "Montserrat, sans-serif", color: "#2C3E50", fontWeight: 700, marginBottom: "8px" }}>
              Como jogar
            </Typography>
            <Stack spacing={1.2}>
              {isMoleGame ? (
                <>
                  <Typography variant="body2" sx={{ fontFamily: "Roboto, sans-serif", color: "#51616A" }}>
                    1. Cada túnel = um dedo. Use tecla 1-5 ou aperte o sensor correspondente.
                  </Typography>
                  <Typography variant="body2" sx={{ fontFamily: "Roboto, sans-serif", color: "#51616A" }}>
                    2. Podem surgir duas toupeiras ao mesmo tempo para treinar pinça (ex.: indicador + polegar).
                  </Typography>
                  <Typography variant="body2" sx={{ fontFamily: "Roboto, sans-serif", color: "#51616A" }}>
                    3. Acerte rápido para pontuar; erros tiram alguns pontos.
                  </Typography>
                </>
              ) : (
                <>
                  <Typography variant="body2" sx={{ fontFamily: "Roboto, sans-serif", color: "#51616A" }}>
                    1. Toque as notas que aparecem no ritmo da música para ganhar pontos.
                  </Typography>
                  <Typography variant="body2" sx={{ fontFamily: "Roboto, sans-serif", color: "#51616A" }}>
                    2. Use o mouse (clique nas pistas), teclas 1-5 ou sensores da luva para acertar as notas.
                  </Typography>
                  <Typography variant="body2" sx={{ fontFamily: "Roboto, sans-serif", color: "#51616A" }}>
                    3. Acerte no momento certo: "PERFECT!" (perto da zona alvo) ou "GOOD!" (acerto normal).
                  </Typography>
                  <Typography variant="body2" sx={{ fontFamily: "Roboto, sans-serif", color: "#51616A" }}>
                    4. Mantenha o combo alto para multiplicar sua pontuação!
                  </Typography>
                </>
              )}
            </Stack>
          </Paper>
        </Box>
      </Box>
    </Box>
  );
}
