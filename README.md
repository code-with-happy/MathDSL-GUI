# Mathematical DSL Compiler

A complete, full-stack compiler for a domain-specific language (DSL) designed for mathematical expressions. This is an **educational project** that demonstrates all three phases of a compiler: lexical analysis (lexer), syntax analysis (parser), and evaluation (interpreter).

## 🎯 Features

### Language Capabilities

- **Arithmetic Operations**: `+`, `-`, `*`, `/`, `^` (exponentiation)
- **Variables**: Define and use variables (e.g., `x = 5`)
- **Built-in Functions**: `sin()`, `cos()`, `log()`, `sqrt()`
- **Symbolic Differentiation**: `diff(expression)` computes derivatives
- **Symbolic Integration**: `integrate(expression)` computes integrals
- **Comments**: Lines starting with `#` are ignored
- **Operator Precedence**: Proper mathematical precedence with right-associative exponentiation

### Compiler Architecture

1. **Modules** - Clean separation of concerns:
   - `errorHandler.js` - Comprehensive error detection and reporting
   - `lexer.js` - Tokenizes input text into meaningful tokens
   - `parser.js` - Builds an Abstract Syntax Tree (AST) using recursive descent parsing
   - `interpreter.js` - Evaluates the AST with a symbol table for variables
   - `differentiation.js` - Symbolic differentiation using calculus rules
   - `integration.js` - Symbolic integration using calculus rules
   - `dsl.js` - Main orchestrator coordinating all phases
2. **Compiler Phases**:
   - Phase 0: Error Validation
   - Phase 1: Lexical Analysis (Tokenization)
   - Phase 2: Syntax Analysis (AST Generation)
   - Phase 3: Special Command Handling (diff/integrate)
   - Phase 4: Semantic Analysis & Evaluation

### Advanced Features

- **Symbolic Differentiation**: Applies power rule, chain rule, product rule, trig differentiation
- **Symbolic Integration**: Handles power rule, sum rule, trig functions
- **Error Handling**: Detailed, user-friendly error messages with position info
- **Modular Design**: Each compiler phase is in a separate, reusable module

### User Interface

- Clean, modern dark theme design
- Real-time token visualization
- Expression evaluation results
- Variable tracking
- Comprehensive error messages with detailed diagnostics
- Special output formatting for differentiation and integration
- Responsive layout for all screen sizes

## 🚀 Quick Start

### Running the Project

1. Open `index.html` in your web browser
2. Enter mathematical expressions or code in the input editor
3. Click "Run Code" or press `Ctrl+Enter` (Cmd+Enter on Mac)
4. View results in the output section

### No Setup Required

This is a vanilla JavaScript project with no dependencies. Just open the HTML file and start using!

## 💡 Examples

### Example 1: Basic Arithmetic

```
2 + 3 * 4 ^ 2
```

**Output**: `50` (follows operator precedence: 2 + (3 \* (4^2)) = 2 + 48)

### Example 2: Variables

```
x = 5
y = 10
x + y * 2
```

**Output**:

- `x = 5` (assignment)
- `y = 10` (assignment)
- `25` (result of 5 + 10\*2)
- Active Variables: `x = 5`, `y = 10`

### Example 3: Functions

```
# Calculate sin and cos
angle = 0
sin(angle)
cos(angle)
sin(3.14159 / 2)
```

**Output**: Results showing trigonometric calculations

### Example 4: Complex Expression

```
# Pythagorean theorem
a = 3
b = 4
sqrt(a ^ 2 + b ^ 2)
```

**Output**: `5` (the hypotenuse)

### Example 5: Nested Functions

```
log(sqrt(100))
```

**Output**: `1.6094...` (natural log of 10)

### Example 6: Multiple Operations

```
x = 2
y = 3
z = 4
(x + y) * z - sqrt(16)
```

**Output**:

- Multiple intermediate results
- Final result: `16` (equivalent to (2+3)\*4 - 4)

## 🧮 Advanced Features: Differentiation & Integration

### Symbolic Differentiation with `diff()`

Compute the derivative of an expression symbolically.

**Example 1: Power Rule**

```
diff(x^2)
```

**Output**: `2*x`

**Example 2: Sum Rule**

```
diff(x^3 + 2*x)
```

**Output**: `(3*x^2 + 2)`

**Example 3: Trig Functions**

```
diff(sin(x))
```

**Output**: `cos(x)`

**Example 4: Product Rule**

```
diff(x^2 * sin(x))
```

**Output**: `(x^2 * cos(x) + sin(x) * (2*x))`

### Symbolic Integration with `integrate()`

Compute the indefinite integral of an expression symbolically. All results include the constant of integration ` + C`.

**Example 1: Power Rule**

```
integrate(x^2)
```

**Output**: `(x^3/3 + C)`

**Example 2: Sum Rule**

```
integrate(2*x)
```

**Output**: `(x^2 + C)`

**Example 3: Trig Functions**

```
integrate(sin(x))
```

**Output**: `(-cos(x) + C)`

**Example 4: Logarithm**

```
integrate(1/x)
```

**Output**: `(log(x) + C)`

## 📚 Language Reference

### Operators

| Operator | Name           | Example | Result              |
| -------- | -------------- | ------- | ------------------- |
| `+`      | Addition       | `5 + 3` | `8`                 |
| `-`      | Subtraction    | `5 - 3` | `2`                 |
| `*`      | Multiplication | `5 * 3` | `15`                |
| `/`      | Division       | `6 / 2` | `3`                 |
| `^`      | Exponentiation | `2 ^ 3` | `8`                 |
| `=`      | Assignment     | `x = 5` | Variable assignment |

### Functions

| Function          | Description                     | Example                      |
| ----------------- | ------------------------------- | ---------------------------- |
| `sin(x)`          | Sine (x in radians)             | `sin(1.57)` ≈ `1`            |
| `cos(x)`          | Cosine (x in radians)           | `cos(0)` = `1`               |
| `sqrt(x)`         | Square root                     | `sqrt(16)` = `4`             |
| `log(x)`          | Natural logarithm               | `log(2.718)` ≈ `1`           |
| `diff(expr)`      | Symbolic differentiation (d/dx) | `diff(x^2)` → `2*x`          |
| `integrate(expr)` | Symbolic integration (∫dx)      | `integrate(x)` → `x^2/2 + C` |

### Operator Precedence (Highest to Lowest)

1. Function calls: `sin(x)`, `sqrt(x)`
2. Exponentiation: `^` (right-associative)
3. Unary operators: `-x`, `+x`
4. Multiplication/Division: `*`, `/`
5. Addition/Subtraction: `+`, `-` (lowest)

## 🛠️ Technical Architecture

### Lexer (`Lexer` class)

- **Purpose**: Convert input string into tokens
- **Key Methods**:
  - `tokenize()` - Main entry point
  - `readNumber()` - Parse numeric literals
  - `readIdentifier()` - Parse identifiers and keywords
  - `skipWhitespace()` - Handle spacing
  - `skipComment()` - Handle comments starting with `#`

**Token Types**: NUMBER, IDENTIFIER, PLUS, MINUS, MULTIPLY, DIVIDE, POWER, LPAREN, RPAREN, EQUALS, EOF

### Parser (`Parser` class)

- **Purpose**: Build Abstract Syntax Tree from tokens
- **Algorithm**: Recursive descent parsing with operator precedence
- **Key Methods**:
  - `parse()` - Parse program
  - `parseStatement()` - Parse single statement
  - `parseAssignment()` - Parse variable assignment
  - `parseExpression()` - Parse expressions
  - `parseAddSubtract()` - Handle `+` and `-` operators
  - `parseMultiplyDivide()` - Handle `*` and `/` operators
  - `parsePower()` - Handle `^` operator (right-associative)
  - `parseUnary()` - Handle unary operators
  - `parseAtom()` - Parse numbers, variables, function calls, parentheses

### Interpreter (`Interpreter` class)

- **Purpose**: Evaluate the AST
- **Features**:
  - Symbol table for variable storage
  - Type checking and error handling
  - Built-in function implementation
  - Result tracking for output
- **Key Methods**:
  - `evaluate(ast)` - Evaluate entire program
  - `evaluateNode(node)` - Dispatch to appropriate evaluation function
  - `evaluateBinaryOp()` - Evaluate arithmetic operations
  - `evaluateFunctionCall()` - Execute built-in functions
  - `getVariables()` - Return current variable state

### AST Node Classes

- `NumberNode` - Numeric literals
- `VariableNode` - Variable references
- `BinaryOpNode` - Binary operations (arithmetic)
- `UnaryOpNode` - Unary operations (negation)
- `FunctionCallNode` - Function invocations
- `AssignmentNode` - Variable assignments
- `ProgramNode` - Entire program

### Error Handler Module (`errorHandler.js`)

- **Purpose**: Comprehensive error detection and reporting
- **Key Methods**:
  - `validateSyntax(input)` - Check syntax before parsing
  - `validateTokens(tokens)` - Check for token-level errors
  - `checkParentheses(input)` - Detect unmatched parentheses
  - `checkInvalidOperators(tokens)` - Detect consecutive operators
  - `checkUndefinedVariable(varName, variables)` - Detect undefined variables
  - `checkInvalidFunction(funcName, argCount)` - Validate function calls
  - `checkDomainError(funcName, value)` - Detect domain errors

**Error Types**: SyntaxError, Reference Error, Name Error, Argument Error, Domain Error, Arithmetic Error

### Differentiator Module (`differentiation.js`)

- **Purpose**: Symbolic differentiation of mathematical expressions
- **Features**:
  - Power rule: `d/dx(x^n) = n*x^(n-1)`
  - Sum rule: `d/dx(f + g) = df/dx + dg/dx`
  - Product rule: `d/dx(f*g) = f*dg/dx + g*df/dx`
  - Quotient rule: `d/dx(f/g) = (g*df/dx - f*dg/dx) / g^2`
  - Chain rule for functions: `d/dx(f(g)) = f'(g)*g'`
  - Trig differentiation: sin, cos
- **Key Methods**:
  - `differentiate(node)` - Main entry point
  - `diff(node)` - Dispatch to specific differentiation
  - `containsVariable(node)` - Check if node contains variable

### Integrator Module (`integration.js`)

- **Purpose**: Symbolic integration of mathematical expressions
- **Features**:
  - Power rule: `∫x^n dx = x^(n+1)/(n+1) + C`
  - Sum rule: `∫(f + g) dx = ∫f dx + ∫g dx`
  - Basic trig integration: sin, cos, log, sqrt
  - Special cases: `∫(1/x) dx = log(x) + C`
  - Constant of integration included automatically
- **Key Methods**:
  - `integrate(node)` - Main entry point
  - `integr(node)` - Dispatch to specific integration
  - `containsVariable(node)` - Check if node contains variable

### Main Orchestrator (`dsl.js`)

- **Purpose**: Coordinates all compiler phases and UI
- **Key Methods**:
  - `compile(input)` - Run complete pipeline
  - `handleDifferentiation(functionNode)` - Process diff() commands
  - `handleIntegration(functionNode)` - Process integrate() commands
  - `initializeUI()` - Initialize UI and event handlers

## 🎨 UI Components

| Component             | Purpose                             |
| --------------------- | ----------------------------------- |
| **Input Editor**      | Multi-line text area for code entry |
| **Run Button**        | Execute the DSL code                |
| **Clear Button**      | Reset all inputs and outputs        |
| **Tokens List**       | Display tokenized input             |
| **Output Container**  | Show evaluation results             |
| **Error Section**     | Display error messages with details |
| **Variables Display** | Show active variables at runtime    |

## ⚠️ Error Handling

The compiler provides detailed error messages for common issues:

| Error Type         | Example                    | Message                                |
| ------------------ | -------------------------- | -------------------------------------- |
| Syntax Error       | `x +`                      | "Unexpected token: EOF"                |
| Undefined Variable | `x + y` (if y not defined) | "Undefined variable: y"                |
| Division by Zero   | `5 / 0`                    | "Division by zero"                     |
| Invalid Function   | `abs(5)`                   | "Unknown function: abs"                |
| Wrong Arguments    | `sin()`                    | "sin() expects 1 argument, got 0"      |
| Invalid Domain     | `sqrt(-1)`                 | "sqrt() argument must be non-negative" |
| Invalid Logarithm  | `log(0)`                   | "log() argument must be positive"      |

## 🔧 Keyboard Shortcuts

| Shortcut                     | Action           |
| ---------------------------- | ---------------- |
| `Ctrl+Enter` (Windows/Linux) | Run code         |
| `Cmd+Enter` (Mac)            | Run code         |
| `Tab`                        | Indent in editor |

## 📁 File Structure

```
compiler/
├── index.html              # Main HTML file with UI layout & module loading
├── style.css               # Complete styling with theme and responsive design
│
├── dsl.js                  # Main orchestrator, coordinates all modules
│
├── Compiler Modules (modular architecture):
├── errorHandler.js         # Error detection and reporting module
├── lexer.js                # Tokenization (Phase 1: Lexical Analysis)
├── parser.js               # AST generation (Phase 2: Syntax Analysis)
├── interpreter.js          # Evaluation (Phase 3: Semantic Analysis)
│
├── Advanced Math Modules:
├── differentiation.js      # Symbolic differentiation engine
├── integration.js          # Symbolic integration engine
│
├── Documentation:
├── README.md              # This file - complete project documentation
└── EXAMPLES.md            # Example programs demonstrating all features
```

## 🎓 Learning Concepts

This project demonstrates fundamental compiler design and advanced mathematics concepts:

### Compiler Design Concepts

1. **Lexical Analysis**: How to break text into meaningful tokens
2. **Syntax Analysis**: How to turn tokens into a tree structure (recursive descent parsing)
3. **Semantic Analysis**: How to evaluate and interpret the tree
4. **Symbol Tables**: How to manage variables during execution
5. **Error Recovery**: How to provide meaningful error messages with position info
6. **Operator Precedence**: How to handle math operator ordering using precedence climbing
7. **Recursive Descent Parsing**: A practical, intuitive parsing algorithm
8. **AST-based Interpretation**: Tree-walking interpretation pattern
9. **Modular Architecture**: Clean separation of concerns with independent modules

### Advanced Mathematics Concepts

1. **Symbolic Differentiation**:
   - Implementing calculus rules algorithmically
   - Power rule, chain rule, product rule, quotient rule
   - Trig function derivatives
2. **Symbolic Integration**:
   - Reverse application of differentiation rules
   - Pattern matching for integration techniques
   - Handling special cases and domains
3. **AST Manipulation**: How to transform expressions programmatically
4. **Pattern Recognition**: Identifying expression patterns for mathematical rules

## 🚀 Possible Extensions

Want to enhance the compiler? Here are some ideas:

### Language Features

- [ ] Additional operators: `%` (modulo), `//` (integer division)
- [ ] Additional functions: `abs()`, `floor()`, `ceil()`, `tan()`, `asin()`, `acos()`, `exp()`
- [ ] Advanced calculus: `diff` with multiple variables, partial derivatives
- [ ] Advanced integration: integration by substitution, integration by parts
- [ ] Numerical methods: numerical differentiation, numerical integration
- [ ] Taylor series expansion
- [ ] Series and sequences
- [ ] Complex number support
- [ ] Matrix operations
- [ ] String operations and concatenation
- [ ] Array/list support
- [ ] Loops: `for`, `while`
- [ ] Conditionals: `if`, `else`
- [ ] User-defined functions with `def`
- [ ] Function composition

### Parser Improvements

- [ ] Better error messages with line numbers
- [ ] Multi-argument function support improvements
- [ ] Array indexing syntax

### Feature Enhancements

- [ ] Step-by-step differentiation visualization (show each rule application)
- [ ] Step-by-step integration visualization
- [ ] Interactive graph plotting for functions
- [ ] Plot derivatives on same graph
- [ ] Step-by-step execution/debugging with execution trace
- [ ] Code examples library with searchable functions
- [ ] Expression simplification (automatic constant folding, algebraic reduction)
- [ ] Expression comparison (check if two expressions are equivalent after simplification)
- [ ] Numerical evaluation of symbolic results
- [ ] LaTeX output formatting for mathematical expressions
- [ ] Export results as PDF or image
- [ ] Variable history tracking and visualization
- [ ] Syntax highlighting in editor
- [ ] Expression validation before compilation

## 💻 Browser Compatibility

This project works in all modern browsers:

- ✅ Chrome/Chromium 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+

## 📝 License

This is an educational project. Feel free to use, modify, and learn from it!

## 🤝 Contributing

Found a bug or have an enhancement? The code is well-documented and organized for easy modifications. Each component (Lexer, Parser, Interpreter) is cleanly separated.

## 📖 References

- **Compiler Design**: Classic compiler theory and design patterns
- **Operator Precedence**: Standard mathematical operator precedence
- **Recursive Descent Parsing**: A practical approach to syntax analysis
- **Tree-Walking Interpreters**: Direct AST interpretation method

---

**Happy coding with the Mathematical DSL! 🧮✨**
