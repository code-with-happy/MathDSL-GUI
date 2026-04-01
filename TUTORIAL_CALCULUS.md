# Quick Start: Using Differentiation & Integration

## 🎯 Getting Started

The upgraded DSL compiler now includes **symbolic differentiation** and **symbolic integration**. Here's how to use them!

---

## 📖 Tutorial: Differentiation

### What is Differentiation?

Differentiation finds the **rate of change** of a function. The derivative `f'(x)` tells you how fast a function changes at any point.

### Syntax

```
diff(expression)
```

### Examples

#### Example 1: Simple Power

```
diff(x^2)
```

**Result**: `2*x`

**Why**: Using the power rule: if `f(x) = x^n`, then `f'(x) = n*x^(n-1)`

#### Example 2: Polynomial

```
diff(x^3 + 2*x^2 - 5*x + 7)
```

**Result**: `(3*x^2 + (2*(2*x) + 0) - 5)`

**Why**: The sum rule lets us differentiate each term separately

#### Example 3: Trigonometric

```
diff(sin(x))
```

**Result**: `cos(x)`

```
diff(cos(x))
```

**Result**: `-sin(x)`

**Why**: These are fundamental calculus rules

#### Example 4: Product

```
diff(x^2 * sin(x))
```

**Result**: `(x^2 * cos(x) + sin(x) * (2*x))`

**Why**: Product rule: `d/dx(f*g) = f'*g + f*g'`

### Common Patterns

| Expression | Derivative | Rule                 |
| ---------- | ---------- | -------------------- |
| `x`        | `1`        | Power rule with n=1  |
| `x^2`      | `2*x`      | Power rule with n=2  |
| `x^3`      | `3*x^2`    | Power rule with n=3  |
| `sin(x)`   | `cos(x)`   | Trig rule            |
| `cos(x)`   | `-sin(x)`  | Trig rule            |
| `2*x`      | `2`        | Constant multiple    |
| `5`        | `0`        | Constant (no change) |

---

## 📖 Tutorial: Integration

### What is Integration?

Integration is the **reverse of differentiation**. It finds the **accumulated area** under a curve. The integral `∫f(x)dx` tells you the total accumulation.

### Syntax

```
integrate(expression)
```

### Important Note

All integrals include the **constant of integration** (+ C) because there are infinitely many functions that have the same derivative!

### Examples

#### Example 1: Simple Power

```
integrate(x)
```

**Result**: `x^2/2 + C`

**Why**: Using the power rule: `∫x^n dx = x^(n+1)/(n+1) + C`

#### Example 2: Polynomial with Constant

```
integrate(5*x)
```

**Result**: `5*x^2/2 + C`

**Why**: Constant multiple rule: `∫c*f dx = c*∫f dx`

#### Example 3: Higher Power

```
integrate(x^2)
```

**Result**: `x^3/3 + C`

#### Example 4: Trigonometric

```
integrate(sin(x))
```

**Result**: `-cos(x) + C`

```
integrate(cos(x))
```

**Result**: `sin(x) + C`

**Why**: These are fundamental calculus integration rules

#### Example 5: Reciprocal

```
integrate(1/x)
```

**Result**: `log(x) + C`

**Why**: Special case - the integral of 1/x is the natural logarithm

### Common Patterns

| Expression | Integral      | Rule                      |
| ---------- | ------------- | ------------------------- |
| `x`        | `x^2/2 + C`   | Power rule                |
| `x^2`      | `x^3/3 + C`   | Power rule                |
| `sin(x)`   | `-cos(x) + C` | Trig rule                 |
| `cos(x)`   | `sin(x) + C`  | Trig rule                 |
| `2*x`      | `x^2 + C`     | Constant multiple + power |
| `5`        | `5*x + C`     | Integral of constant      |

---

## 🔗 Relationship Between Differentiation and Integration

They are **inverse operations**!

```
If d/dx of f(x) = g(x)
Then ∫g(x)dx = f(x) + C
```

### Example

```
# Start with a function
f(x) = x^3

# Differentiate it
diff(x^3)  →  3*x^2

# Integrate the derivative
integrate(3*x^2)  →  x^3 + C  (note the + C!)
```

---

## 🎓 Real-World Applications

### Physics: Motion

```
# Position function
position(t) = 5*t^2 + 10*t

# Velocity is the derivative of position
diff(5*t^2 + 10*t)  →  10*t + 10

# Distance traveled is the integral of velocity
integrate(10*t + 10)  →  5*t^2 + 10*t + C
```

### Economics: Cost Analysis

```
# Marginal cost (rate of change of total cost)
marginal_cost = 2*x + 5

# Total cost is the integral of marginal cost
integrate(2*x + 5)  →  x^2 + 5*x + C
```

### Medicine: Growth Rates

```
# Growth rate of bacteria population
growth_rate = 2*t

# Total population is integral of growth rate
integrate(2*t)  →  t^2 + C
```

---

## 💡 Tips & Tricks

### Tip 1: Constant Handling

Differentiation removes constants:

```
diff(x^2 + 100)  →  2*x  (the 100 disappears)
```

Integration adds a constant:

```
integrate(2*x)  →  x^2 + C  (+ C is added)
```

### Tip 2: Simplification

Results might not be fully simplified. For example:

```
diff(3*x)  →  3  (correct!)
diff(2*(x^2))  →  (2*(2*x) + 0)  (correct but not simplified)
```

### Tip 3: Limitation: Only Variables

Currently, diff() and integrate() only work with the variable `x`:

```
diff(x^2)  →  Works!
integrate(y^2)  →  Works! (treats y as independent variable)
```

### Tip 4: No Numerical Evaluation

The result is **symbolic**, not numerical:

```
diff(x^2)  →  2*x
# NOT a number like "5" or "42"
# It's a formula you can use for any value of x
```

---

## ⚙️ Module Architecture

When you use `diff()` or `integrate()`:

1. **Syntax Check** - ErrorHandler validates your expression
2. **Tokenization** - Lexer breaks it into tokens
3. **Parsing** - Parser builds an Abstract Syntax Tree (AST)
4. **Differentiation/Integration** - Applies calculus rules to the AST
5. **Display** - Shows the result in readable form

---

## 🐛 Debugging Tips

### Issue: Expression looks wrong

**Solution**: The result is mathematically correct but may not be simplified. This is intentional for educational purposes.

### Issue: "Unknown function" error

**Solution**: Check that you're only using supported functions:

- ✅ `sin`, `cos`, `log`, `sqrt`
- ❌ `tan`, `abs`, `exp` (not yet supported)

### Issue: "Unexpected '\*' at position..."

**Solution**: Check for syntax errors in your expression. Use parentheses to clarify:

- ❌ `x 2` (missing operator)
- ✅ `x * 2` (clear)

---

## 🚀 Advanced Usage

### Chaining Operations

```
# Differentiate, then evaluate at specific points
# Note: You need to do these separately for now

# First get the derivative
diff(x^2 + 3*x)  →  2*x + 3

# Then evaluate the derivative at x=5
x = 5
2*x + 3  →  Evaluates to 13
```

### Verifying Calculus Rules

```
# Verify power rule: d/dx(x^4) = 4*x^3
diff(x^4)  →  4*x^3  ✓

# Verify trig rule: d/dx(cos(x)) = -sin(x)
diff(cos(x))  →  -sin(x)  ✓

# Verify reciprocal rule: ∫(1/x)dx = ln(x) + C
integrate(1/x)  →  log(x) + C  ✓
```

---

## 📚 For Students

This tool helps you **learn calculus** by:

- ✅ Showing how differentiation rules work
- ✅ Demonstrating symbolic computation
- ✅ Allowing experimentation with functions
- ✅ Providing step-by-step rule application

**Try these**:

1. Take a function you know
2. Compute its derivative with `diff()`
3. Check your result manually
4. Repeat with integration

**Educational Value**: Understanding how to implement differentiation/integration in code deepens your understanding of the underlying math!

---

## 📖 Further Reading

To understand this better, learn about:

- **Power Rule**: Most common differentiation rule
- **Chain Rule**: How to handle composite functions
- **Product Rule**: Differentiation of multiplied functions
- **Fundamental Theorem of Calculus**: Relationship between differentiation and integration
- **Symbolic Computation**: Manipulating formulas with code

---

**Happy Calculating! 🧮**
