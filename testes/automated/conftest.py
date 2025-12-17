import sys
from contextlib import contextmanager
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parents[2]
SRC_ROOT = PROJECT_ROOT / "src"
TEST_DIR = PROJECT_ROOT / "testes"

LEXICO_DIR = SRC_ROOT / "compilador" / "analisador-lexico"
SINTATICO_DIR = SRC_ROOT / "compilador" / "analisador-sintatico"
SEMANTICO_DIR = SRC_ROOT / "compilador" / "analisador-semantico"
GERADOR_DIR = SRC_ROOT / "compilador" / "gerador-codigo"


def _limpar_cache_modulos():
    """Remove módulos com nomes compartilhados entre fases do compilador."""
    for nome in (
        "ClassesAuxiliares",
        "AnalisadorLexico",
        "AnalisadorSintatico",
        "AnalisadorSemantico",
        "GeradorCodigo",
    ):
        sys.modules.pop(nome, None)


@contextmanager
def _escopo_modulos(diretorio):
    """Contexto que prioriza um diretório no sys.path e limpa módulos comuns."""
    caminho = str(diretorio)
    original_path = list(sys.path)
    _limpar_cache_modulos()
    sys.path.insert(0, caminho)
    try:
        yield
    finally:
        _limpar_cache_modulos()
        sys.path[:] = original_path


def analisar_lexico(caminho_arquivo: Path):
    with _escopo_modulos(LEXICO_DIR):
        from AnalisadorLexico import AnalisadorLexico  # type: ignore

        codigo = caminho_arquivo.read_text(encoding="utf-8")
        lexer = AnalisadorLexico(codigo, nomeArquivo=str(caminho_arquivo))
        return lexer.getTokens()


def analisar_sintatico(tokens):
    with _escopo_modulos(SINTATICO_DIR):
        from AnalisadorSintatico import AnalisadorSintatico  # type: ignore

        parser = AnalisadorSintatico(tokens)
        return parser.programa()


def analisar_semantico(arvore):
    with _escopo_modulos(SEMANTICO_DIR):
        from AnalisadorSemantico import AnalisadorSemantico  # type: ignore

        sem = AnalisadorSemantico(arvore)
        sem.analisar()
        return sem.getTabela()


def gerar_codigo(arvore):
    with _escopo_modulos(GERADOR_DIR):
        from GeradorCodigo import GeradorCodigo  # type: ignore

        gerador = GeradorCodigo(arvore)
        return gerador.gerar()


def caminho_fixture(nome: str) -> Path:
    return TEST_DIR / nome


def obter_excecoes():
    with _escopo_modulos(LEXICO_DIR):
        from ClassesAuxiliares import LexicalException  # type: ignore
    with _escopo_modulos(SINTATICO_DIR):
        from ClassesAuxiliares import SyntaxException  # type: ignore
    with _escopo_modulos(SEMANTICO_DIR):
        from ClassesAuxiliares import SemanticException  # type: ignore
    return LexicalException, SyntaxException, SemanticException


# Fixtures do pytest ---------------------------------------------------------
import pytest


@pytest.fixture(scope="session")
def fixtures_dir() -> Path:
    return TEST_DIR


@pytest.fixture(scope="session")
def caminho_teste():
    return caminho_fixture


@pytest.fixture(scope="session")
def excecoes():
    return obter_excecoes()


@pytest.fixture
def rodar_lexico():
    return analisar_lexico


@pytest.fixture
def rodar_sintatico():
    return analisar_sintatico


@pytest.fixture
def rodar_semantico():
    return analisar_semantico


@pytest.fixture
def rodar_gerador():
    return gerar_codigo


@pytest.fixture
def rodar_pipeline():
    def _rodar(caminho: Path):
        tokens = analisar_lexico(caminho)
        arvore = analisar_sintatico(tokens)
        tabela = analisar_semantico(arvore)
        codigo_js = gerar_codigo(arvore)
        return tokens, arvore, tabela, codigo_js

    return _rodar
