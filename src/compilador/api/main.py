from fastapi import FastAPI, File, UploadFile, HTTPException, Query
from fastapi.responses import Response, JSONResponse
from fastapi.middleware.cors import CORSMiddleware
import sys
import os
import importlib.util

# Diretórios dos analisadores
LEXICO_DIR = os.path.join(os.path.dirname(__file__), '..', 'analisador-lexico')
SINTATICO_DIR = os.path.join(os.path.dirname(__file__), '..', 'analisador-sintatico')
SEMANTICO_DIR = os.path.join(os.path.dirname(__file__), '..', 'analisador-semantico')
GERADOR_DIR = os.path.join(os.path.dirname(__file__), '..', 'gerador-codigo')

# Importa classes auxiliares do analisador léxico
spec_aux_lexico = importlib.util.spec_from_file_location(
    "ClassesAuxiliaresLexico",
    os.path.join(LEXICO_DIR, 'ClassesAuxiliares.py')
)
classes_aux_lexico = importlib.util.module_from_spec(spec_aux_lexico)
spec_aux_lexico.loader.exec_module(classes_aux_lexico)
LexicalException = classes_aux_lexico.LexicalException
Token = classes_aux_lexico.Token
tokens_para_texto = classes_aux_lexico.tokens_para_texto

# Importa o analisador léxico
sys.path.insert(0, LEXICO_DIR)
from AnalisadorLexico import AnalisadorLexico
sys.path.pop(0)

# Importa classes auxiliares do analisador sintático
spec_aux_sintatico = importlib.util.spec_from_file_location(
    "ClassesAuxiliaresSintatico",
    os.path.join(SINTATICO_DIR, 'ClassesAuxiliares.py')
)
classes_aux_sintatico = importlib.util.module_from_spec(spec_aux_sintatico)
spec_aux_sintatico.loader.exec_module(classes_aux_sintatico)
SyntaxException = classes_aux_sintatico.SyntaxException
NoInterno = classes_aux_sintatico.NoInterno
NoFolha = classes_aux_sintatico.NoFolha
TokenSintatico = classes_aux_sintatico.Token

# Importa o analisador sintático
sys.path.insert(0, SINTATICO_DIR)
spec_sintatico = importlib.util.spec_from_file_location(
    "AnalisadorSintaticoModule",
    os.path.join(SINTATICO_DIR, 'AnalisadorSintatico.py')
)
analisador_sintatico_module = importlib.util.module_from_spec(spec_sintatico)
sys.modules['ClassesAuxiliares'] = classes_aux_sintatico  # Garante que use as classes certas
spec_sintatico.loader.exec_module(analisador_sintatico_module)
AnalisadorSintatico = analisador_sintatico_module.AnalisadorSintatico
sys.path.pop(0)


# Importa classes auxiliares do analisador semântico
spec_aux_semantico = importlib.util.spec_from_file_location(
    "ClassesAuxiliaresSemantico",
    os.path.join(SEMANTICO_DIR, 'ClassesAuxiliares.py')
)
classes_aux_semantico = importlib.util.module_from_spec(spec_aux_semantico)
spec_aux_semantico.loader.exec_module(classes_aux_semantico)
SemanticException = classes_aux_semantico.SemanticException
NoTabela = classes_aux_semantico.NoTabela

# Importa o analisador semântico
sys.path.insert(0, SEMANTICO_DIR)
spec_semantico = importlib.util.spec_from_file_location(
    "AnalisadorSemanticoModule",
    os.path.join(SEMANTICO_DIR, 'AnalisadorSemantico.py')
)
analisador_semantico_module = importlib.util.module_from_spec(spec_semantico)
sys.modules['ClassesAuxiliares'] = classes_aux_semantico
spec_semantico.loader.exec_module(analisador_semantico_module)
AnalisadorSemantico = analisador_semantico_module.AnalisadorSemantico
sys.path.pop(0)

# Importa o Gerador de Código
sys.path.insert(0, GERADOR_DIR)
spec_gerador = importlib.util.spec_from_file_location(
    "GeradorCodigoModule",
    os.path.join(GERADOR_DIR, 'GeradorCodigo.py')
)
gerador_codigo_module = importlib.util.module_from_spec(spec_gerador)
spec_gerador.loader.exec_module(gerador_codigo_module)
GeradorCodigo = gerador_codigo_module.GeradorCodigo
sys.path.pop(0)

app = FastAPI(
    title="API Compilador TOYA",
    description="API para análise léxica e sintática de arquivos .to da linguagem TOYA",
    version="2.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["X-Toya-Session-Id"],
)


def tokens_para_json(tokens):
    """Converte lista de tokens para formato JSON"""
    return [
        {
            "tipo": token.tipo,
            "valor": token.valor,
            "linha": token.linha
        }
        for token in tokens
    ]


def ast_para_json(node):
    """Converte AST (NoInterno/NoFolha) para formato JSON"""
    if node is None:
        return None

    if isinstance(node, NoFolha):
        return {
            "tipo": "NoFolha",
            "op": node.op,
            "valor": node.valor,
            "linha": node.linha
        }

    if isinstance(node, NoInterno):
        resultado = {
            "tipo": "NoInterno",
            "op": node.op,
            "filhos": {}
        }
        for chave, valor in node.d.items():
            if isinstance(valor, (NoInterno, NoFolha)):
                resultado["filhos"][chave] = ast_para_json(valor)
            else:
                resultado["filhos"][chave] = valor
        return resultado

    return str(node)


@app.get("/")
async def root():
    return {
        "message": "API Compilador TOYA está funcionando",
        "version": "2.0.0",
        "endpoints": {
            "GET /health": "Verifica saúde do serviço",
            "POST /analyze": "Análise léxica de arquivo .to",
            "POST /parse": "Análise sintática de arquivo .to",
            "POST /semantic": "Análise semântica de arquivo .to",
            "POST /compile": "Análise léxica e sintática completa"
        }
    }


@app.post("/analyze")
async def analyze_file(
    file: UploadFile = File(...),
    format: str = Query("json", description="Formato de saída: 'json' ou 'text'")
):
    """
    Realiza análise léxica de um arquivo .to

    - **file**: Arquivo com extensão .to
    - **format**: Formato de saída ('json' ou 'text')

    Retorna a lista de tokens identificados no código fonte.
    """
    if not file.filename.endswith('.to'):
        raise HTTPException(
            status_code=415,
            detail={
                "error": "Tipo de arquivo não suportado",
                "message": "O arquivo deve ter extensão .to",
                "filename": file.filename
            }
        )

    try:
        conteudo = await file.read()
        codigo_fonte = conteudo.decode('utf-8')

        analisador = AnalisadorLexico(codigo_fonte, file.filename)
        tokens = analisador.getTokens()

        if format == "text":
            conteudo_tokens = tokens_para_texto(tokens)
            nome_saida = file.filename.replace('.to', '_tokens.txt')

            return Response(
                content=conteudo_tokens,
                media_type="text/plain",
                headers={
                    "Content-Disposition": f"attachment; filename={nome_saida}"
                }
            )
        else:
            return JSONResponse(
                content={
                    "success": True,
                    "filename": file.filename,
                    "total_tokens": len(tokens),
                    "tokens": tokens_para_json(tokens)
                }
            )

    except LexicalException as e:
        raise HTTPException(
            status_code=400,
            detail={
                "error": "Erro Léxico",
                "message": e.message,
                "linha": e.linha,
                "coluna": e.coluna,
                "caractere": e.caractere,
                "arquivo": e.arquivo,
                "full_message": e.format_message()
            }
        )

    except UnicodeDecodeError:
        raise HTTPException(
            status_code=400,
            detail={
                "error": "Erro de Codificação",
                "message": "O arquivo não está em UTF-8 ou contém caracteres inválidos",
                "arquivo": file.filename
            }
        )

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail={
                "error": "Erro Interno",
                "message": str(e),
                "arquivo": file.filename
            }
        )


@app.post("/parse")
async def parse_file(file: UploadFile = File(...)):
    """
    Realiza análise sintática de um arquivo .to

    - **file**: Arquivo com extensão .to

    Retorna a Árvore Sintática Abstrata (AST) do código fonte.
    """
    if not file.filename.endswith('.to'):
        raise HTTPException(
            status_code=415,
            detail={
                "error": "Tipo de arquivo não suportado",
                "message": "O arquivo deve ter extensão .to",
                "filename": file.filename
            }
        )

    try:
        conteudo = await file.read()
        codigo_fonte = conteudo.decode('utf-8')

        # Análise léxica
        analisador_lexico = AnalisadorLexico(codigo_fonte, file.filename)
        tokens = analisador_lexico.getTokens()

        # Análise sintática
        analisador_sintatico = AnalisadorSintatico(tokens)
        ast = analisador_sintatico.programa()

        return JSONResponse(
            content={
                "success": True,
                "filename": file.filename,
                "ast": ast_para_json(ast)
            }
        )

    except LexicalException as e:
        raise HTTPException(
            status_code=400,
            detail={
                "error": "Erro Léxico",
                "message": e.message,
                "linha": e.linha,
                "coluna": e.coluna,
                "caractere": e.caractere,
                "arquivo": e.arquivo,
                "full_message": e.format_message()
            }
        )

    except SyntaxException as e:
        raise HTTPException(
            status_code=400,
            detail={
                "error": "Erro Sintático",
                "message": e.message,
                "linha": e.linha,
                "token": e.token,
                "full_message": e.format_message()
            }
        )

    except UnicodeDecodeError:
        raise HTTPException(
            status_code=400,
            detail={
                "error": "Erro de Codificação",
                "message": "O arquivo não está em UTF-8 ou contém caracteres inválidos",
                "arquivo": file.filename
            }
        )

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail={
                "error": "Erro Interno",
                "message": str(e),
                "arquivo": file.filename
            }
        )

@app.post("/semantic")
async def semantic_file(file: UploadFile = File(...)):
    """
    Realiza análise semântica de um arquivo .to

    - **file**: Arquivo com extensão .to

    Retorna os erros semânticos encontrados no código fonte.
    """
    if not file.filename.endswith('.to'):
        raise HTTPException(
            status_code=415,
            detail={
                "error": "Tipo de arquivo não suportado",
                "message": "O arquivo deve ter extensão .to",
                "filename": file.filename
            }
        )

    try:
        conteudo = await file.read()
        codigo_fonte = conteudo.decode('utf-8')

        # Análise léxica
        analisador_lexico = AnalisadorLexico(codigo_fonte, file.filename)
        tokens = analisador_lexico.getTokens()

        # Análise sintática
        analisador_sintatico = AnalisadorSintatico(tokens)
        ast = analisador_sintatico.programa()

        # Análise semântica
        analisador_semantico = AnalisadorSemantico(ast)
        analisador_semantico.analisar()

        return JSONResponse(
            content={
                "success": True,
                "filename": file.filename,
                "message": "Análise semântica concluída sem erros.",
                "tabela_simbolos": {
                    k: v.to_dict() for k, v in analisador_semantico.tabela.items()
                }
            }
        )

    except LexicalException as e:
        raise HTTPException(
            status_code=400,
            detail={
                "error": "Erro Léxico",
                "message": e.message,
                "linha": e.linha,
                "coluna": e.coluna,
                "caractere": e.caractere,
                "arquivo": e.arquivo,
                "full_message": e.format_message()
            }
        )

    except SyntaxException as e:
        raise HTTPException(
            status_code=400,
            detail={
                "error": "Erro Sintático",
                "message": e.message,
                "linha": e.linha,
                "token": e.token,
                "full_message": e.format_message()
            }
        )

    except SemanticException as e:
        raise HTTPException(
            status_code=400,
            detail={
                "error": "Erro Semântico",
                "message": e.message,
                "linha": e.linha,
                "full_message": e.format_message()
            }
        )

    except UnicodeDecodeError:
        raise HTTPException(
            status_code=400,
            detail={
                "error": "Erro de Codificação",
                "message": "O arquivo não está em UTF-8 ou contém caracteres inválidos",
                "arquivo": file.filename
            }
        )

@app.post("/generate")
async def generate_code(file: UploadFile = File(...)):
    """
    Gera código JavaScript a partir de um arquivo .to

    - **file**: Arquivo com extensão .to

    Retorna o código JavaScript gerado.
    """
    if not file.filename.endswith('.to'):
        raise HTTPException(
            status_code=415,
            detail={
                "error": "Tipo de arquivo não suportado",
                "message": "O arquivo deve ter extensão .to",
                "filename": file.filename
            }
        )

    try:
        conteudo = await file.read()
        codigo_fonte = conteudo.decode('utf-8')

        # Análise léxica
        analisador_lexico = AnalisadorLexico(codigo_fonte, file.filename)
        tokens = analisador_lexico.getTokens()

        # Análise sintática
        analisador_sintatico = AnalisadorSintatico(tokens)
        ast = analisador_sintatico.programa()

        # Análise semântica
        analisador_semantico = AnalisadorSemantico(ast)
        analisador_semantico.analisar()

        # Geração de código
        gerador = GeradorCodigo(ast)
        codigo_js = gerador.gerar()
        session_id = gerador.session_id

        return Response(
            content=codigo_js,
            media_type="application/javascript",
            headers={
                "Content-Disposition": f"attachment; filename={file.filename.replace('.to', '.js')}",
                "X-TOYA-Session-ID": session_id
            }
        )

    except LexicalException as e:
        raise HTTPException(
            status_code=400,
            detail={
                "error": "Erro Léxico",
                "message": e.message,
                "linha": e.linha,
                "coluna": e.coluna,
                "caractere": e.caractere,
                "arquivo": e.arquivo,
                "full_message": e.format_message()
            }
        )

    except SyntaxException as e:
        raise HTTPException(
            status_code=400,
            detail={
                "error": "Erro Sintático",
                "message": e.message,
                "linha": e.linha,
                "token": e.token,
                "full_message": e.format_message()
            }
        )

    except SemanticException as e:
        raise HTTPException(
            status_code=400,
            detail={
                "error": "Erro Semântico",
                "message": e.message,
                "linha": e.linha,
                "full_message": e.format_message()
            }
        )


@app.post("/compile")
async def compile_file(file: UploadFile = File(...)):
    """
    Realiza análise léxica, sintática e semântica completa de um arquivo .to

    - **file**: Arquivo com extensão .to

    Retorna tanto os tokens quanto a AST do código fonte.
    """
    if not file.filename.endswith('.to'):
        raise HTTPException(
            status_code=415,
            detail={
                "error": "Tipo de arquivo não suportado",
                "message": "O arquivo deve ter extensão .to",
                "filename": file.filename
            }
        )

    try:
        conteudo = await file.read()
        codigo_fonte = conteudo.decode('utf-8')

        # Análise léxica
        analisador_lexico = AnalisadorLexico(codigo_fonte, file.filename)
        tokens = analisador_lexico.getTokens()

        # Análise sintática
        analisador_sintatico = AnalisadorSintatico(tokens)
        ast = analisador_sintatico.programa()

        # Análise semântica
        analisador_semantico = AnalisadorSemantico(ast)
        analisador_semantico.analisar()
        

        return JSONResponse(
            content={
                "success": True,
                "filename": file.filename,
                "lexical_analysis": {
                    "total_tokens": len(tokens),
                    "tokens": tokens_para_json(tokens)
                },
                "syntactic_analysis": {
                    "ast": ast_para_json(ast)
                },
                "semantic_analysis": {
                    "tabela_simbolos": {
                        nome: entry.to_dict()
                        for nome, entry in analisador_semantico.tabela.items()
                    }
                }
            }
        )

    except LexicalException as e:
        raise HTTPException(
            status_code=400,
            detail={
                "error": "Erro Léxico",
                "message": e.message,
                "linha": e.linha,
                "coluna": e.coluna,
                "caractere": e.caractere,
                "arquivo": e.arquivo,
                "full_message": e.format_message()
            }
        )

    except SyntaxException as e:
        raise HTTPException(
            status_code=400,
            detail={
                "error": "Erro Sintático",
                "message": e.message,
                "linha": e.linha,
                "token": e.token,
                "full_message": e.format_message()
            }
        )

    except SemanticException as e:
        raise HTTPException(
            status_code=400,
            detail={
                "error": "Erro Semântico",
                "message": e.message,
                "linha": e.linha,
                "full_message": e.format_message()
            }
        )
    
    except UnicodeDecodeError:
        raise HTTPException(
            status_code=400,
            detail={
                "error": "Erro de Codificação",
                "message": "O arquivo não está em UTF-8 ou contém caracteres inválidos",
                "arquivo": file.filename
            }
        )

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail={
                "error": "Erro Interno",
                "message": str(e),
                "arquivo": file.filename
            }
        )


@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "service": "compilador-toya",
        "version": "2.0.0",
        "components": {
            "analisador_lexico": "active",
            "analisador_sintatico": "active"
        }
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
