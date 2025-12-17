import pytest

# Casos de sensores compatíveis com as funções nativas suportadas pelo compilador.
SENSORES = [
    "sensores/luva.to",
    "sensores/copo.to",
    "sensores/dedal.to",
    "sensores/botao.to",
]

APLICACOES = [
    "aplicacoes/exemplo3_loops.to",
]


@pytest.mark.parametrize("arquivo", SENSORES + APLICACOES)
def test_sensores_e_aplicacoes(arquivo, caminho_teste, rodar_pipeline):
    """
    Compila sensores e aplicações suportadas pela linguagem atual.
    """
    tokens, arvore, tabela, codigo_js = rodar_pipeline(caminho_teste(arquivo))
    assert tokens, "Nenhum token gerado"
    assert arvore is not None
    assert isinstance(tabela, dict) and tabela
    assert isinstance(codigo_js, str) and codigo_js.strip()

    print(f"[SENSORES/APPS] {arquivo}: tokens={len(tokens)} simbolos={len(tabela)} js_linhas={len(codigo_js.splitlines())}")
