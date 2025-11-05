from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.responses import Response
from fastapi.middleware.cors import CORSMiddleware
import sys
import os

sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'analisador-lexico'))

from AnalisadorLexico import AnalisadorLexico
from ClassesAuxiliares import LexicalException

app = FastAPI(
    title="API Analisador Léxico",
    description="API para análise léxica de arquivos .to",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
async def root():
    return {
        "message": "API Analisador Léxico está funcionando",
        "version": "1.0.0",
        "endpoints": {
            "POST /analyze": "Envia um arquivo .to para análise léxica"
        }
    }


@app.post("/analyze")
async def analyze_file(file: UploadFile = File(...)):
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
        
        resultado = format_tokens_to_text(tokens)
        
        nome_saida = file.filename.replace('.to', '_tokens.txt')
        
        return Response(
            content=resultado,
            media_type="text/plain",
            headers={
                "Content-Disposition": f"attachment; filename={nome_saida}"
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


def format_tokens_to_text(tokens):
    linhas = []
    
    for token in tokens:
        # Formato: (TIPO VALOR LINHA)
        linha_formatada = f"({token.tipo} {token.valor} {token.linha})"
        linhas.append(linha_formatada)
    
    return '\n'.join(linhas)


@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "service": "analisador-lexico"
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
