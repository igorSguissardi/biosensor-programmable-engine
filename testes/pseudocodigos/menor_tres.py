"""
Algoritmo: Encontrar o menor valor entre três variáveis inteiras
Utiliza condicionais para comparar os valores
"""

# Leitura dos três valores
a = int(input("Digite o primeiro valor: "))
b = int(input("Digite o segundo valor: "))
c = int(input("Digite o terceiro valor: "))

# Inicializa o menor com o primeiro valor
menor = a

# Compara com o segundo valor
if b < menor:
    menor = b

# Compara com o terceiro valor
if c < menor:
    menor = c

# Exibe o resultado
print(f"O menor valor é: {menor}")
