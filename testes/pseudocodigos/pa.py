"""
Algoritmo: Calcular a soma de uma progressão aritmética
Lê a1 (índice inicial), r (razão) e n (quantidade de termos)
Calcula a soma sem usar fórmulas de recorrência
"""

# Leitura dos valores
a1 = int(input("Digite o primeiro termo (a1): "))
r = int(input("Digite a razão (r): "))
n = int(input("Digite a quantidade de termos (n): "))

# Inicialização das variáveis
soma = 0
termo_atual = a1
contador = 0

# Laço para calcular a soma
while contador < n:
    soma = soma + termo_atual
    termo_atual = termo_atual + r
    contador = contador + 1

# Exibe o resultado
print(f"A soma da PA é: {soma}")
