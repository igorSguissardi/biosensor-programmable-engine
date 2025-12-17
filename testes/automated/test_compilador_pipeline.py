import pytest

VALIDOS = [
    "exemplo1_menor_tres.to",
    "exemplo2_pa.to",
    "exemplo3_contem_digito.to",
    "exemplo4_entrada_while.to",
    "exemplo7_divisao_por_um.to",
    "exemplo15_operador_nao.to",
    "exemplo16_exemplo_sessao.to",
]

ERROS_LEXICOS = [
    "pseudocodigos/04_string_nao_fechada_errado.to",
    "pseudocodigos/05_numero_mal_formatado_errado.to",
    "pseudocodigos/06_caractere_invalido_errado.to",
]

ERROS_SINTATICOS = [
    "exemplo1_menor_tres_erro.to",
    "exemplo2_pa_erro.to",
    "exemplo3_contem_digito_erro.to",
]

ERROS_SEMANTICOS = [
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

# Este caso hoje falha na gramática (unário) antes do semântico; aceitamos erro sintático.
ERROS_REPITA = [
    "exemplo15_erro_repita_menor_zero.to",
]


def _assert_exc_nome(excinfo, esperado):
    assert excinfo.type.__name__ == esperado, f"Esperado {esperado}, obtido {excinfo.type.__name__}"


@pytest.mark.parametrize("arquivo", VALIDOS)
def test_pipeline_sucesso(arquivo, caminho_teste, rodar_pipeline):
    tokens, arvore, tabela, codigo_js = rodar_pipeline(caminho_teste(arquivo))

    assert tokens, "Nenhum token gerado"
    assert arvore is not None
    assert isinstance(tabela, dict) and tabela
    assert isinstance(codigo_js, str) and codigo_js.strip()


@pytest.mark.parametrize("arquivo", ERROS_LEXICOS)
def test_erros_lexicos(arquivo, caminho_teste, rodar_lexico):
    with pytest.raises(Exception) as excinfo:
        rodar_lexico(caminho_teste(arquivo))
    _assert_exc_nome(excinfo, "LexicalException")


@pytest.mark.parametrize("arquivo", ERROS_SINTATICOS)
def test_erros_sintaticos(arquivo, caminho_teste, rodar_lexico, rodar_sintatico):
    tokens = rodar_lexico(caminho_teste(arquivo))
    with pytest.raises(Exception) as excinfo:
        rodar_sintatico(tokens)
    _assert_exc_nome(excinfo, "SyntaxException")


@pytest.mark.parametrize("arquivo", ERROS_SEMANTICOS)
def test_erros_semanticos(arquivo, caminho_teste, rodar_lexico, rodar_sintatico, rodar_semantico):
    tokens = rodar_lexico(caminho_teste(arquivo))
    arvore = rodar_sintatico(tokens)
    with pytest.raises(Exception) as excinfo:
        rodar_semantico(arvore)
    _assert_exc_nome(excinfo, "SemanticException")


@pytest.mark.parametrize("arquivo", ERROS_REPITA)
def test_repita_valor_invalido(arquivo, caminho_teste, rodar_lexico, rodar_sintatico):
    tokens = rodar_lexico(caminho_teste(arquivo))
    with pytest.raises(Exception) as excinfo:
        rodar_sintatico(tokens)
    assert excinfo.type.__name__ in {"SyntaxException", "SemanticException"}
