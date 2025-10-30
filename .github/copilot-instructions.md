# Copilot Instructions - API de Produtos com TDD

## 🎯 Contexto do Projeto

Este é um projeto de aprendizado para demonstrar o uso do GitHub Copilot com TDD (Test-Driven Development) para construir uma API REST de produtos.

## 📋 Diretrizes Gerais

### Desenvolvimento
- **TDD Obrigatório**: Sempre escreva os testes ANTES de implementar o código
- **Ciclo Red-Green-Refactor**: Siga rigorosamente este ciclo
- **Sem Comentários**: NÃO adicione comentários no código. O código deve ser auto-explicativo
- **Clean Code**: Use nomes descritivos para variáveis, funções e classes
- **Código em Inglês**: Variáveis, funções e classes devem estar em inglês
- **Mensagens em Português**: Mensagens de erro e respostas da API em português

### Tecnologias
- **Node.js** com Express.js
- **Jest** para testes
- **Supertest** para testes de API
- **Dados em memória**: Não usar banco de dados real, apenas arrays/objetos

### Estrutura de Arquivos
```
src/
├── index.js
├── controllers/
│   └── *.js
├── routes/
│   └── *.js
└── models/ (se necessário)

tests/
└── *.test.js
```

## ✅ Boas Práticas de Código

### Funções
- Funções pequenas e com responsabilidade única
- Nomes verbos que descrevem a ação (createProduct, findUserById)
- Máximo de 3 parâmetros, usar objeto se precisar de mais

### Variáveis
- Nomes substantivos descritivos
- Usar const por padrão, let apenas quando necessário
- Evitar var

### Validação
- Sempre validar entrada de dados
- Retornar status HTTP apropriados (200, 201, 400, 404, 500)
- Mensagens de erro claras e úteis

### Testes
- Um teste para cada comportamento
- Nomes descritivos usando "should"
- Arrange-Act-Assert pattern
- Testes isolados (usar beforeEach para reset)

## 🚫 Evitar

- Comentários no código
- Código duplicado
- Funções muito longas (> 20 linhas)
- Variáveis com nomes genéricos (data, temp, aux)
- Magic numbers (usar constantes nomeadas)
- Console.log em código de produção (apenas em index.js para server startup)
- Try-catch desnecessários

## 📦 Formato de Resposta da API

### Sucesso
```javascript
res.status(200).json(data)
res.status(201).json(createdResource)
```

### Erro
```javascript
res.status(400).json({ error: 'Mensagem descritiva do erro' })
res.status(404).json({ error: 'Resource not found' })
```

## 🧪 Padrão de Testes

### Estrutura
```javascript
describe('Feature', () => {
  beforeEach(() => {
    // Reset state
  });

  describe('method', () => {
    test('should do something specific', async () => {
      // Arrange
      const input = {};
      
      // Act
      const result = await action(input);
      
      // Assert
      expect(result).toBe(expected);
    });
  });
});
```

### Cobertura Mínima
- Casos de sucesso
- Casos de erro (404, 400)
- Validações de entrada
- Edge cases

## 🔄 Workflow TDD

1. **RED**: Escreva o teste que falha
2. **GREEN**: Implemente o código mínimo para passar
3. **REFACTOR**: Melhore o código mantendo testes verdes
4. Execute `npm test` para validar

## 📊 Dados Mockados

Use arrays e objetos em memória:

```javascript
let products = [];
let nextId = 1;

const resetDatabase = () => {
  products = [];
  nextId = 1;
};
```

## 🎨 Estilo de Código

- Indentação: 2 espaços
- Ponto e vírgula obrigatório
- Aspas simples para strings
- Arrow functions quando apropriado
- Destructuring quando melhorar legibilidade
- Template literals para concatenação

## ⚡ Performance

- Evitar loops desnecessários
- Usar métodos nativos do array (map, filter, find)
- Retornar early quando possível

## 🔒 Segurança

- Sempre validar e sanitizar entrada
- Usar parseInt/parseFloat para conversão de números
- Verificar tipos antes de usar

---

**Lembre-se**: Código limpo, auto-explicativo e SEM comentários!
