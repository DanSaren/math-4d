/**
 * A small, safe language for formulas: "2exp(-3t) + sin(2t)/4".
 *
 * One string is used three ways, so they can never disagree:
 * it is evaluated to grade an answer, typeset with toTex, and checked by the tests.
 */

export type Node =
  | { type: 'num'; value: number }
  | { type: 'var'; name: string }
  | { type: 'neg'; arg: Node }
  | { type: 'bin'; op: '+' | '-' | '*' | '/' | '^'; left: Node; right: Node }
  | { type: 'call'; fn: string; arg: Node };

export type Scope = Record<string, number>;

const FUNCTIONS: Record<string, (x: number) => number> = {
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  exp: Math.exp,
  ln: Math.log,
  log: Math.log,
  sqrt: Math.sqrt,
  sinh: Math.sinh,
  cosh: Math.cosh,
  tanh: Math.tanh,
  arctan: Math.atan,
  atan: Math.atan,
  abs: Math.abs,
  /** The Heaviside unit step u(t - a). */
  u: (x) => (x >= 0 ? 1 : 0),
};

const CONSTANTS: Record<string, number> = { pi: Math.PI, e: Math.E };
const WORDS = [...Object.keys(FUNCTIONS), ...Object.keys(CONSTANTS)].sort((a, b) => b.length - a.length);

export class ParseError extends Error {}

type Token = { kind: 'num'; value: number } | { kind: 'name'; name: string } | { kind: 'op'; op: string };

function tokenize(source: string, vars: readonly string[]): Token[] {
  const text = source.replaceAll('−', '-').replaceAll('·', '*').replaceAll('π', 'pi').replaceAll('ω', 'w').replaceAll('**', '^');
  const names = [...WORDS, ...vars].sort((a, b) => b.length - a.length);
  const tokens: Token[] = [];
  let i = 0;
  while (i < text.length) {
    const rest = text.slice(i);
    const space = /^\s+/.exec(rest);
    if (space) {
      i += space[0].length;
      continue;
    }
    // A comma between digits is a decimal comma, as written in Norway.
    // Without variables, 5e-4 is scientific notation. With variables, e stays Euler's number.
    const number = (vars.length === 0 && /^(\d+([.,]\d+)?|\.\d+)e[+-]?\d+/i.exec(rest)) || /^(\d+([.,]\d+)?|\.\d+)/.exec(rest);
    if (number) {
      tokens.push({ kind: 'num', value: Number(number[0].replace(',', '.')) });
      i += number[0].length;
      continue;
    }
    if ('+-*/^()'.includes(rest[0] as string)) {
      tokens.push({ kind: 'op', op: rest[0] as string });
      i++;
      continue;
    }
    // A function name only counts as one when a parenthesis follows, so "u" may also be a variable.
    const name = names.find((n) => rest.startsWith(n) && (vars.includes(n) || !(n in FUNCTIONS) || /^\s*\(/.test(rest.slice(n.length))));
    if (!name) {
      const word = /^[a-zA-Z]+/.exec(rest)?.[0] ?? rest[0];
      const known = names.find((n) => rest.startsWith(n) && n in FUNCTIONS);
      throw new ParseError(known ? `Write ${known}( … ) with parentheses` : `“${word}” is not something I know here`);
    }
    tokens.push({ kind: 'name', name });
    i += name.length;
  }
  return tokens;
}

export function parse(source: string, vars: readonly string[] = []): Node {
  const tokens = tokenize(source, vars);
  let at = 0;
  const peek = () => tokens[at];
  const isOp = (op: string) => {
    const t = tokens[at];
    return t?.kind === 'op' && t.op === op;
  };

  function sum(): Node {
    let left = product();
    while (isOp('+') || isOp('-')) {
      const op = (tokens[at++] as { op: '+' | '-' }).op;
      left = { type: 'bin', op, left, right: product() };
    }
    return left;
  }
  function product(): Node {
    let left = unary();
    for (;;) {
      if (isOp('*') || isOp('/')) {
        const op = (tokens[at++] as { op: '*' | '/' }).op;
        left = { type: 'bin', op, left, right: unary() };
      } else {
        const t = peek();
        if (!t || (t.kind === 'op' && t.op !== '(')) return left;
        left = { type: 'bin', op: '*', left, right: power() };
      }
    }
  }
  function unary(): Node {
    if (isOp('-')) {
      at++;
      return { type: 'neg', arg: unary() };
    }
    if (isOp('+')) {
      at++;
      return unary();
    }
    return power();
  }
  function power(): Node {
    const base = atom();
    if (!isOp('^')) return base;
    at++;
    return { type: 'bin', op: '^', left: base, right: isOp('-') ? unary() : power() };
  }
  function group(): Node {
    if (!isOp('(')) throw new ParseError('An opening parenthesis is missing');
    at++;
    const inner = sum();
    if (!isOp(')')) throw new ParseError('A closing parenthesis is missing');
    at++;
    return inner;
  }
  function atom(): Node {
    const t = peek();
    if (!t) throw new ParseError('The expression is not finished');
    if (t.kind === 'num') {
      at++;
      return { type: 'num', value: t.value };
    }
    if (t.kind === 'op') {
      if (t.op === '(') return group();
      throw new ParseError(`Unexpected “${t.op}”`);
    }
    at++;
    if (t.name in FUNCTIONS && !vars.includes(t.name)) return { type: 'call', fn: t.name, arg: group() };
    return { type: 'var', name: t.name };
  }

  if (tokens.length === 0) throw new ParseError('Write an answer first');
  const tree = sum();
  if (at < tokens.length) throw new ParseError('There is something extra at the end');
  return tree;
}

export function evaluate(node: Node, scope: Scope = {}): number {
  switch (node.type) {
    case 'num':
      return node.value;
    case 'var': {
      const value = scope[node.name] ?? CONSTANTS[node.name];
      if (value === undefined) throw new Error(`No value for ${node.name}`);
      return value;
    }
    case 'neg':
      return -evaluate(node.arg, scope);
    case 'call':
      return (FUNCTIONS[node.fn] as (x: number) => number)(evaluate(node.arg, scope));
    case 'bin': {
      const a = evaluate(node.left, scope);
      const b = evaluate(node.right, scope);
      if (node.op === '+') return a + b;
      if (node.op === '-') return a - b;
      if (node.op === '*') return a * b;
      if (node.op === '/') return a / b;
      return a ** b;
    }
  }
}

/** Turns a formula into a function of one variable. */
export function compile(source: string, variable: string, fixed: Scope = {}): (x: number) => number {
  const tree = parse(source, [variable, ...Object.keys(fixed)]);
  return (x) => evaluate(tree, { ...fixed, [variable]: x });
}

/** Folds the noise that generated formulas contain: 1·x, x + 0, a − (−b). */
function tidy(node: Node): Node {
  if (node.type === 'call') return { ...node, arg: tidy(node.arg) };
  if (node.type === 'neg') {
    const arg = tidy(node.arg);
    if (arg.type === 'neg') return arg.arg;
    if (arg.type === 'num' && arg.value === 0) return arg;
    return { type: 'neg', arg };
  }
  if (node.type !== 'bin') return node;
  const left = tidy(node.left);
  const right = tidy(node.right);
  const is = (n: Node, v: number) => n.type === 'num' && n.value === v;
  switch (node.op) {
    case '+':
      if (is(left, 0)) return right;
      if (is(right, 0)) return left;
      if (right.type === 'neg') return { type: 'bin', op: '-', left, right: right.arg };
      break;
    case '-':
      if (is(right, 0)) return left;
      if (is(left, 0)) return tidy({ type: 'neg', arg: right });
      if (right.type === 'neg') return { type: 'bin', op: '+', left, right: right.arg };
      break;
    case '*':
      if (is(left, 0) || is(right, 0)) return { type: 'num', value: 0 };
      if (is(left, 1)) return right;
      if (is(right, 1)) return left;
      if (left.type === 'neg') return tidy({ type: 'neg', arg: { type: 'bin', op: '*', left: left.arg, right } });
      if (right.type === 'neg') return tidy({ type: 'neg', arg: { type: 'bin', op: '*', left, right: right.arg } });
      break;
    case '/':
      if (is(right, 1)) return left;
      if (is(left, 0)) return left;
      if (left.type === 'neg') return tidy({ type: 'neg', arg: { type: 'bin', op: '/', left: left.arg, right } });
      break;
    case '^':
      if (is(right, 1)) return left;
      break;
  }
  return { type: 'bin', op: node.op, left, right };
}

const NAMES: Record<string, string> = { pi: '\\pi', w: '\\omega', e: 'e' };
const level = (n: Node): number => (n.type === 'bin' ? { '+': 1, '-': 1, '*': 2, '/': 4, '^': 3 }[n.op] : n.type === 'neg' ? 1 : 4);
const wrap = (tex: string) => `\\left(${tex}\\right)`;
const numberTex = (v: number) => (Number.isInteger(v) ? String(v) : String(Number(v.toPrecision(7))));

function render(node: Node): string {
  switch (node.type) {
    case 'num':
      return numberTex(node.value);
    case 'var':
      return NAMES[node.name] ?? (node.name.length > 1 ? `${node.name[0]}_{${node.name.slice(1)}}` : node.name);
    case 'neg':
      return `-${level(node.arg) <= 1 ? wrap(render(node.arg)) : render(node.arg)}`;
    case 'call': {
      const arg = render(node.arg);
      if (node.fn === 'exp') return `e^{${arg}}`;
      if (node.fn === 'sqrt') return `\\sqrt{${arg}}`;
      if (node.fn === 'abs') return `\\left|${arg}\\right|`;
      if (node.fn === 'u') return `u(${arg})`;
      const name = { ln: '\\ln', log: '\\ln', atan: '\\arctan' }[node.fn] ?? `\\${node.fn}`;
      return node.arg.type === 'bin' && node.arg.op === '/' ? `${name}\\!${wrap(arg)}` : `${name}(${arg})`;
    }
    case 'bin': {
      const { op, left, right } = node;
      if (op === '/') return `\\frac{${render(left)}}{${render(right)}}`;
      if (op === '^') {
        const bare = left.type === 'num' || left.type === 'var';
        if (left.type === 'call' && !['exp', 'sqrt', 'abs', 'u'].includes(left.fn)) {
          const [name, ...rest] = render(left).split(/(?=\(|\\!)/);
          return `${name}^{${render(right)}}${rest.join('')}`;
        }
        return `${bare ? render(left) : wrap(render(left))}^{${render(right)}}`;
      }
      if (op === '*') {
        const side = (n: Node) => (level(n) <= 1 ? wrap(render(n)) : render(n));
        const a = side(left);
        const b = side(right);
        const digits = /^\d/.test(b) || (/\d$/.test(a) && /^\\frac/.test(b));
        if (digits) return `${a} \\cdot ${b}`;
        if (/^[a-zA-Z]/.test(b)) return /\d$/.test(a) ? a + b : `${a} ${b}`;
        return `${a}\\,${b}`;
      }
      const r = level(right) <= 1 && op === '-' ? wrap(render(right)) : render(right);
      return `${render(left)} ${op} ${r}`;
    }
  }
}

export const nodeToTex = (node: Node): string => render(tidy(node));
/** Typesets a formula. Throws if the formula cannot be read. */
export const toTex = (source: string, vars: readonly string[] = []): string => nodeToTex(parse(source, vars));
