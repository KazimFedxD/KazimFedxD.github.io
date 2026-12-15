import type { BlogPost } from "./types"

export const fxdcParserPost: BlogPost = {
  slug: "custom-lexer-parser-python-serialization",
  title: "Designing a Hand-Built Lexer, Recursive-Descent Parser, and Type-Safe Object Serializer in Pure Python",
  shortTitle: "Hand-Built Lexers & Serializers in Py",
  description:
    "Engineering guide by Kazim Abbas (FedxD): building the FxDC and FxPy custom lexers, recursive-descent parsers, and descriptor-safe Python serialization.",
  leadAnswer:
    "When JSON lacks native custom classes and Python pickle introduces arbitrary code execution risks, a hand-built lexer and recursive-descent parser can bridge the gap cleanly. In FedxD Data Container (FxDC) and FxPy, pure Python tokenization, explicit class registration, and descriptor validation deliver 0.043ms average parse latency with zero runtime dependencies.",
  category: "Compilers & Python",
  datePublished: "2026-11-28",
  dateModified: "2026-12-15",
  readingTimeMinutes: 12,
  keywords: [
    "Python Lexer",
    "Recursive Descent Parser",
    "Python Serialization",
    "Descriptor Protocol",
    "FxDC",
    "FxPy",
    "AST Interpreter",
    "PyPI",
    "Kazim Abbas",
  ],
  ogImage: "/og/blog/custom-lexer-parser-python-serialization.png",
  relatedProjects: [
    {
      slug: "fedxd-data-container-fxdc",
      label: "FedxD Data Container (FxDC) case study",
      context: "The live PyPI serialization library with 0.043ms average parse and 0.017ms serialize latency.",
    },
    {
      slug: "fxpy",
      label: "FxPy interpreted language case study",
      context: "The dynamically-typed interpreted language sharing our hand-built lexer and AST design principles.",
    },
    {
      slug: "fedxd-pipy",
      label: "FedxD-PiPy utility package",
      context: "Additional pure-Python tooling and package distribution experiments.",
    },
  ],
  relatedPosts: [
    {
      slug: "voice-first-ai-dialogue-django-channels",
      label: "Building a Real-Time Voice-First AI Dialogue Loop with Django Channels, Deepgram, Groq, and ElevenLabs",
    },
    {
      slug: "dual-surface-nextjs-static-export-portfolio",
      label: "Engineering a Dual-Surface Portfolio: Interactive Retro-OS and Zero-JS Static HTML",
    },
  ],
  sections: [
    {
      id: "why-another-format-and-hand-built-parser",
      heading: "Why Build a Custom Lexer and Serializer Instead of Wrapping JSON, YAML, or Pickle?",
      directAnswer:
        "JSON drops custom Python classes and comments, YAML introduces implicit type coercion quirks like the Norway problem, and Python's pickle module executes arbitrary code during deserialization. Building FxDC with a hand-written lexer and parser gives explicit inline type annotations, safe opt-in class reconstruction, human-readable diffs, and zero third-party runtime dependencies.",
      paragraphs: [
        "Every Python developer eventually hits the serialization triangle of pain. If you choose JSON (RFC 8259), your data is safe and portable, but you cannot write inline comments, you cannot preserve custom domain classes without writing repetitive `default` and `object_hook` adapters, and deeply nested payloads become noisy braces. If you choose YAML, comments work, yet the YAML 1.1/1.2 specification is notoriously large and subtle (for instance, unquoted `NO` or `on` coercing to booleans in older loaders). If you choose Python's built-in `pickle`, custom classes round-trip effortlessly — at the unacceptable cost of remote code execution on untrusted input, a warning Python's own documentation puts in a red banner at the top of the page.",
        "FedxD Data Container (FxDC) was built to occupy the clean middle ground: an indentation-based plain-text format that reads naturally in Git diffs, supports `#` comments and inline type hints (`port|int = 8080`, `user|User = ...`), and reconstructs custom Python classes **only** when those classes are explicitly registered via `@Config.add_class`.",
        "We chose a hand-built lexer and recursive-descent parser over parser generators (like PLY, Lark, or ANTLR) for three concrete engineering reasons: zero install-time runtime dependencies for `pip install fxdc`, exact control over line/column syntax error diagnostics, and straightforward indentation tracking (`INDENT` / `DEDENT` tokens modeled directly on Python's own lexical grammar).",
      ],
      table: {
        caption: "Comparison of Python serialization formats against FxDC design goals",
        headers: ["Format", "Human Readable", "Comments", "Custom Python Classes", "Safe on Untrusted Input", "Runtime Dependencies"],
        rows: [
          ["JSON (stdlib)", "Moderate", "No", "Manual encoder/hook", "Yes", "0 (stdlib)"],
          ["YAML (PyYAML)", "High", "Yes", "Unsafe with FullLoader; verbose with SafeLoader", "Only with safe_load", "External C/Py package"],
          ["Pickle (stdlib)", "No (binary)", "No", "Automatic", "No — arbitrary code execution", "0 (stdlib)"],
          ["TOML (tomllib)", "High", "Yes", "No native class mapping", "Yes", "0 (Python 3.11+ read-only)"],
          ["FxDC (PyPI: fxdc)", "High (indentation)", "Yes", "Opt-in via @Config.add_class + hooks", "Yes — explicit class allowlist", "0 (pure Python 3.10+)"],
        ],
      },
      citations: [
        { label: "Python Official Docs — pickle Security Warning", url: "https://docs.python.org/3/library/pickle.html" },
        { label: "IETF RFC 8259 — The JavaScript Object Notation (JSON) Data Interchange Format", url: "https://datatracker.ietf.org/doc/html/rfc8259" },
      ],
    },
    {
      id: "two-phase-lexical-analysis",
      heading: "Designing an Indentation-Aware Lexer with Exact Line and Column Tracking",
      directAnswer:
        "Indentation-sensitive languages like Python, FxDC, and FxPy become simple to parse once the lexer converts leading whitespace into explicit `INDENT` and `DEDENT` tokens using an integer stack. Tracking `(line, column)` on every emitted token turns obscure parsing failures into actionable, pinpointed syntax errors.",
      paragraphs: [
        "Many first-time parser implementations mix character scanning with recursive structure building. That shortcut collapses as soon as you support multiline strings, inline comments, escaped characters, and nested indentation blocks. Separating lexical analysis (converting raw source characters into a flat stream of typed `Token` objects) from syntax analysis (building the AST or object graph) keeps both components small, testable, and easy to benchmark.",
        "In both FxDC and FxPy, the lexer maintains a single cursor index, current `line`, current `column`, and an `indent_stack = [0]`. At the start of every non-blank, non-comment line, the scanner counts leading spaces. If the count exceeds `indent_stack[-1]`, it pushes the new depth and emits one `INDENT` token. If the count is smaller, it pops the stack and emits one `DEDENT` token per popped level — raising a clean `IndentationError` with exact line and column coordinates if the column does not match any outer block boundary.",
        "That design mirrors CPython's own tokenizer specification and lets the downstream recursive-descent parser treat blocks identically to brace-delimited languages: `INDENT` plays the exact role of `{`, and `DEDENT` plays the exact role of `}`.",
      ],
      codeBlock: {
        language: "python",
        caption: "Core token representation and indentation stack pattern used in FxDC / FxPy",
        code: `from dataclasses import dataclass
from enum import Enum, auto


class TokenKind(Enum):
    IDENT = auto()
    PIPE = auto()       # | for inline type annotations: key|int = 42
    EQUALS = auto()
    STRING = auto()
    NUMBER = auto()
    NEWLINE = auto()
    INDENT = auto()
    DEDENT = auto()
    EOF = auto()


@dataclass(slots=True, frozen=True)
class Token:
    kind: TokenKind
    lexeme: str
    line: int
    column: int


def emit_indentation(indent: int, stack: list[int], line: int) -> list[Token]:
    tokens: list[Token] = []
    if indent > stack[-1]:
        stack.append(indent)
        tokens.append(Token(TokenKind.INDENT, "", line, 1))
        return tokens

    while indent < stack[-1]:
        stack.pop()
        tokens.append(Token(TokenKind.DEDENT, "", line, 1))

    if indent != stack[-1]:
        raise SyntaxError(f"Line {line}, col 1: inconsistent dedent to column {indent}")
    return tokens`,
      },
      subsections: [
        {
          heading: "Why `@dataclass(slots=True)` Matters in Pure-Python Lexers",
          paragraphs: [
            "Every key, operator, and literal in a configuration file or FxPy script allocates a `Token` object. In CPython 3.10+, adding `slots=True` eliminates per-instance `__dict__` allocation on every token, cutting memory footprint and speeding up attribute reads (`tok.kind`, `tok.lexeme`) inside tight parser loops. Combined with single-pass index scanning (avoiding repeated string slicing `source = source[1:]`, which turns O(N) tokenization into O(N^2) copying), pure Python tokenization stays remarkably fast.",
          ],
        },
      ],
      citations: [
        { label: "Python Official Docs — Lexical Analysis & Indentation", url: "https://docs.python.org/3/reference/lexical_analysis.html#indentation" },
        { label: "Python Official Docs — dataclasses (slots)", url: "https://docs.python.org/3/library/dataclasses.html" },
      ],
    },
    {
      id: "recursive-descent-and-type-hints",
      heading: "Recursive-Descent Parsing, Inline Type Hints, and Safe Class Reconstruction",
      directAnswer:
        "A recursive-descent parser maps each grammar production directly to one readable Python method. In FxDC, inline type tags (`name|type = value`) resolve through a strict allowlist registry: primitives convert deterministically, generics validate container elements, and custom classes instantiate only if previously registered via `@Config.add_class`.",
      paragraphs: [
        "Once tokenization emits `IDENT`, `PIPE`, `EQUALS`, `INDENT`, and `DEDENT`, the parser becomes a clean set of mutually recursive methods: `parse_document()`, `parse_entry()`, `parse_block()`, and `parse_value()`. Each method inspects `self.peek()` (one token of lookahead, LL(1)) and consumes tokens explicitly with `self.expect(kind)`, guaranteeing deterministic linear-time parsing without backtracking explosions.",
        "The real differentiator in FxDC is how type resolution interacts with custom Python classes. Primitive types like strings and numbers do not require explicit hints when unambiguous, whereas booleans, typed lists, dictionaries, and user-defined classes use inline hints (`timeout|float = 2.5` or `owner|User`). When the parser encounters a registered class type, it collects the nested indented block as a mapping of field names to recursively parsed values, checks whether the class defines a custom `__fromdata__` hook, and otherwise maps the fields cleanly into the class constructor.",
        "If an input file references an unregistered class name (for example, an attacker attempting to instantiate `os.system` or `subprocess.Popen` inside an untrusted `.fxdc` payload), the type resolver simply rejects the unknown type tag before any object is instantiated. Zero `eval()`, zero `exec()`, and zero dynamic module imports.",
      ],
      codeBlock: {
        language: "python",
        caption: "Opt-in class registration and safe round-trip serialization in FxDC",
        code: `import fxdc
from fxdc import Config, FxDCField


@Config.add_class
class ServiceConfig:
    host = FxDCField(str)
    port = FxDCField(int)
    retries = FxDCField(int, default=3)

    def __init__(self, host: str, port: int, retries: int = 3):
        self.host = host
        self.port = port
        self.retries = retries


cfg = ServiceConfig(host="127.0.0.1", port=8000, retries=5)
payload = fxdc.dumps(cfg)     # Human-readable indented .fxdc text
restored = fxdc.loads(payload) # Reconstructed ServiceConfig instance
assert isinstance(restored, ServiceConfig) and restored.port == 8000`,
      },
      subsections: [
        {
          heading: "Enforcing Runtime Field Types via Python's Descriptor Protocol",
          paragraphs: [
            "Python type annotations (`port: int`) are not enforced at runtime by the interpreter. In FxDC, `FxDCField` implements Python's Descriptor Protocol (`__set_name__`, `__get__`, `__set__`) so attribute validation runs automatically on both normal Python assignment and deserialization. Because `__set_name__` binds the field's attribute name at class-creation time, there is no metaclass boilerplate and validation errors point directly to the offending field name and expected type.",
          ],
        },
        {
          heading: "Direct `.fxdc` to JSON Conversion Without Intermediate Object Graphs",
          paragraphs: [
            "For interoperability with JavaScript frontends and REST pipelines, FxDC also ships `fxdc_to_json()`, which translates parsed token/value nodes directly into JSON output without hydrating custom Python class instances first. Skipping intermediate object construction reduces allocation churn when `.fxdc` files are used purely as human-edited config sources for external services.",
          ],
        },
      ],
      citations: [
        { label: "Python Official Docs — Descriptor HowTo Guide", url: "https://docs.python.org/3/howto/descriptor.html" },
      ],
    },
    {
      id: "benchmarks-and-interpreter-scaling",
      heading: "Measured Performance: FxDC Benchmarks vs. FxPy Tree-Walking Limits",
      directAnswer:
        "Benchmarked on CPython, FxDC achieves 0.043ms average parse time (23,528 parses/sec), 0.017ms average serialization (58,116 ops/sec), and 0.048ms simple dict round-trips. In contrast, our companion language FxPy shows where tree-walking interpreters hit their ceiling: under 500 lines runs in under 100ms, while scripts past 5,000 lines slow down to multi-second execution.",
      paragraphs: [
        "Engineering claims are only useful when backed by measured numbers rather than adjectives like 'blazing fast.' Across our own projects, benchmarking both FxDC (a data format parser) and FxPy (a full dynamically-typed programming language with functions, variadic arguments, imports, lists, dictionaries, and control flow) revealed a clear boundary between where pure-Python recursive descent excels and where a bytecode VM becomes necessary.",
        "For configuration and structured object serialization in FxDC, files are typically tens to hundreds of lines and parsed once on startup or per message. At **0.043ms average parse time (23,528 parses/sec)** and **0.017ms average serialize time (58,116 ops/sec)** — with round-trips taking **0.048ms for a simple dictionary** and **0.252ms for nested structures** — pure Python overhead is negligible compared to disk I/O or network latency.",
        "For general-purpose execution in FxPy, however, our measured execution profile illustrates the classic cost of a pure-Python AST tree-walking interpreter: scripts under 100 lines execute near-instantly, 100–500 lines finish in under 100ms, 500–1,000 lines take under 500ms, and heavy 1,000–5,000 line scripts stretch to 1–5 seconds because every loop iteration re-walks AST nodes and allocates Python environment frames. That measurement directly informs why future high-throughput language work would compile the AST to compact bytecode instead of evaluating tree nodes directly.",
      ],
      table: {
        caption: "Measured performance telemetry recorded in the FxDC and FxPy repository bundles",
        headers: ["Project", "Operation / Workload", "Measured Result", "Engineering Takeaway"],
        rows: [
          ["FxDC (v5.0.0)", "Average parse (`loads`)", "0.043ms (23,528 parses/sec)", "Fast enough for request-path configs and IPC"],
          ["FxDC (v5.0.0)", "Average serialize (`dumps`)", "0.017ms (58,116 ops/sec)", "Minimal overhead vs. stdlib JSON for typical payloads"],
          ["FxDC (v5.0.0)", "Simple dict round-trip", "0.048ms", "Clean baseline for flat config files"],
          ["FxDC (v5.0.0)", "Nested structure round-trip", "0.252ms", "Linear scaling with indentation depth"],
          ["FxPy", "Script < 100 LOC", "Near-instant", "Ideal for REPL exploration and teaching"],
          ["FxPy", "Script 100–500 LOC", "< 100ms", "Comfortable for small automation scripts"],
          ["FxPy", "Script 1,000–5,000 LOC", "1–5 seconds", "AST tree-walking ceiling; motivates bytecode VM"],
        ],
      },
      citations: [
        { label: "PyPI — fxdc Package Distribution", url: "https://pypi.org/project/fxdc/" },
      ],
    },
    {
      id: "packaging-testing-and-takeaways",
      heading: "Shipping Cleanly to PyPI: Packaging, Test Suites, and Optional Integrations",
      directAnswer:
        "Publishing a parser library to PyPI requires separating core runtime code from optional heavy integrations. FxDC keeps core installation at zero dependencies via setuptools, isolates NumPy and Pandas adapters as optional extras, and guards syntax edge cases with pytest regression tests covering malformed indentation, nested types, and round-trip invariants.",
      paragraphs: [
        "Writing a working parser on your local machine is only half the engineering job; turning it into a dependable open-source package on PyPI (`pip install fxdc`) requires strict dependency discipline. Early on, we wanted FxDC to support serializing scientific structures from NumPy and Pandas. Making NumPy a hard dependency would have forced every lightweight CLI user to download tens of megabytes of C wheels just to parse a 20-line config file. Guarding NumPy (2.0.2+) and Pandas (2.3.1+) imports lazily behind optional extras keeps the core wheel tiny while unlocking data-science workflows automatically when those packages are installed.",
        "Testing a custom syntax format also benefits massively from property-style round-trip assertions: for every supported primitive, container, nested object, comment placement, and registered class, `loads(dumps(obj)) == obj` must hold strictly, and every malformed input (unterminated strings, mismatched dedents, unregistered class names) must raise a specific, informative exception rather than an unhandled `IndexError` inside the lexer.",
        "If you want to inspect the full architecture, grammar examples, and installation instructions, read the FedxD Data Container (FxDC) and FxPy case studies — or reach out on my hiring page if your team needs custom Python tooling, API design, or backend systems.",
      ],
      bullets: [
        "Keep lexer, parser, type resolver, and serializer in distinct modules so each layer can be unit-tested independently.",
        "Never use `eval()` or implicit dynamic imports during deserialization — require an explicit opt-in class registry.",
        "Record real benchmark measurements alongside version releases so performance regressions show up immediately in CI.",
      ],
      citations: [
        { label: "Python Packaging User Guide — Packaging Python Projects", url: "https://packaging.python.org/en/latest/tutorials/packaging-projects/" },
      ],
    },
    {
      id: "error-diagnostics-and-edge-cases",
      heading: "Writing Compiler-Grade Error Messages and Handling Tricky Indentation Edge Cases",
      directAnswer:
        "A parser is judged by what happens when a developer makes a typo at 2 a.m., not when the input is valid. Tracking source line slices alongside `(line, column)` on every token lets FxDC and FxPy render pointer-caret diagnostics that identify unclosed strings, mixed tabs and spaces, and mismatched type hints on the exact character.",
      paragraphs: [
        "Most hand-written configuration parsers fail with a cryptic `ValueError: could not convert string to float` deep inside a helper function — offering no hint about which line in a 400-line file caused the crash. Because both FxDC and FxPy store `(line, column)` on every `Token` object and retain the original line array in the parser context, raising a structured `FxDCSyntaxError` or `FxDCTypeError` takes fewer than twenty lines of formatting code and dramatically improves developer ergonomics.",
        "Three lexical edge cases routinely break naive indentation parsers and had to be handled explicitly in our test suite:",
        "First, **trailing blank lines and comment-only indented lines**. If a user puts a `# comment` indented at column 8 between two top-level keys at column 0, the lexer must skip the comment line completely without mutating `indent_stack`. Otherwise, the next top-level key triggers a spurious `DEDENT` or `IndentationError`.",
        "Second, **implicit line continuation inside brackets and multiline strings**. When a typed list spans multiple lines (`tags|list[str] = [\\n  \"django\",\\n  \"postgres\"\\n]`), indentation inside `[` and `]` is purely cosmetic. Tracking an integer `bracket_depth` inside the lexer suppresses `NEWLINE`, `INDENT`, and `DEDENT` emission whenever `bracket_depth > 0`, matching CPython's exact rule.",
        "Third, **EOF dedent flushing**. If a file ends inside a triple-nested object block without a trailing newline at column 0, the lexer must drain `indent_stack` down to `0` right before emitting `TokenKind.EOF` so every open `parse_block()` call closes cleanly.",
      ],
      codeBlock: {
        language: "python",
        caption: "Source-caret diagnostic formatter used to pinpoint syntax and type errors",
        code: `class FxDCParseError(Exception):
    def __init__(self, message: str, line: int, column: int, source_lines: list[str]):
        snippet = source_lines[line - 1] if 1 <= line <= len(source_lines) else ""
        caret = " " * max(0, column - 1) + "^"
        formatted = (
            f"FxDC syntax error at line {line}, column {column}: {message}\\n"
            f"  {line:>4} | {snippet}\\n"
            f"       | {caret}"
        )
        super().__init__(formatted)
        self.line = line
        self.column = column`,
      },
      bullets: [
        "Reject mixed tabs and spaces at the lexer boundary rather than guessing tab-stop widths.",
        "Always drain remaining `indent_stack` entries into `DEDENT` tokens immediately before `EOF`.",
        "Suppress indentation tokens whenever `bracket_depth > 0` so multi-line lists and dictionaries parse naturally.",
      ],
    },
  ],
  references: [
    { label: "Python Official Docs — pickle Security Warning", url: "https://docs.python.org/3/library/pickle.html" },
    { label: "Python Official Docs — Lexical Analysis & Indentation", url: "https://docs.python.org/3/reference/lexical_analysis.html#indentation" },
    { label: "Python Official Docs — Descriptor HowTo Guide", url: "https://docs.python.org/3/howto/descriptor.html" },
    { label: "IETF RFC 8259 — JSON Data Interchange Format", url: "https://datatracker.ietf.org/doc/html/rfc8259" },
    { label: "PyPI — FedxD Data Container (fxdc)", url: "https://pypi.org/project/fxdc/" },
    { label: "Python Packaging User Guide", url: "https://packaging.python.org/en/latest/tutorials/packaging-projects/" },
  ],
}
