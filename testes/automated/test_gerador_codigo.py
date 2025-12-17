import pytest

VALIDOS = [
    "exemplo1_menor_tres.to",
    "exemplo15_operador_nao.to",
]


@pytest.mark.parametrize("arquivo", VALIDOS)
def test_gerador_codigo(arquivo, caminho_teste, rodar_lexico, rodar_sintatico, rodar_semantico, rodar_gerador):
    tokens = rodar_lexico(caminho_teste(arquivo))
    arvore = rodar_sintatico(tokens)
    rodar_semantico(arvore)  # garante que passou pelo semântico
    codigo_js = rodar_gerador(arvore)

    assert isinstance(codigo_js, str) and codigo_js.strip()
    assert "Sessão TOYA" in codigo_js
    assert "emitEvent('session:start'" in codigo_js
    lines = codigo_js.strip().splitlines()
    preview = "\n".join(lines[:5])
    print(f"[GERADOR] {arquivo}: linhas={len(lines)}\n{preview}")
