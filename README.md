# Amer Karim — Polarisation of Light

Two polarising sheets, the intensity that gets through them, and the angle at which a reflection comes off
completely polarised. The case that surprises students, two crossed sheets stopping the light but a third sheet
between them letting an eighth through, is the one the stack card is built around.

Live page: <https://amerkarim2.github.io/Amer-Karim-Polarisation-of-Light/>

Repo: <https://github.com/amerkarim2/Amer-Karim-Polarisation-of-Light>

Every number on the page comes from `lib.js`, the same file the test suite runs, so the page and the tests
cannot drift apart.

## What it does

- **Two sheets.** Malus law, I = I₀ cos²θ, with the angle taken modulo half a turn so 240 degrees behaves like 60
  and −60 behaves like 60. Parallel sheets pass everything, crossed sheets pass nothing, and the page says which
  case it is in rather than only printing a number.
- **A stack.** Unpolarised light loses half at the first sheet, and every sheet after that obeys Malus against the
  one before it. Three sheets at 0, 45 and 90 degrees leave an eighth, which is the counter-intuitive result: the
  first and last are crossed, and the light still gets through because of the one in the middle.
- **The Brewster angle.** tan θ = n₂ / n₁, with the refracted angle shown next to it and Snell's law used to
  recover the index as a check on the arithmetic.
- **The angle for a given fraction.** The inverse of Malus, so a question that starts from "half the light" can be
  worked backwards.

## The relations, written down so the code can be checked against it

| Quantity | Relation |
| --- | --- |
| Malus law | I = I₀ cos²θ |
| first sheet, unpolarised light | I = I₀ / 2 |
| each later sheet | Malus against the previous sheet's direction |
| Brewster angle | tan θB = n₂ / n₁, and the reflected and refracted rays are at 90° |
| angle for a fraction | θ = arccos √f |

## Tests

```bash
npm test
```

Eight groups, no dependencies:

1. Malus law between two polaroids, parallel and crossed
2. the angle taken modulo half a turn, including 240 and −60
3. a stack of sheets, with the three-sheet case and the two crossed sheets that stop everything
4. the Brewster angle for glass and water, with Snell's law recovering the index
5. the inverse, from a fraction back to an angle
6. the stack keeping its own bookkeeping: the incident light recorded, the angle between neighbours, and the
   intensity only ever falling
7. what the tool refuses: a negative intensity, a non-numeric angle, an empty stack, a non-numeric angle inside a
   stack, a zero or negative index, a fraction outside zero to one
8. the library on its own in a bare context with no module around it, the page wired to the functions it calls, and
   the check that the page works its defaults out on load

CI runs the suite on Node 18, 20 and 22, syntax-checks the library, and checks that the page still loads
`lib.js` and still calls the library.

## Files

- `lib.js` — Malus law, the stack, the Brewster angle and its inverse. No DOM, usable from Node.
- `index.html` — the page. Arabic right to left, every value and unit inside one left-to-right span.
- `test/polarisation.test.mjs` — the suite.

## Licence

MIT, Amer Karim, 2026.