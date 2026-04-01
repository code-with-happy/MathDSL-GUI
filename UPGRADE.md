# DSL Compiler Upgrade Documentation

## Overview

The Mathematical DSL Compiler has been significantly upgraded with a **modular architecture**, **comprehensive error handling**, and **advanced mathematical capabilities** including symbolic differentiation and integration.

---

## 🏗️ Architecture Improvements

### Before: Monolithic Design

Previously, the entire compiler was in a single `dsl.js` file (~860 lines) with all logic mixed together:

- Lexer code
- Parser code
- Interpreter code
- UI code

**Problems**: Difficult to maintain, hard to extend, no separation of concerns.

### After: Modular Architecture

Now organized into **7 separate modules**, each with a single responsibility:

#### Core Compiler Modules

1. **`errorHandler.js`** - Error detection and reporting
2. **`lexer.js`** - Tokenization (Phase 1)
3. **`parser.js`** - AST generation (Phase 2)
4. **`interpreter.js`** - Evaluation (Phase 3)

#### Advanced Math Modules

5. **`differentiation.js`** - Symbolic differentiation
6. **`integration.js`** - Symbolic integration

#### Orchestration

7. **`dsl.js`** - Main orchestrator coordinating all phases

### Benefits of Modular Architecture

✅ **Maintainability**: Each module is focused and easy to understand
✅ **Extensibility**: Easy to add new modules (e.g., linear algebra, statistics)
✅ **Reusability**: Modules can be used independently
✅ **Testing**: Each module can be tested in isolation
✅ **Collaboration**: Multiple developers can work on different modules
✅ **Performance**: Unused modules don't have to be loaded

---

## 🆕 New Features

### 1. Comprehensive Error Handling

#### Error Handler Module (`errorHandler.js`)

Provides detailed error detection across all phases:

| Error Type            | Detection             | Example                                           |
| --------------------- | --------------------- | ------------------------------------------------- |
| **Syntax Errors**     | Unmatched parentheses | `sin(5 +` → "Missing ')'"                         |
| **Operator Errors**   | Consecutive operators | `5 * * 3` → "Unexpected '\*'"                     |
| **Variable Errors**   | Undefined variables   | `x + y` (y undefined) → "Undefined variable: 'y'" |
| **Function Errors**   | Invalid functions     | `abs(5)` → "Unknown function"                     |
| **Argument Errors**   | Wrong arg count       | `sin()` → "Expected 1 argument, got 0"            |
| **Domain Errors**     | Invalid domains       | `sqrt(-1)` → "Must be non-negative"               |
| **Arithmetic Errors** | Division by zero      | `5 / 0` → "Division by zero"                      |

#### Error Messages Include

- **Type**: Category of error
- **Message**: Clear, user-friendly description
- **Position**: Where in the code the error occurred
- **Details**: Additional context and suggestions

**Example UI**:

```
Reference Error: Undefined variable: 'y'
(at position 4)
Variable 'y' has not been assigned a value
```

### 2. Symbolic Differentiation

#### Differentiator Module (`differentiation.js`)

**Implemented Rules**:

- ✅ Power Rule: `d/dx(x^n) = n*x^(n-1)`
- ✅ Sum Rule: `d/dx(f + g) = df/dx + dg/dx`
- ✅ Product Rule: `d/dx(f*g) = f*dg/dx + g*df/dx`
- ✅ Quotient Rule: `d/dx(f/g) = (g*df/dx - f*dg/dx) / g^2`
- ✅ Chain Rule: `d/dx(f(g)) = f'(g)*g'`
- ✅ Trig Functions: `d/dx(sin(x)) = cos(x)`, etc.
- ✅ Variable Containment: Determines if expression depends on differentiation variable

**Usage**:

```
diff(x^2)           → 2*x
diff(3*x)           → 3
diff(x^3 + 2*x)     → (3*x^2 + 2)
diff(sin(x))        → cos(x)
diff(cos(x))        → -sin(x)
diff(x^2 * sin(x))  → (x^2 * cos(x) + sin(x) * (2*x))
```

**Implementation Details**:

- Creates derivative AST without numerical evaluation
- Handles complex expressions through recursive traversal
- Automatically applies appropriate rules based on expression structure
- Returns AST that can be displayed symbolically or evaluated

### 3. Symbolic Integration

#### Integrator Module (`integration.js`)

**Implemented Rules**:

- ✅ Power Rule: `∫x^n dx = x^(n+1)/(n+1) + C`
- ✅ Sum Rule: `∫(f + g) dx = ∫f dx + ∫g dx`
- ✅ Constant Multiple: `∫c*f dx = c*∫f dx`
- ✅ Trig Functions: `∫sin(x) dx = -cos(x) + C`, etc.
- ✅ Special Cases: `∫(1/x) dx = log(x) + C`
- ✅ Constant of Integration: Automatically adds `+ C`

**Usage**:

```
integrate(x)         → x^2/2 + C
integrate(2*x)       → x^2 + C
integrate(x^2)       → x^3/3 + C
integrate(sin(x))    → -cos(x) + C
integrate(cos(x))    → sin(x) + C
integrate(1/x)       → log(x) + C
```

**Limitations** (By Design - Educational):

- ❌ Does not implement integration by substitution
- ❌ Does not implement integration by parts
- ❌ Only handles simple cases

**Future Enhancements**:

- [ ] Integration by substitution
- [ ] Integration by parts
- [ ] Rational function integration
- [ ] Numerical integration (Simpson's rule, etc.)

---

## 🔧 Technical Improvements

### Error Handler Module Exports

```javascript
class DSLError extends Error {
    // Extends standard Error with:
    // - type: error category
    // - position: location in input
    // - details: additional context
    formatForDisplay()  // Format for UI display
}

const ErrorHandler = {
    validateSyntax(input)
    validateTokens(tokens)
    checkParentheses(input)
    checkInvalidOperators(tokens)
    checkUndefinedVariable(varName, variables)
    checkInvalidFunction(funcName, argCount)
    checkDomainError(funcName, value)
    checkDivisionByZero(divisor)
}
```

### Differentiator Module Exports

```javascript
class Differentiator {
    constructor(variable = 'x')
    differentiate(node)          // Main API
    astToString(node)            // Convert AST to display string
    containsVariable(node)       // Check if node depends on variable
}
```

### Integrator Module Exports

```javascript
class Integrator {
    constructor(variable = 'x')
    integrate(node)              // Main API
    astToString(node)            // Convert AST to display string
    containsVariable(node)       // Check if node depends on variable
}
```

### Main Orchestrator

```javascript
class DSLCompiler {
    compile(input)               // Run full pipeline
    handleDifferentiation()      // Process diff() commands
    handleIntegration()          // Process integrate() commands
    static compile(sourceCode)   // Static convenience method
}
```

---

## 📊 Module Dependencies

```
┌────────────────────┐
│   index.html       │ (Loads all modules in order)
└────────┬───────────┘
         │
    ┌────┴──────────┬──────────────┬──────────────┬──────────────┬────────────────┐
    ↓               ↓              ↓              ↓              ↓                 ↓
┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌────────────────┐  ┌────────────────┐
│ Error    │  │ Lexer    │  │ Parser   │  │Interp.  │  │Differentiation │  │ Integration    │
│ Handler  │  │          │  │          │  │         │  │                │  │                │
└──────────┘  └──────────┘  └──────────┘  └──────────┘  └────────────────┘  └────────────────┘
    │             │            │

             ↗    ↓    ↖
    ┌───────────────────────┐
    │   dsl.js (Main        │
    │   Orchestrator)       │
    └───────────────────────┘
           │
           ↓
    ┌──────────────┐
    │   UI Code    │
    └──────────────┘
```

### Load Order (Critical)

1. `errorHandler.js` - No dependencies
2. `lexer.js` - No dependencies
3. `parser.js` - Depends on: none, defines AST nodes
4. `interpreter.js` - Depends on: none
5. `differentiation.js` - Depends on: AST nodes from parser.js
6. `integration.js` - Depends on: AST nodes from parser.js
7. `dsl.js` - Depends on: All of the above

---

## 🔄 Compilation Pipeline Flow

```
Input: "diff(x^2)"
    ↓
[Phase 0: Error Validation]
  ErrorHandler.validateSyntax() → Check parentheses
  ErrorHandler.validateTokens() → Check token sequence
    ↓
[Phase 1: Lexical Analysis]
  Lexer.tokenize()
  Output: [{ type: 'IDENTIFIER', value: 'diff' }, ...]
    ↓
[Phase 2: Syntax Analysis]
  Parser.parse()
  Output: ProgramNode([ FunctionCallNode('diff', [BinaryOpNode(...)]) ])
    ↓
[Phase 3: Special Command Detection]
  Is first statement diff() or integrate()?
  YES → handleDifferentiation() OR handleIntegration()
    ↓
[Differentiation Phase]
  Differentiator.differentiate(expr_ast)
  Apply calculus rules
  Output: Derivative AST in symbolic form
    ↓
Display Result:
  Expression: x^2
  Derivative: 2*x
```

---

## 🚀 Performance Implications

### Strengths

- ✅ **Modular loading**: Only needed modules are executed
- ✅ **Lazy evaluation**: Differentiation/Integration only run when called
- ✅ **Efficient AST**: No redundant tree copies
- ✅ **Symbol tables**: O(1) variable lookups

### Considerations

- ⚠️ **Module loading**: 7 HTTP requests (can be bundled/minified for production)
- ⚠️ **Complex expressions**: Differentiation of deeply nested expressions may be slow
- ⚠️ **Large programs**: Many statements increase memory usage

### Optimization Opportunities

- [ ] Minification and bundling
- [ ] AST simplification after differentiation
- [ ] Memoization of derivative calculations
- [ ] Lazy module loading

---

## 🔗 Integration with Existing Code

### No Breaking Changes

All existing DSL code continues to work unchanged:

```
x = 5
y = 10
sqrt(x ^ 2 + y ^ 2)
```

### New Functionality

Add descriptive lines:

```
# Regular expressions work as before
result = (3 + 4) * 2

# New: Symbolic differentiation
diff(x^2 + 3*x + 5)

# New: Symbolic integration
integrate(sin(x) + cos(x))
```

---

## 📈 Code Statistics

### Module Sizes (Approximate)

- `errorHandler.js` - ~280 lines
- `lexer.js` - ~200 lines
- `parser.js` - ~350 lines
- `interpreter.js` - ~280 lines
- `differentiation.js` - ~450 lines
- `integration.js` - ~420 lines
- `dsl.js` - ~420 lines (new orchestrator)
- **Total** - ~2400 lines (vs: 860 lines in monolithic version)

### Increase in Functionality

- **From**: 3 compiler phases + basic evaluation
- **To**: 3 compiler phases + evaluation + differentiation + integration + error handling
- **Features Added**: ~60% new calc capability in modular design

---

## 🧪 Testing Recommendations

### Unit Testing (Per Module)

#### Lexer Tests

```javascript
// Test: Tokenize expression
lexer = new Lexer("x^2 + 3*x");
tokens = lexer.tokenize();
assert(tokens.length === 7);
```

#### Parser Tests

```javascript
// Test: Parse power expression
const parser = new Parser(tokens);
const ast = parser.parse();
assert(ast.statements[0].constructor.name === "BinaryOpNode");
```

#### Differentiator Tests

```javascript
// Test: Power rule
const ast = new BinaryOpNode(...);
const diff = new Differentiator('x').differentiate(ast);
const result = diff.astToString(diff);
assert(result.includes('2') && result.includes('*')); // 2*x
```

### Integration Testing

```javascript
// Full pipeline test
const compiler = new DSLCompiler();
const result = compiler.compile("diff(x^2)");
assert(result.type === "success");
assert(result.derivative.includes("2*x"));
```

---

## 📚 Developer Guide

### Adding a New Compiler Phase

1. Create new module file: `myfeature.js`
2. Define class with single public method:
   ```javascript
   class MyFeature {
       process(input) { ... return output; }
   }
   ```
3. Update HTML to load in correct order
4. Update `dsl.js` orchestrator to call your module
5. Add UI code to display results

### Adding New Functions

**To add `abs()` function**:

1. **Error Handler** (`errorHandler.js`):

   ```javascript
   'abs': 1  // Add to validFunctions
   ```

2. **Interpreter** (`interpreter.js`):

   ```javascript
   if (func === "abs") {
     return { type: "number", value: Math.abs(argValue) };
   }
   ```

3. **Differentiator** (`differentiation.js`):

   ```javascript
   if (func === "abs") {
     // d/dx(abs(u)) = sign(u) * du/dx
     // Implementation...
   }
   ```

4. **Integrator** (`integration.js`):
   ```javascript
   if (func === "abs") {
     // Integration of absolute value
     // Implementation...
   }
   ```

---

## 🔐 Quality Assurance

### Code Review Checklist

- [ ] Module has single responsibility
- [ ] Comments explain complex logic
- [ ] Error handling included
- [ ] No global state (except UI binding)
- [ ] Tested with edge cases
- [ ] Consistent naming conventions
- [ ] No console.log in production code

### Common Issues

| Issue                                    | Solution                                       |
| ---------------------------------------- | ---------------------------------------------- |
| Module not found                         | Check HTML script load order                   |
| TypeError: Differentiator is not defined | Ensure differentiation.js loaded before dsl.js |
| Syntax errors in diff output             | Check astToString method                       |
| Simplification errors                    | Review differentiation rules                   |

---

## 🎓 Educational Value

This upgrade demonstrates:

### Computer Science

- Modular programming
- Separation of concerns
- Software architecture patterns
- API design
- Error handling strategies

### Mathematics

- Symbolic computation
- Calculus rules as algorithms
- AST-based expression manipulation
- Mathematical notation to code

### Web Development

- Module loading strategies
- Event-driven architecture
- Dynamic HTML generation
- Error reporting UI patterns

---

## 📝 Version History

### v2.0 (Current - Modular with Calculus)

- ✨ **NEW**: 7 modular components
- ✨ **NEW**: Symbolic differentiation
- ✨ **NEW**: Symbolic integration
- ✨ **NEW**: Comprehensive error handling
- 🔄 **REFACTORED**: Main dsl.js as orchestrator
- 📚 **ADDED**: This upgrade guide

### v1.0 (Previous - Monolithic)

- Basic lexer, parser, interpreter
- 4 mathematical functions
- Variable support
- Token display

---

## 🚀 Future Roadmap

### Short Term

- [ ] Unit tests for each module
- [ ] Simplification of derivative expressions
- [ ] Multi-variable support for diff()

### Medium Term

- [ ] Advanced integration techniques
- [ ] Numerical methods module
- [ ] Series expansion support
- [ ] Matrix operations module

### Long Term

- [ ] Compiler-to-code-generator (generate C/Python)
- [ ] IDE with syntax highlighting
- [ ] Graph plotting and visualization
- [ ] Step-by-step solver/tutor mode

---

**End of Upgrade Documentation**
