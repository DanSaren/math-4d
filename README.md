# Math 4D

An interactive study companion for **TMA4135 Matematikk 4D** at NTNU: numerical methods, Laplace transforms, Fourier analysis and partial differential equations.

**Open it: <https://dansaren.github.io/math-4d/>**

- **Lessons** with short explanations, recipes for each type of calculation, and worked examples that unfold step by step.
- **24 interactive figures** that you can drag, slide and play. Many of them follow along while a solution unfolds.
- **Practice questions** with new numbers every time, hints and full solutions. Answers can be written in any correct form.
- **Mock exams** drawn from the skills that can come on the exam.
- **All twelve exercise sheets** with solutions, and a list of the mistakes in the official solution sheets.

Progress is stored in the browser only. There is no account and no server.

## Development

Node 22.18 or newer.

```sh
npm install
npm run dev      # development server
npm run check    # lint, types and unit tests
npm run build    # production build in dist/
npm run e2e      # browser tests on dist/ (needs Chrome, Chromium or Firefox; set BROWSER_PATH if it is not found)
```

Every push to `main` is checked and then published to GitHub Pages by [`site.yml`](.github/workflows/site.yml).

## Structure

| Folder           | Contents                                                                                      | May depend on              |
| ---------------- | --------------------------------------------------------------------------------------------- | -------------------------- |
| `src/math`       | Numerics: formula parser, integration, interpolation, Runge–Kutta, Fourier, example functions | nothing                    |
| `src/content`    | Lessons, question generators, exercise sheets, formulas. Plain data, no React and no browser  | `math`                     |
| `src/visuals`    | One component per figure, registered by id                                                    | `math`, `components`       |
| `src/components` | Plotting kit, controls, step player, question card                                            | `content`, `math`, `state` |
| `src/state`      | Progress, exam and theme stores                                                               | `content`                  |
| `src/pages`      | One component per page                                                                        | everything above           |

### Adding things

- **A lesson:** add it to a topic in `src/content/topics`. It shows up in the menu, the progress and the tests by itself.
- **A question:** add a generator in `src/content/questions`, refer to it from its lesson with a `check` block, and write an independent check in `tests/verify.ts`. The tests fail until all three exist.
- **A figure:** describe its props in `src/content/visuals.ts`, write the component, and register it in `src/visuals/index.tsx`. The compiler points out what is missing.

## How the mathematics is kept correct

- The formula that grades an answer is the same string that is typeset in the solution, so they cannot disagree.
- Every question generator has a second, independent check. A differential equation is verified by inserting the solution, a transform by numerical integration, a method by running it. Each check runs on 60 random versions of the question.
- The answers to the exercise sheets are recomputed in `tests/course.test.ts`. That is how the mistakes in the official solutions were found.
- The functions behind the figures are tested in `tests/examples.test.ts`.

The conventions are those of the course and of Kreyszig, _Advanced Engineering Mathematics_, 10th edition: $a_0$ is the mean value, the Fourier transform has the factor $1/\sqrt{2\pi}$, and the DFT has no factor $1/N$.

This is an unofficial student project. The course's own PDF files are copyrighted and are not part of this repository.
