# Example Programs for Mathematical DSL

This file contains example programs you can copy and paste into the DSL compiler.
Each example demonstrates different features of the language.

## Basic Arithmetic

### Simple Math

```
2 + 3
4 * 5
10 - 7
20 / 4
```

### Operator Precedence

```
# This demonstrates PEMDAS/BODMAS
2 + 3 * 4
10 - 2 * 3 + 1
2 ^ 3 ^ 2
```

---

## Variables

### Simple Variable Assignment

```
x = 5
x + 10
x * 2
```

### Multiple Variables

```
width = 10
height = 5
area = width * height
perimeter = 2 * (width + height)
```

### Recalculation

```
radius = 5
circumference = 2 * 3.14159 * radius
area = 3.14159 * radius ^ 2
```

---

## Trigonometry

### Basic Trig

```
# sin(0) = 0, sin(π/2) ≈ 1
x = 0
sin(x)
cos(x)
sin(1.5708)
```

### Trig with Variables

```
angle = 0.7854
sine_value = sin(angle)
cosine_value = cos(angle)
sine_value + cosine_value
```

---

## Exponentiation

### Powers

```
2 ^ 3
2 ^ 4
10 ^ 2
```

### Right-Associative Property

```
# 2^3^2 = 2^(3^2) = 2^9 = 512
2 ^ 3 ^ 2
```

---

## Square Root

### Basic Square Root

```
sqrt(9)
sqrt(16)
sqrt(2)
sqrt(100)
```

### Pythagorean Theorem

```
# Calculate hypotenuse of a 3-4-5 triangle
a = 3
b = 4
c = sqrt(a ^ 2 + b ^ 2)
```

### Nested Functions

```
sqrt(sqrt(256))
```

---

## Natural Logarithm

### Basic Logarithm

```
log(1)
log(2.71828)
log(10)
```

### Logarithm with Calculations

```
x = 100
log(x)
log(x) / log(10)
```

---

## Calculus Examples

### Symbolic Differentiation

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

---

### Symbolic Integration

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

---

## Complex Expressions

### Quadratic Formula

```
# Solve: x^2 - 5x + 6 = 0
# Formula: x = (-b ± √(b²-4ac)) / 2a
# Using a=1, b=-5, c=6
a = 1
b = -5
c = 6
discriminant = b ^ 2 - 4 * a * c
x1 = (-b + sqrt(discriminant)) / (2 * a)
x2 = (-b - sqrt(discriminant)) / (2 * a)
```

### Physics: Free Fall Distance

```
# d = 0.5 * g * t^2
# where g = 9.8 m/s^2, t = 3 seconds
g = 9.8
t = 3
d = 0.5 * g * t ^ 2
```

### Physics: Kinetic Energy

```
# KE = 0.5 * m * v^2
# where m = 10 kg, v = 5 m/s
m = 10
v = 5
KE = 0.5 * m * v ^ 2
```

### Geometry: Sphere Volume

```
# V = (4/3) * π * r^3
pi = 3.14159
r = 5
volume = (4 / 3) * pi * r ^ 3
```

### Geometry: Cylinder Surface Area

```
# SA = 2*π*r^2 + 2*π*r*h
pi = 3.14159
r = 3
h = 10
lateral = 2 * pi * r * h
bases = 2 * pi * r ^ 2
total = lateral + bases
```

---

## Combinations and Complex Sequences

### Computing a Series

```
x = 2
term1 = x ^ 2
term2 = term1 + 3 * x
term3 = term2 - 1
term3
```

### Mathematical Constants (Approximations)

```
# π approximation
pi = 3.14159265
2 * pi

# e approximation
e = 2.71828183
1 / e
```

### Chained Operations

```
((2 + 3) * 4 - 5) / (6 - 1)
```

---

## Edge Cases and Error Examples

### These will produce errors:

```
# Division by zero (error)
5 / 0
```

```
# Undefined variable (error)
x + y
```

```
# Invalid function (error)
abs(5)
```

```
# Wrong number of arguments (error)
sqrt(1, 2)
```

```
# Domain error for sqrt (error)
sqrt(-1)
```

```
# Domain error for log (error)
log(0)
```

```
# Domain error for log (error)
log(-5)
```

---

## Tips for Writing DSL Programs

1. **Comments**: Use `#` to start a comment, everything after it on that line is ignored

   ```
   x = 5  # Set x to 5
   ```

2. **Variable Names**: Can contain letters, numbers, and underscores

   ```
   my_var = 10
   var2 = my_var / 2
   ```

3. **Floating Point**: Use decimal points for fractional numbers

   ```
   pi = 3.14159
   radius = 2.5
   ```

4. **Parentheses**: Use to override operator precedence

   ```
   2 + 3 * 4      # = 14 (multiplication first)
   (2 + 3) * 4    # = 20 (addition first)
   ```

5. **Function Arguments**: Functions take single arguments

   ```
   sin(x)         # ✓ Correct
   sin(x, y)      # ✗ Error - too many arguments
   sin(a + b)     # ✓ Correct - expression as argument
   ```

6. **Right Associativity of Power**: Exponentiation is right-associative

   ```
   2 ^ 3 ^ 2      # = 2^(3^2) = 2^9 = 512
   ```

7. **Unary Operators**: Can negate expressions
   ```
   -5
   -(2 + 3)
   -x
   ```

---

## Try It Out!

Copy any of these examples into the DSL compiler and run them. Modify the values and see how the results change. Experiment with combinations of operators and functions to deepen your understanding!
