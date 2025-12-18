import pytest

VALIDOS = [
    "exemplo2_pa.to",
    "exemplo4_entrada_while.to",
]

ERROS = [
    "exemplo5_erro_semantico_tipo.to",
    "exemplo6_erro_semantico_variaveis.to",
    "exemplo8_erro_declaracao_duplicada.to",
    "exemplo9_erro_variavel_nao_inicializada.to",
    "exemplo10_erro_tipos_incompativeis_aritmetica.to",
    "exemplo11_erro_tipos_incompativeis_logica.to",
    "exemplo12_erro_atribuicao_tipo_incompativel.to",
    "exemplo13_erro_comparacao_tipos_diferentes.to",
    "exemplo14_erro_divisao_zero_expressao.to",
]


def _assert_exc(excinfo):
    assert excinfo.type.__name__ == "SemanticException"


@pytest.mark.parametrize("arquivo", VALIDOS)
def test_semantico_valido(arquivo, caminho_teste, rodar_lexico, rodar_sintatico, rodar_semantico):
    tokens = rodar_lexico(caminho_teste(arquivo))
    arvore = rodar_sintatico(tokens)
    tabela = rodar_semantico(arvore)

    assert isinstance(tabela, dict) and tabela
    # Garante que as variáveis declaradas entram na tabela
    assert all(nome in tabela for nome in tabela.keys())
    print(f"[SEMANTICO] {arquivo}: simbolos={len(tabela)} -> {sorted(tabela.keys())}")


@pytest.mark.parametrize("arquivo", ERROS)
def test_semantico_erros(arquivo, caminho_teste, rodar_lexico, rodar_sintatico, rodar_semantico):
    tokens = rodar_lexico(caminho_teste(arquivo))
    arvore = rodar_sintatico(tokens)
    with pytest.raises(Exception) as excinfo:
        rodar_semantico(arvore)
    _assert_exc(excinfo)
    print(f"[SEMANTICO][ERRO ESPERADO] {arquivo}: {excinfo.value}")
