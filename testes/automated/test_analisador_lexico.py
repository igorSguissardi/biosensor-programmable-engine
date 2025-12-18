import pytest

VALIDOS = [
    "exemplo1_menor_tres.to",
    "exemplo2_pa.to",
]

ERROS = [
    "pseudocodigos/04_string_nao_fechada_errado.to",
    "pseudocodigos/05_numero_mal_formatado_errado.to",
    "pseudocodigos/06_caractere_invalido_errado.to",
]


def _assert_exc(excinfo):
    assert excinfo.type.__name__ == "LexicalException"


@pytest.mark.parametrize("arquivo", VALIDOS)
def test_lexico_valido(arquivo, caminho_teste, rodar_lexico):
    tokens = rodar_lexico(caminho_teste(arquivo))

    assert tokens, "Nenhum token retornado"
    assert tokens[0].tipo == "INICIA_SESSAO"
    assert any(t.tipo == "FINALIZA_SESSAO" for t in tokens)
    print(f"[LEXICO] {arquivo}: {len(tokens)} tokens | preview={tokens[:5]}")


@pytest.mark.parametrize("arquivo", ERROS)
def test_lexico_erros(arquivo, caminho_teste, rodar_lexico):
    with pytest.raises(Exception) as excinfo:
        rodar_lexico(caminho_teste(arquivo))
    _assert_exc(excinfo)
    print(f"[LEXICO][ERRO ESPERADO] {arquivo}: {excinfo.value}")
