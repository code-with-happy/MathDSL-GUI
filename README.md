# Mathematical DSL Compiler

A modern, modular compiler for a domain-specific language (DSL) built around mathematical expressions, symbolic calculus, and educational compiler design.

This project demonstrates a complete compiler pipeline in vanilla JavaScript, including lexical analysis, syntax analysis, AST evaluation, symbolic differentiation, and symbolic integration.

## 🚀 What This Project Includes

- A clean modular compiler architecture for maintainability and extension
- A lexer, parser, interpreter, and evaluator for mathematical expressions
- Symbolic `diff(expression)` for derivatives
- Symbolic `integrate(expression)` for antiderivatives with `+ C`
- Rich error handling with position-aware diagnostics
- Browser-based UI with responsive layout and token/result visualization
- Example pages for analysis, calculus, and workbench experiences

## ✨ Key Features

### Language & Math Capabilities

- Arithmetic: `+`, `-`, `*`, `/`, `^`
- Variable assignment: `x = 5`
- Parentheses grouping: `( ... )`
- Built-in functions: `sin()`, `cos()`, `sqrt()`, `log()`
- Symbolic calculus: `diff(...)` and `integrate(...)`
- Comments: lines starting with `#`
- Operator precedence and right-associative exponentiation

### Advanced Calculus

- `diff(expr)` computes symbolic derivatives
- `integrate(expr)` computes symbolic indefinite integrals
- Supports power rule, sum rule, product rule, quotient rule, chain rule
- Supports symbolic calculus for trig functions and logarithms
- Integration outputs include a constant of integration `+ C`

### Compiler Architecture

- `errorHandler.js` — robust error detection and reporting
- `lexer.js` — tokenizes source input into meaningful tokens
- `parser.js` — builds an Abstract Syntax Tree (AST)
- `interpreter.js` — evaluates expressions and manages variables
- `differentiation.js` — performs symbolic differentiation
- `integration.js` — performs symbolic integration
- `dsl.js` — orchestrates the compiler flow and command execution

## 🧩 Project Structure

```
compiler/
├── index.html
├── README.md
├── EXAMPLES.md
├── style.css
├── dsl.js
├── errorHandler.js
├── lexer.js
├── parser.js
├── interpreter.js
├── differentiation.js
├── integration.js
├── assets/
│   ├── css/app.css
│   └── js/app/
│       ├── analysis.js
│       ├── calculus.js
│       ├── common.js
│       ├── login.js
│       └── workbench.js
└── pages/
    ├── analysis.html
    ├── calculus.html
    └── workbench.html
```

## ▶️ Getting Started

### Run in the Browser

1. Open `index.html` in a modern web browser.
2. Enter DSL code or mathematical expressions in the editor.
3. Click **Run Code** or press `Ctrl+Enter` / `Cmd+Enter`.
4. View results, tokens, errors, and execution state in the output area.

### No Setup Required

No build tools, package manager, or server are required. The project runs entirely as static JavaScript in the browser.

## 🧪 Supported Syntax

### Expressions

- Numbers: `123`, `3.14`
- Variables: `x`, `radius`
- Assignment: `a = 2`
- Arithmetic: `2 + 3 * 4`
- Unary minus: `-x`
- Parentheses: `(x + 1) * 2`
- Exponentiation: `2 ^ 3`

### Functions

- `sin(x)`
- `cos(x)`
- `sqrt(x)`
- `log(x)`
- `diff(expression)`
- `integrate(expression)`

### Comments

Use `#` to comment a line:

```
# This is a comment
x = 5
```

## 🔢 Examples

### 1. Basic Arithmetic

```
2 + 3 * 4 ^ 2
```

**Result:** `50`

### 2. Variables

```
x = 5
y = 10
x + y * 2
```

**Result:** `25`

### 3. Functions

```
angle = 0
sin(angle)
cos(angle)
sin(3.14159 / 2)
```

### 4. Nested Expression

```
sqrt(3^2 + 4^2)
```

**Result:** `5`

### 5. Symbolic Differentiation

```
diff(x^2)
```

**Result:** `2*x`

```
diff(sin(x))
```

**Result:** `cos(x)`

```
diff(x^2 * sin(x))
```

**Result:** `(x^2 * cos(x) + sin(x) * (2*x))`

### 6. Symbolic Integration

```
integrate(x^2)
```

**Result:** `(x^3/3 + C)`

```
integrate(sin(x))
```

**Result:** `(-cos(x) + C)`

```
integrate(1/x)
```

**Result:** `(log(x) + C)`

## 💡 Notes on Calculus Commands

- `diff(...)` returns the derivative of the expression.
- `integrate(...)` returns an indefinite integral with `+ C`.
- The expressions are processed symbolically, not numerically.
- Use `x` as the primary variable for calculus operations.

## ⚠️ Error Handling

The compiler provides detailed error messages including:

- Unexpected tokens
- Missing parentheses
- Undefined variables
- Invalid function calls
- Division by zero
- Invalid domain operations (`sqrt(-1)`, `log(0)`)

## 🧠 How the Compiler Works

1. **Lexer**: converts source text into tokens.
2. **Parser**: builds an AST from tokens.
3. **Interpreter**: evaluates the AST and manages variables.
4. **Differentiation / Integration**: handles special calculus commands symbolically.

## 📄 Developer Notes

### Module Load Order

The browser must load modules in this order:

1. `errorHandler.js`
2. `lexer.js`
3. `parser.js`
4. `interpreter.js`
5. `differentiation.js`
6. `integration.js`
7. `dsl.js`

### Extending the DSL

The project is designed for easy extension. Add new functions or operators by updating the lexer, parser, and interpreter modules in a modular way.

## 📚 Related Documentation

- `EXAMPLES.md` — example programs and DSL snippets

## 🤝 Contributing

Contributions are welcome. The codebase is modular and easy to modify. If you find a bug or want to add features, feel free to submit improvements.

## 📜 License

This is an educational project. Feel free to use, modify, and learn from it.
