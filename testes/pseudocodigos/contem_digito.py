"""
Algoritmo: Verificar se um número x contém o dígito y
Lê x (qualquer tamanho) e y (0 a 9)
Usa laço, condicional e flag booleano
"""

# Leitura dos valores
x = int(input("Digite o número x: "))
y = int(input("Digite o dígito y (0-9): "))

# Validação: y deve estar entre 0 e 9
if y < 0 or y > 9:
    print("Erro: y deve ser um dígito entre 0 e 9")
else:
    # Flag para indicar se encontrou o dígito
    encontrado = False
    
    # Trabalha com o valor absoluto para lidar com negativos
    x_abs = abs(x)
    
    # Laço para verificar cada dígito
    while x_abs > 0:
        digito_atual = x_abs % 10
        if digito_atual == y:
            encontrado = True
            break
        x_abs = x_abs // 10
    
    # Caso especial: x = 0
    if x == 0 and y == 0:
        encontrado = True
    
    # Exibe o resultado
    if encontrado:
        print(f"O número {x} contém o dígito {y}")
    else:
        print(f"O número {x} NÃO contém o dígito {y}")
