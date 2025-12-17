import pytest

VALIDOS = [
    "exemplo1_menor_tres.to",
    "exemplo3_contem_digito.to",
]

ERROS = [
    "exemplo1_menor_tres_erro.to",
    "exemplo2_pa_erro.to",
    "exemplo3_contem_digito_erro.to",
]


def _assert_exc(excinfo):
    assert excinfo.type.__name__ == "SyntaxException"


@pytest.mark.parametrize("arquivo", VALIDOS)
def test_sintatico_valido(arquivo, caminho_teste, rodar_lexico, rodar_sintatico):
    tokens = rodar_lexico(caminho_teste(arquivo))
    arvore = rodar_sintatico(tokens)

    assert arvore is not None
    assert getattr(arvore, "op", "") == "sessao"
    assert arvore.get("statementList") is not None
    print(f"[SINTATICO] {arquivo}: raiz={arvore.op}, statements={_contar_statements(arvore.get('statementList'))}")


@pytest.mark.parametrize("arquivo", ERROS)
def test_sintatico_erros(arquivo, caminho_teste, rodar_lexico, rodar_sintatico):
    tokens = rodar_lexico(caminho_teste(arquivo))
    with pytest.raises(Exception) as excinfo:
        rodar_sintatico(tokens)
    _assert_exc(excinfo)
    print(f"[SINTATICO][ERRO ESPERADO] {arquivo}: {excinfo.value}")


def _contar_statements(no):
    count = 0
    while no is not None:
        count += 1
        no = no.get("prox")
    return count
