---
title: Built-in skills reference
summary: The ten graph.* skills that make graph nodes active — data mapping, math and
  JavaScript evaluation, API fetching, composable-function tasks, sub-graph/flow extension,
  workflow suspend/resume, join, and island — with syntax, worked examples, and gotchas.
layer: knowledge-graph
audience: [developer, reference]
keywords: [graph.data.mapper, graph.math, graph.js, graph.api.fetcher, graph.task, graph.extension, graph.suspend, graph.resume, graph.join, graph.island, skill]
related:
  - guides/knowledge-graph/command-reference.md
  - guides/knowledge-graph/ai-agent-guide.md
  - guides/knowledge-graph/minigraph-commands.json
---

# Built-in skills reference

> **At a glance**
>
> - **What** — the ten skills shipped with the engine. Attach one to a node (`skill=<route>`)
>   to make it *active*: it runs when traversal reaches the node.
> - **They share** — the `source -> target` mapping syntax with its
>   [constant set](command-reference.md#constants), and the same state-machine
>   [namespaces](command-reference.md#namespaces) (`input.*`, `model.*`, `output.*`,
>   `{node}.result`).
> - **One skill per node.** A node returns a **decision** to the engine — `next` (follow the
>   connection), a **node name** (jump), or `.sink` (pause this path).

| Skill | Use it to… |
|---|---|
| [`graph.data.mapper`](#data-mapper) | copy/transform data between namespaces |
| [`graph.math`](#math) | compute and branch with fast inline math/boolean |
| [`graph.js`](#js) | ⚠️ **retired in this Rust port** (security) — use `graph.math` or `graph.task` |
| [`graph.api.fetcher`](#api-fetcher) | call external HTTP APIs declaratively |
| [`graph.task`](#task) | invoke a composable function through its route name |
| [`graph.extension`](#extension) | delegate to a sub-graph or an Event Script flow |
| [`graph.suspend`](#suspend) | persist workflow state at a human checkpoint and complete the run |
| [`graph.resume`](#resume) | restore persisted state and continue past the checkpoint without re-executing it |
| [`graph.join`](#join) | synchronize parallel paths |
| [`graph.island`](#island) | link the knowledge layer (dictionaries, providers, data entities) — isolated from traversal |

## graph.data.mapper {#data-mapper}

Copies and transforms data between state-machine namespaces. The workhorse for shaping inputs and
building the response.

```
skill=graph.data.mapper
mapping[]=source -> target
```

Sources/targets use `input.*`, `model.*`, `output.*`, or a node name (its properties); `text(...)`,
`int(...)` etc. inject constants, and `f:` simple plugins compute a value — a mapper is also the
natural **decision node** for a static decision table held on a skill-less node
(`mapping[]=f:lookup(state-rules, input.body.state, text(unknown)) -> output.body.rule`; see
[the graph.task recipe](#task)). **`mapping[]` entries apply in order** within the node, so a
later entry may read an earlier entry's target — the chain idiom (ingest → transform → publish
inside one mapper). Example:

```
create node my-mapper
with properties
skill=graph.data.mapper
mapping[]=input.body.hr_id -> employee.id
mapping[]=input.body.join_date -> employee.join_date
```

Targets take **numeric list indices** too — the idiom for assembling a JSON list deterministically
(e.g. an `end` mapper after a fork/join):

```
mapping[]=fetch-one.result.profile -> output.body.profile[0]
mapping[]=fetch-two.result.profile -> output.body.profile[1]
```

A source may compose its key or its text from the state machine — `census-2020.{model.state}`,
`input.body.items[{model.i}]`, `text(Hello {model.name}!)` — and the value goes in verbatim, never
quoted ([dynamic keys](command-reference.md#dynamic-keys)).

### Range tables — a band per rule {#range-table}

When a rule is a **band** rather than a list of values — a loyalty tier by annual spend, an eligibility
threshold, a processing cut-off by time — the table node holds one range per band and a mapper resolves
it with `f:rangeLookup(table, value, default)`, the first band in `keys` order whose range contains the
value. A range is written as text: `min..max` runs from `min` inclusive up to but excluding `max`, and an
omitted end is open, so adjacent bands tile a scale with no gap and no overlap. A bound is one of three kinds, and the table
decides the comparison: a canonical number makes a numeric band — the value is compared exactly as a decimal, and
a non-numeric value fails by name, as `graph.math` does; text in single or double quotes (`'0020'`,
`"2026-11-15"`) makes a quoted band, compared as written and case-sensitively — the quotes keep a zero-padded
code as text, and a quoted bound may hold the separator and the other quote character (`"O'Brien"`), never its
own; unquoted text (`16:00`, `h`) compares without case, which is how alphabetic bands work. Text orders by Unicode
code point on both engines. The value must be a number or text — a boolean, a list or a map fails by name, because
a band is a scale and none of them sits on one. A table that mixes kinds is refused, and so is a band given as a
list. Text compares as written, so **a value must be shaped like the bounds**: dates and times in ISO-8601 order and
zero-padded (`2026-10-11T15:00:00Z` or `2026-10-11 15:00:00`), the value carrying the same parts — `9:30` is not
`09:30`, and a time-only band does not place a full timestamp — and one UTC offset and one precision throughout,
UTC by preference: `17:00:00+02:00` sorts after `16:00:00Z` though it is the earlier instant, and `15:00:00.5Z`
sorts before `15:00:00Z`.

```
create node loyalty-tiers
with type DecisionTable
with properties
purpose=Credit card loyalty tier by annual spend
keys=[ "platinum", "gold", "silver", "standard" ]
platinum=25000..
gold=10000..25000
silver=2500..10000
standard=..2500

create node cut-off
with type DecisionTable
with properties
purpose=Same-day processing cut-off by the time of the instruction
keys=[ "same_day", "next_day" ]
same_day=00:00..16:00
next_day=16:00..

create node classify
with type Decision
with properties
skill=graph.data.mapper
mapping[]=f:rangeLookup(loyalty-tiers, input.body.annual_spend, text(unknown)) -> output.body.tier
mapping[]=f:rangeLookup(cut-off, input.body.instructed_at) -> output.body.processing
```

`9999.99` is silver and `10000` is gold; `16:00` itself is next day. A band that ends at a value is
written with the next value as its upper bound (`poor=300..580`, `fair=580..670`) and the top band is left
open (`excellent=800..`). A null value or a miss takes the default, so an absent request field never
aborts the run. The product owner reads the bands on the graph, and a new threshold is a graph change,
never code.

The bounds of a band are data too. `f:minRange(range, default)` and `f:maxRange(range, default)` read one
range in the same notation and return its lower or upper bound, **typed by the notation** — a number written
without a decimal point is an integer, any other number is its exact decimal as text (the high-precision rule of
`DECIMAL`), a text bound is text as written, a quoted one without its quotes — and an open end answers the
optional default, or null when there is none, so the null-source rule leaves the target unset. A dynamic key reads
the band the lookup chose:

```
create node locate
with type Decision
with properties
skill=graph.data.mapper
mapping[]=f:rangeLookup(loyalty-tiers, input.body.annual_spend, text(unknown)) -> model.tier
mapping[]=f:minRange(loyalty-tiers.{model.tier}, int(0)) -> output.body.tier_from
mapping[]=f:maxRange(loyalty-tiers.{model.tier}) -> output.body.tier_to
mapping[]=f:maxRange(cut-off.same_day) -> output.body.same_day_until
```

`tier_from` is `10000` for gold and the default `0` for standard (the lower end of `..2500` is open);
`tier_to` is `25000` for gold and stays unset for platinum (`25000..` has no upper bound); `same_day_until`
is the text `16:00`. On a miss — no spend in the request — `model.tier` is the default `unknown`, `loyalty-tiers.unknown`
is nothing, and a null range answers null, never the default, so `tier_from` and `tier_to` stay unset and the run
never aborts (an unknown tier never reads as "from 0"). A `graph.math` node reads a bound the same way (`MAPPING: f:maxRange(loyalty-tiers.{model.tier})
-> model.tier_to`) and computes with it (`DECIMAL: to_next_tier -> {model.tier_to} - {input.body.annual_spend}`).
A range is refused exactly when `rangeLookup` would refuse the band — malformed (a quoted bound holding its own
quote character included), a list, mixing kinds, or empty: `3..3` holds nothing, since the upper bound is excluded — and the lookup checks every
band when it reads a table, whatever the value.

A decimal bound stays text so that nothing is rounded. When a floating-point number is wanted in the output,
convert it in a second mapping, since a plugin argument is never another plugin:

```
create node fee-bands
with type DecisionTable
with properties
keys=[ "low", "mid", "high" ]
low=0..2.5
mid=2.5..7.5
high=7.5..

mapping[]=f:maxRange(fee-bands.mid) -> model.mid_to
mapping[]=f:double(model.mid_to) -> output.body.mid_to
```

`model.mid_to` is the text `7.5` and `output.body.mid_to` the number `7.5`. A zero-padded code table is written
with quotes — `legacy='0000'..'1000'`, `current='1000'..` — so `0450` is placed as text and
`f:minRange(product-codes.current)` is the text `1000`, never the number.

### Keyed tables — a value per key {#keyed-table}

`f:lookup` answers **which rule** lists a value. When the answer is **a value per key** instead — a
population by state, a rate by code — the table node holds one `KEY=value` line per key, and a mapper
reads it with a [dynamic key](command-reference.md#dynamic-keys):

```
create node census-2020
with type DataTable
with properties
purpose=Resident population of each state on April 1, 2020
source=U.S. Census Bureau, 2020 Census apportionment results
CA=39538223
NY=20201249
TX=29145505
```

```
create node lookup-census
with type Lookup
with properties
skill=graph.data.mapper
mapping[]=f:long(census-2020.{model.state}) -> model.population
```

Like a decision table, the node is graph data that the product owner certifies, wired under the
island. Three properties of the read to design around: the composed key is **case-sensitive**
(`f:lookup` is not), a key the table does not hold resolves to **null**, and a property value is
**text** (`"39538223"`). A numeric conversion turns null into `-1`, not an error (`f:long(null)` is
`-1`), so refuse an unknown key **before** converting. A `graph.math` gate does it in two statements,
and its `else` branch returns a 404 from a refusal mapper (`int(404) -> output.status`):

```
statement[]=MAPPING: f:notNull(census-2020.{input.body.state}) -> model.known
statement[]='''
IF: {model.known}
THEN: lookup-census
ELSE: not-found
'''
```

### Dates — a due date, a renewal date and the time between two dates {#dates}

Six simple plugins compute with calendar dates in a mapper, with no function and no `graph.math` statement: two in
days, and four in calendar months and years.
`f:addDays(date, days)` returns the date a whole number of days later (earlier for a negative number), and
`f:daysBetween(from, to)` the whole days between two dates as an integer, the earlier date excluded and the later one
included, whatever the order of the arguments:

```
create node schedule
with type Schedule
with properties
skill=graph.data.mapper
mapping[]=f:addDays(input.body.invoice_date, input.body.term_days) -> model.due_date
mapping[]=model.due_date -> output.body.due_date
mapping[]=f:daysBetween(model.due_date, input.body.paid_on) -> output.body.days_apart
```

An invoice of `2027-01-15` on 15-day terms is due `2027-01-30`, and a payment on `2027-02-02` is `3` days apart from it;
the same date twice gives `0`. A date is an ISO-8601 calendar date written exactly as `YYYY-MM-DD`, with **no time and
no time zone** — the request must carry dates in that form, and a date-time, a single-digit month, a day the calendar
lacks (`2027-02-29`) or a null argument aborts the node by name, as does a fractional number of days or a result
outside the years 0000 to 9999. The days may be a number or numeric text, so a terms property read from a table node
works as written.

A month is not a fixed number of days, so a period stated in calendar months or years has its own plugins.
`f:addMonths(date, months)` and `f:addYears(date, years)` return the date that many months or years later (earlier for
a negative number), and `f:monthsBetween(from, to)` and `f:yearsBetween(from, to)` the whole months or years completed
between two dates as an integer, whatever the order of the arguments:

```
create node term
with type Term
with properties
skill=graph.data.mapper
mapping[]=f:addMonths(input.body.start_date, input.body.term_months) -> model.end_date
mapping[]=model.end_date -> output.body.end_date
mapping[]=f:addMonths(model.end_date, int(-3)) -> output.body.notice_date
mapping[]=f:monthsBetween(input.body.start_date, input.body.as_of) -> output.body.months_used
mapping[]=f:yearsBetween(input.body.start_date, input.body.as_of) -> output.body.years_used
```

A 24-month term from `2026-06-01` ends on `2028-06-01`, with its notice date on `2028-03-01`, and `2027-05-31` is `11`
whole months and `0` whole years into it. Three rules decide the dates and the counts at the end of a month, and a
graph states them by using these plugins:

- **A day the resulting month lacks becomes that month's last day, and no other date moves.** `2027-01-31` and one
  month give `2027-02-28`, and `2028-02-29` and one year give `2029-02-28`; `2027-02-28` and one month give
  `2027-03-28`, not the last day of March. Two steps of one month from `2027-01-31` therefore end on `2027-03-28` where
  two months end on `2027-03-31`, so a node that builds a monthly schedule adds 1, 2, 3 and so on months to the start
  date, never one month to the previous date.
- **A month is complete when the day of the month is reached, and a year when the month and day are.** From
  `2026-06-01`, the twelfth month is complete on `2027-06-01`. An age in whole years is `f:yearsBetween` of the birth
  date and the date asked about.
- **After an addition that ended on a shorter month, the count is one short of the number added.** `2028-02-29` and
  `12` months give `2029-02-28`, which is `11` whole months and `0` whole years after it.

The months and the years are a whole number read as the days are, and the same arguments are refused by name.

Pinned on both engines by the shared `date-plugin-vectors.json` and the graph fixtures `unit-test-date-arithmetic-1`
(days) and `unit-test-date-arithmetic-2` (months and years). The full rules are in the
[Event Script syntax page](../event-script/syntax.md#simple-plugins) (*Date arithmetic plugins*).

## graph.math {#math}

Fast inline math and boolean evaluation for computation and decision-making. This is **the** skill
for inline compute/branch in this Rust port ([`graph.js`](#js) is retired). Statements run in order;
seven types:

| Statement | Purpose |
|---|---|
| `COMPUTE` | evaluate a math expression → the node's `result` (a number; an expression with a comparison or boolean operator and no ternary yields a boolean) |
| `DECIMAL` | the **high-precision `COMPUTE`**: evaluate a math expression with exact decimal arithmetic → the node's `result` as a canonical decimal string ([details](#math-decimal)) |
| `CONDITION` | evaluate a **boolean** expression → the node's `result`, declared as a boolean whatever operators it carries (`CONDITION: ok -> {model.a} < {model.b}`, `CONDITION: same -> {model.flag}`) |
| `IF` | boolean decision → jump to a node (`THEN`/`ELSE`) |
| `MAPPING` | data-map source → target (no curly braces) |
| `EXECUTE` | run another `graph.math` node inline — results land on the **caller** (`{invoker}.result.*`), making this the module-reuse mechanism ([details](command-reference.md#math-statements)) |
| `RESET` | forget a node completely (guard, completion mark, state) so it can run again |

```
skill=graph.math
statement[]=COMPUTE: amount -> (1 - {input.body.discount}) * {book.price}
statement[]='''
IF: (1 - {input.body.discount}) * {book.price} > 5000
THEN: high-price
ELSE: low-price
'''
```

`{variable}` resolves a value from `input.*`, `model.*`, or a node property into the expression.
An `IF` returning a node name **overrides** natural traversal; returning `next` keeps it.
`NEXT:`/`DELAY:` control flow and timing. **Every statement command resolves
`{dynamic variables}`** — jump targets (`NEXT:`, `THEN:`/`ELSE:`), `RESET:` entries and `DELAY:`
values included — which is what makes the generic error handler possible
(`NEXT: {error.source}` retries whichever node routed here;
[failure routing](command-reference.md#failure-routing)).

**Iterating lists (`for_each[]`):** each `source -> model.{var}` entry whose source is a **list**
becomes an iteration array (parallel lists advance in lockstep and must agree on length; scalars
bind once; an unresolvable source removes the key). `BEGIN`/`END` split the statements into
pre-block (once) / each-block (per element) / post-block (once) — **without `BEGIN` the whole
list is the loop body**. Iteration is strictly sequential in list order, inside one node
execution; **a taken `IF` jump inside the loop body ends the whole walk** — the current iteration,
every remaining element and the post-block — and routes traversal to the target, because an `IF`
is a traversal jump, not a per-row branch. Write per-row rules as arithmetic gates
(`flag = predicate; hit = open * flag; bucket += amount * hit`) and keep `IF` for the decision
that follows the loop. Numeric accumulators work with either `f:add` (numeric promotion:
all-whole stays exact long, any decimal promotes to double) or a pure-`COMPUTE` read-back.
A `MAPPING` onto `model.x[]` **appends**; the list is not cleared between executions of the same
instance, so a walk that accumulates a list reseeds it in the pre-block
(`MAPPING: f:json(text([])) -> model.codes`). Full rules + worked example:
[for_each](command-reference.md#math-for-each).

### The expression dialect {#math-dialect}

Everything a `COMPUTE`, `CONDITION` or `IF` expression may contain (a [`DECIMAL`](#math-decimal) statement takes a narrower set). The engine parses it with its
own evaluator — a **narrow JS-like subset**, not a JavaScript runtime (`graph.js` is retired in this
port) — so the dialect is a closed set. This list is the whole dialect: an operator, function or
constant not listed here is rejected by name, never silently accepted.

- **Literals** — numbers `42`, `3.14`, `.5`, `1e-5`; strings `'text'` or `"text"` (escapes `\'`,
  `\"`, `\\`, `\n`, `\t`); booleans `true`, `false`.
- **Variables** — `{namespace.key}` substitutions **only**: `{input.body.qty}`, `{model.total}`,
  `{book.price}`, `{check.result.eligible}`. They are resolved into the text before it is parsed, and
  **a value is always one value, never more expression**. A number or a boolean is itself. A text value
  is a quoted string literal in a boolean expression (`IF`, `CONDITION`, or a `COMPUTE` carrying a
  comparison or boolean operator and no ternary), so `{model.state} == 'CA'` compares text. In a number expression
  (a `DECIMAL`, a `COMPUTE` with a ternary, or a `COMPUTE` or `IF` without such an operator) a text value is the one
  number it spells
  (`100.25`, `-5`, `1e3`), and any other text fails the statement naming the selector
  (`Not a number: input.body.date in '…'`): a date such as `2025-07-15`, a code or an identifier is never
  computed as arithmetic, and the error names the selector without the value. To read a value as text
  there, write the selector inside quotes: `'{input.body.date}' >= '{model.cutoff}'` compares two dates as
  text, and a quote inside the value stays inside the literal. Whether a `COMPUTE` yields a number or a
  boolean is decided by the statement as written, never by a value. A text value next to a `.` must be a
  name or digits. An unresolved selector fails by name **before** evaluation
  (`Unknown identifier: model.threshold (unresolved variable in …)`). There is no assignment and no
  user-defined variable.
- **Operators**, tightest-binding first:
    - `**` exponent — right-associative (`2 ** 3 ** 2` is `512`); the strict JavaScript rule applies,
      so a unary operand needs parentheses: `-(2 ** 2)`, never `-2 ** 2` (a parse error).
    - unary `+`, `-`, `!` — `!` negates truthiness.
    - `*`, `/`, `%` — multiply, divide, remainder; a division by zero fails by name.
    - `+`, `-` — add, subtract; `+` **concatenates** when either side is a string (`'id-' + 7` is
      `id-7`).
    - `<`, `<=`, `>`, `>=` — two numbers, or two strings compared lexically (ISO-8601 timestamps
      compare correctly). A string that is a canonical number compares as a number — plain notation: an
      optional minus sign, digits without leading zeros, an optional fraction — so `'9.5' < '10.25'`
      compares 9.5 with 10.25, exactly, at any length.
    - `==`, `!=` — same type on both sides, with the same exception: `'200' == 200`, `200 == '200'` and
      `'200' == '200'` are the same comparison, and `'1.0' == '1'` is true. Text that is not a canonical
      number (`'007'`, `'1e3'`, `'abc'`) keeps the strict rules: two strings compare as text, and
      `200 == 'abc'` fails (`Type mismatch for equality`).
    - `&&`, then `||` — short-circuit; a number or string operand is truthy the JavaScript way (`0`
      and `''` are false).
    - `test ? a : b` — the ternary, lowest precedence; `( … )` groups. A statement with a ternary computes its
      branch's value: a `COMPUTE` that carries one computes a number, as a [`DECIMAL`](#math-decimal) does, whatever
      comparison its test holds, so `COMPUTE: fee -> {model.a} > {model.b} ? 100 : 50` stores `100` or `50`. A
      boolean result fails there by name; store a boolean with `CONDITION`.
- **Functions** — one argument: `sin`, `cos`, `tan`, `asin`, `acos`, `atan`, `sqrt`, `abs`,
  `floor`, `ceil`, `round`, `log` (natural), `log10`, `exp`; two: `pow(x, y)`; any number:
  `min(a, b, …)`, `max(a, b, …)`; none: `random()`. Every function is also reachable under `Math.`
  (`Math.pow(2, 3)`). A wrong arity fails by name (`Function pow expects 2 args, got 1`); an
  unlisted name fails `Unknown function: hypot`.
- **Constants** — `PI`, `E` (also `Math.PI`, `Math.E`).
- **Not in the dialect** — bitwise and shift operators (`&`, `|`, `^`, `~`, `<<`), assignment
  (`=`), user identifiers, user-defined functions, arrays, objects, string methods. Each is a parse
  error or an `Unknown identifier` / `Unknown function` failure; anything richer than this list
  belongs in a [`graph.task`](#task) function.

**Numbers and booleans.** The dialect's rules, each enforced by a named failure rather than a silent
value:

- **A boolean is not a number.** A boolean where arithmetic, a `<`/`>` comparison or a function
  argument needs a number fails naming the selector (`Boolean operand: model.flag (true) in
  '{model.flag} + 1' …`), and so does a `COMPUTE` whose whole result is a boolean variable. JSON
  `true` in a numeric slot therefore never computes as `1`. Equality type-checks its two sides (a string that is a canonical number counts as a number).
  Assert a slot's type with `f:validate(input.body.x, text(x; Double; required; evaluate))` when the
  request is untrusted; store a decision with `CONDITION`.
- **`COMPUTE` yields a boolean when the expression carries a comparison or boolean operator**
  (`<`, `>`, `==`, `!`, `&&`, `||`) — it evaluates the question you wrote. Use `CONDITION` to say
  so in the statement, and keep `COMPUTE` for amounts. The exception is a ternary: with one the statement
  computes its branch's value, a number, whatever comparison its test holds.
- **A misspelled or unsupported function fails by name** (`Unknown function: mn`).
- **Arithmetic is IEEE double.** An overflow to infinity, a division by zero and a NaN each fail
  naming the operator (`Arithmetic overflow in '*' (result Infinity)`, `Division by zero or
  arithmetic overflow in '/'`) instead of traveling on; integers beyond 2^53 lose precision, and
  `round` is half up, away from zero (`round(-2.5)` is `-3`), the same as `f:round`. `COMPUTE` returns a
  double, so an integer result serializes as e.g. `8.0`. **Money that needs exact decimal arithmetic or a
  stated rounding mode belongs in a [`DECIMAL`](#math-decimal) statement**, the high-precision `COMPUTE`;
  `COMPUTE` stays floating point.

**Gotchas:** a node runs **once** (guard against loops) unless you `RESET` it — an advanced,
use-with-care feature; a node may not contain only `MAPPING` statements (use the data mapper).
For anything richer than the dialect, use `graph.task` (a composable function).

### The DECIMAL statement {#math-decimal}

`DECIMAL` is the high-precision `COMPUTE`: exact decimal arithmetic whose result is a canonical decimal string, and `COMPUTE` is untouched. `COMPUTE` still computes in binary floating point, and a graph that never says `DECIMAL` keeps its arithmetic; two rules reach it all the same, and both are READ items at release: a string that is a canonical number now compares as a number in `COMPUTE`, `IF` and `CONDITION` (`'9.5' > '10.25'` is false, `'1.0' == '1'` is true), and `round` is half up, away from zero (`round(-2.5)` is `-3`). Use `DECIMAL` for money, rates and anything a double would round.

```
skill=graph.math
statement[]=DECIMAL: fee -> {input.body.amount} * {input.body.rate}
statement[]=DECIMAL: rounded -> round({price.result.fee}, 2, HALF_UP)
statement[]=DECIMAL: total -> {input.body.qty} * {price.result.rounded}
precision=2                                  # optional: decimal places of this node's DECIMAL results
```

- **The result is a canonical decimal string**, stored at `{node}.result.{var}`: plain notation, never
  scientific, the computed scale kept up to the decimal places the node allows (`round(10.5, 2, HALF_UP)` is
  `"10.50"`; the limit is below), and a zero of any scale written `"0"`. It is a string on purpose. The state machine is saved by [`graph.suspend`](#suspend) and
  restored by [`graph.resume`](#resume), and every event hop serializes it; a string is the same after as
  before, where a decimal type would come back a string and a small integer would change width. It is a
  JSON string in the response too, so no parser turns it into a double.
- **Numbers or strings: a conscious decision.** A decimal may arrive as a string (`"0.0375"`) or as a JSON
  number (`0.0375`), and both give the same answer. A JSON number is a double, and `DECIMAL` converts it through the shortest decimal text it prints as, at its minimal scale
  (`5.0E-4` becomes `0.0005`, `100.0` becomes `100`). That is exact over the text it received, **but a
  double that was already computed in floating point is only as exact as that computation**:
  `COMPUTE: 1.005 * 100` is `100.49999999999999`, and rounding that in a `DECIMAL` statement gives `100`
  where the exact `100.5` gives `101`; and a JSON number longer than a double holds (about 15 to 17 digits)
  was rounded by the parser before any statement ran. So **send money as strings**, keep a `COMPUTE`
  result out of a `DECIMAL` statement, and use a number only for a value you trust to be a typed decimal,
  such as a rate in a request. To insist on strings, assert the type:
  `f:validate(input.body.rate, text(rate; String; required))`. Whole numbers are exact either way.
- **Arithmetic.** `+ - *` are exact (a sum keeps the larger scale, a product adds the scales); `/` never
  truncates — the exact quotient when it terminates, otherwise 34 significant digits rounded half-even;
  `%` is the remainder; `**` and `pow(x, n)` take a whole-number exponent from -999 to 999. `abs`, `floor`,
  `ceil`, `min` and `max` are exact (`min` and `max` return the first of equal values). `+` always adds.
- **Rounding is always explicit**: `round(x, scale, mode)` with mode `HALF_UP`, `HALF_EVEN`, `HALF_DOWN`,
  `UP`, `DOWN`, `CEILING` or `FLOOR`, written bare or quoted. `round(x)` and `round(x, scale)` fail by name.
- **Decimal places — one rounding policy.** A result carries at most the node's `precision` (`precision=2`),
  else the application's `big.decimal.precision` (default `6`;
  [configuration reference](../configuration-reference.md#big-decimal-precision)). A result with more decimal
  places is rounded `HALF_UP` to the limit (`1 / 3` is `"0.333333"` by default and `"0.33"` with
  `precision=2`); one with fewer keeps its computed scale (`1.5 * 2` stays `"3.0"` — the limit never pads).
  The limit applies to each statement's result, not to the arithmetic inside it (a quotient keeps its 34
  digits until the statement ends), and a `round()` to more places than the limit is rounded again to the
  limit, so a node that needs more raises its `precision` (a whole number from 0 to 1000; `CompileGraph`
  rejects anything else at deploy). The policy exists because inputs from several sources arrive with
  different numbers of decimal places: without it a result's scale is whatever the widest input gave it. An
  `EXECUTE`'d module takes the calling node's limit, as its results land on the caller. The same rule on both
  engines (the Java engine's ADR-0034).
- **What cannot be exact is refused by name**: `sqrt`, `log`, `log10`, `exp`, `sin`, `cos`, `tan`, `asin`,
  `acos`, `atan`, `random()` and the constants `PI` and `E` fail in a `DECIMAL` statement. Keep that step in
  a `COMPUTE`, or use a [`graph.task`](#task) function.
- **A `DECIMAL` statement computes a number.** A comparison is allowed only inside a ternary test
  (`{model.total} > 100 ? 100 : {model.total}`); a boolean result fails by name — use `CONDITION`. A text
  value in it must spell one number ([the dialect](#math-dialect)), so a ternary test over dates or codes
  writes them inside quotes: `'{input.body.date}' >= '{policy.start}' ? {input.body.amount} : 0`.
- **Comparing decimals in `IF` and `CONDITION`** needs nothing special: a string that is a canonical number
  compares as a number, so `IF: {price.result.rounded} > 100` and `IF: {price.result.rounded} > '99.5'`
  both compare numbers (see [the dialect](#math-dialect)).
- **In an Event Script flow** the same arithmetic is the `f:decimalAdd`, `f:decimalSubtract`, `f:decimalMultiply`,
  `f:decimalDiv`, `f:decimalMod`, `f:decimalRound` and `f:decimalCompare` plugins, which answer the same canonical strings
  (see the [flow schema reference](../flow-schema-reference.md#arithmetic)).
- **`COMPUTE` on a decimal string computes in binary floating point**, exactly as it does today, and a
  `COMPUTE` result is a double. Nothing stops you; use `DECIMAL` for money.

#### Transaction patterns {#math-decimal-patterns}

What settles a transaction is written on the graph, with no function. The worked loop —
line totals, an exact running sum, rounding at the currency scale — is in the
[command reference](command-reference.md#worked-example-decimal-loop).

| Pattern | Where it lives |
|---|---|
| Extend a line, sum lines, tax, discount, FX, cap, floor, threshold | `DECIMAL` with `for_each`, `min`/`max`, `IF` |
| Equal split, the residual to one named account | `DECIMAL`: `round(amount / n, 2, HALF_DOWN)`, then `amount - share * n` |
| A fixed schedule of marginal bands | `DECIMAL`, unrolled with `min` and `max`, one line per band, so the product owner reads the schedule on the graph |
| Simple interest, when `days` is already a number | `DECIMAL`: `round(principal * rate * days / basis, scale, HALF_UP)` |
| Actual/360, 30/360 or business days | a [`graph.task`](#task) function computes `days`; the interest formula is then `DECIMAL` |
| Bands that arrive with each request, "the residual to the last line", IRR, NPV, fractional `pow`, `exp`, `log` | a [`graph.task`](#task) function — the result is not exact, or the data is not graph data |

- **Rates:** a percent is `rate / 100`, a basis point is `rate / 10000`, and a tax-inclusive amount is
  `round(gross * rate / (1 + rate), scale, HALF_UP)`. The scale can itself be data (`0`, `2`, `3`).
- **A per-line exception** that must not break the loop is a `CONDITION`, then
  `DECIMAL: tax -> {node.result.taxable} ? round(...) : 0`. A taken `IF` inside a `for_each` ends the walk, so use it
  for the decision that stops the walk, never for a per-line branch.
- **A zero is `"0"`, whatever its scale**: `round(0.004, 2, HALF_UP)`, `1.50 - 1.50` and `0.00` all store `"0"`, and
  `"0" + "1.50"` is `"1.50"`: the next scaled addend restores the scale. A final balance of zero is `"0"`; showing
  `"0.00"` is a presentation step, not a second stored scale. Seed an accumulator with `text(0)`; `int(0)` works too,
  because a whole number is exact.
- **The remainder follows the dividend's sign**: `-7 % 3` is `"-1"`. An allocation that wants a non-negative remainder
  says so explicitly.
- **The decimal plugins work in a mapping** as well: `MAPPING: f:decimalAdd(model.total, text(0.10)) -> output.body.x`
  in a `graph.math` node, or the same line in a `graph.data.mapper`.
- **Inputs:** send money and rates as strings; keep a `COMPUTE` result out of a `DECIMAL` statement; assert the type
  with `f:validate(input.body.rate, text(rate; String; required))` when the caller must. A JSON number longer than a
  double holds, and a value already computed in floating point (`COMPUTE: 1.005 * 100` is `100.49999999999999`), is not
  repaired by `DECIMAL`.


## graph.js {#js}

> ⚠️ **Retired in this Rust port.** In the Java engine `graph.js` runs full JavaScript on GraalVM;
> **this Rust port disables it for security reasons.** Using it fails at runtime with:
> *"Skill graph.js is retired for security reasons - use graph.math or graph.task instead."*
>
> Use **`graph.math`** for inline compute/branch, or **`graph.task`** to invoke a composable function
> for anything a narrow expression can't express. Do not author `graph.js` nodes.

## graph.api.fetcher {#api-fetcher}

Calls external HTTP APIs declaratively, driven by **Dictionary and Provider config nodes** — the
full authoring rules (Provider URL `{name}` placeholders, the Dictionary's bare `input[]`
parameters with `:default`, `response.* -> result.*` output mapping) are in
[Provider & Dictionary](command-reference.md#provider-dictionary). Supports response deduplication
and bounded fork-join concurrency.

```
skill=graph.api.fetcher
dictionary[]=<data-dictionary-node>     # one or more (required)
input[]=input.body.person_id -> person_id
output[]=result.name -> output.body.name   # optional: result always lands at {node}.result
for_each[]=<array-source> -> model.<var>   # optional: iterate a runtime list (see below)
concurrency=3                            # optional: 1–30, default 3
ttl=8s                                   # optional: per-call deadline override (see below)
exception=<error-handler-node>           # optional
```

**Iterating a runtime list (`for_each`):** the array source is typically a **prior fetcher's
result** (`{fetcher}.result.{key}`); wire the current element into each call with
`input[]=model.<var> -> {dictionary-parameter}`. Each iteration's `result.{key}` values are
**appended into one array** on this node's result set, and the order **deterministically follows
the source list** (batches of `concurrency` run in order; responses join in request order). **One
failing element fails the node**: it carries the first failing element's status and error, and no
further batch starts. Full rules: [Iterative fetching](command-reference.md#for-each).

Worked example (fetch a person's name and address):

```
create node fetcher
with type Fetcher
with properties
skill=graph.api.fetcher
dictionary[]=person-name
dictionary[]=person-address
input[]=input.body.person_id -> person_id
output[]=result.name -> output.body.name
output[]=result.address -> output.body.address
```

The result lands at `{node}.result`. **Gotchas:** identical requests (same provider + input
parameters) are **deduplicated within the graph instance** — the cache holds **successful
responses only** (a failed call is never cached, so a retry after `RESET:` makes a real call;
an identical *successful* call reuses the cached response); the `input[]` targets must **match
the dictionary parameter names** exactly, or execution fails. The dictionary/provider setup this
skill depends on is specified in [Provider & Dictionary](command-reference.md#provider-dictionary).

**HTTP semantics:** one Provider call is exactly **one HTTP request** — redirects are never
followed (a `3xx` is a non-failure: status and body are captured and traversal proceeds).
`{node}.status` **always** carries the HTTP status of the fetch, success included.
`response.*` in Dictionary `output[]` addresses the **body only** (the bare root
`response -> result.{key}` captures a whole non-JSON body); response headers are available
via `feature[]=log-response-headers` at `{node}.header.response.{name}`, where a credential
header such as `Set-Cookie` reads `***` ([credentials](#credentials)).

**Failure routing:** with `exception={handler-node}`, a failed call (HTTP ≥ 400) sets
`{node}.status`/`{node}.error` (and `{node}.stack` when the failure carries one), skips the
`output[]` mappings, and **jumps to the handler** instead of aborting — the building block for
bounded retry loops ([full pattern](command-reference.md#failure-routing)). Without it, the run
aborts. The jump also stages the **generic exception context** — `error.source` (the failing
node's alias), `error.code`, `error.message` and `error.stack` when available — so **one
island-anchored handler can serve every node's `exception=` route** without naming any failing
node in its data mapping (`error` is a reserved alias; `inspect error` shows the context in a
dry-run session). A shared handler is entered at most once per run unless RESET; deliberate
re-entry loops use the bounded-retry idiom. Several `dictionary[]` items are called one after the
other and the first that fails is the node's failure: no later item is called, and `{node}.target`
names the item that failed.

**Deadline:** each call is bounded by the propagated `model.ttl` (default 30 s); the optional node
`ttl` (duration syntax `<digits>` + `s`/`m`/`h`/`d`, e.g. `8s`) overrides it for this node's calls
only. A deadline shorter than the graph's own budget makes a slow provider time out **first**, so
`exception=` routing handles the timeout instead of the whole run aborting on `model.ttl` — the
time-boxed half of a bounded retry loop. The same effective deadline is stamped as the outbound
`x-ttl` request header, aligning the HTTP client's wire-level read timeout (deadline + a one-second
grace) with the graph-side deadline, so a hung upstream's socket self-cancels instead of lingering
after the 408. When the target is another Mercury application, its ingress honors the inbound
`x-ttl` over the endpoint's configured timeout — the caller's deadline propagates end-to-end.
Details and gotchas: [`graph.task`](#task).

### Credentials — security by design {#credentials}

How a credential is handled is a design decision of the application. The developer who takes it -
a person or an AI assistant - needs to know where a value can go:

- **A credential in a graph's state is not the issue.** The state lives in memory for the length
  of the run and may well hold one: the caller's headers arrive as `input.header.*`, an
  `Authorization` header among them, and a pre-processing feature or a function may hand a token
  to a later step.
- **A credential in the application log is the issue.** Two things write there, and the next two
  items name them.
- **The fetcher logs each call's URL.** At INFO it writes the method, the target URL with its
  path, and the names of the parameters. It annotates the trace with the same URL, so the URL is
  also in the trace record and, where telemetry forwarding is on, at the telemetry backend. On its
  way to those lines the URL passes through one rule: a user id and password are written as `***`,
  and the query string is left out. A path parameter is part of the path and is written. The
  request's headers and body are never in those lines. The rule is a best effort for the shapes it
  recognises, and a URL is also what a proxy and the provider's own log write, so a credential
  still travels in a `header.` target, never in a `query.` or `path_parameter.` one.
- **Your own code logs what you tell it to.** A composable function or a fetch feature that logs
  its request, its headers or its input writes whatever they carry.
- **Two more ways out of a run** deserve the same thought: an `output.` mapping returns its value
  to the caller, and [`graph.suspend`](#suspend) saves the `model.` namespace to the state store.
- **The two header logs mask the credential headers they know, as a best effort.**
  `log-request-headers` records a provider's request headers at `{node}.header.request.{name}`,
  to show what a pre-processing feature inserted, and `log-response-headers` records the
  response headers at `{node}.header.response.{name}`. Both save `***` in place of the value of
  `Authorization`, `Proxy-Authorization`, `Cookie` and `Set-Cookie`, and of each header that
  [`fetcher.mask.extra.headers`](../configuration-reference.md#fetcher-mask-extra-headers)
  names. The name stays, so the log shows that the header was there. A credential in a header
  of another name is recorded as it is. A graph that carries a provider's session cookie to a
  later call uses a fetch feature of its own in place of the generic one.
- **A fetch feature is optional.** A provider gets one only by listing it in `feature[]`; a
  feature declared with a stacked `#[optional_service("condition")]` is loaded only where its
  condition holds; and the two built-in header features are demonstrations - leave them out, or
  put a `FeatureRunner` of your own in their place, under its own name, that records what your
  security rules allow ([`#[fetch_feature]`](../macros-reference.md)).
- **The whole of it, for every layer** - what the engine writes where, what it masks and what it
  leaves as it is - is in the observability guide:
  [What the log holds, and what the engine masks](../observability.md#log-content).

## graph.extension {#extension}

Delegates to another **graph model** or an **Event Script flow**, so you can compose larger
capabilities and reuse logic. **Discover the valid targets with `list graphs` / `list flows`**
([discovery commands](command-reference.md#describe)) — no out-of-band brief needed.

```
skill=graph.extension
extension=<graph-id>          # a sub-graph …
extension=flow://<flow-id>    # … or an Event Script flow (note the flow:// prefix)
input[]=input.body.person_id -> person_id
output[]=result -> output.body
```

Sub-graph example (reuse a deployed graph):

```
create node performance-evaluator
with type Extension
with properties
skill=graph.extension
extension=evaluate-sales-performance
input[]=input.body.department_id -> id
output[]=result.sales_performance -> output.body.sales_performance
```

**The delegation contract (rules, not just the example):**

- `extension={graph-id}` resolves among the **deployed graph models** (compiled at startup from
  the app's `resources/graph` folder — the same ids callable at `POST /api/graph/{graph-id}`).
  A session draft is **not** addressable — export and deploy it first. Missing targets are
  **asymmetric**: a missing `flow://{flow-id}` aborts the run *before* any call is made
  (`node {n} -  flow://x does not exist` — double space after the dash, both engines; the
  `exception=` route cannot catch it), while a missing `{graph-id}` surfaces as the
  delegate's `404` reply — catchable by the node's `exception=` route, where the handler
  sees `error.code=404` and, in `error.message`, the delegate's whole error object
  (`{message: "{id} not found", status: 404, type: "error"}` — the plain text is at
  `error.message.message`, not `error.message` itself).
- Each `input[]` **target** is a bare key that becomes the sub-graph's `input.body.{key}` (e.g.
  `input[]=input.body.person_id -> person_id` feeds the sub-graph's `input.body.person_id`).
  There is **no whole-body `*` target** on `graph.extension` — map named keys (the `*` merge idiom
  is [`graph.task`](#task)-only).
- The node's **`result.*` namespace is the sub-graph's `output.body`**: `result` (bare) is the
  whole response body; `result.{key}` a field of it.
- The same contract applies to a **flow** target (`extension=flow://{flow-id}`): the named keys
  feed the flow's `input.body`, and `result.*` is the flow's `output.body`.
- The optional node `ttl` (duration syntax, e.g. `10s`) overrides the propagated `model.ttl` as
  the **deadline for the delegated call** — a shorter child deadline lets the sub-graph or flow
  time out first, so this node's `exception=` route catches the timeout and can retry within the
  parent graph's remaining budget (same parameter as [`graph.api.fetcher`](#api-fetcher) and
  [`graph.task`](#task)). The target's flow runs under that deadline plus one second: a flow's
  timeout has to be larger than the timeout of the task that waits for it, so the node's own wait
  always expires first, and a target that does not answer in time is this node's `408`
  `Timeout for N ms`, never the target's own `Flow timeout`. The target therefore sees a
  `model.ttl` one second above the node's deadline. An asynchronous node is not waited for and
  keeps the rule of its own section.
- The delegated graph or flow **inherits the caller's business correlation ID** (`model.cid`),
  the same way an Event Script sub-flow does — so a sub-graph that suspends persists its record
  under the shared cid scoped by its own graph id, and re-invoking with the same cid resumes it
  ([the orchestrator pattern](workflow-suspension.md#orchestrator-pattern)).
- On a handled failure, **`error.code` is the delegated call's response status** (the child's
  4xx/5xx, or the RPC timeout status `408` when the child's deadline fires).
- **With `for_each`, one failing element fails the node.** The node carries the status and error
  of the first failing element in list order - a later success never replaces them - and no
  further batch starts; an element that does not answer within the deadline is a `408`
  ([failure routing](command-reference.md#failure-routing)). An element whose failure should not
  fail the whole list handles it in its own sub-graph and answers with its outcome.

### Asynchronous — start the target and continue {#extension-async}

`async=true` starts the target and continues to the next node at once. A graph whose work runs longer
than a caller waits (an agent loop, a long review) answers the caller while the target runs: the parent
maps an advice into its output, and the generic endpoint returns it as the graph's response.

```
create node start-review
with type Extension
with properties
skill=graph.extension
extension=credit-review
async=true
input[]=input.body.application -> application
```

- **Nothing comes back.** The node takes no `output[]`, and the deployment gate refuses one. It also
  refuses `async` on any other skill, and a value other than `true` or `false`.
- **The target inherits the business correlation ID**, so its suspensions resume under that ID and its
  trace continues. It runs under its **own TTL** — a flow's `ttl`, or the TTL of the flow that runs graphs —
  not the parent's. The node's `ttl`, when it declares one, becomes the target's TTL.
- **`exception=` covers only a failure to start**: a target that does not exist (a graph id or a `flow://`
  id, both staged as `404`), or an input the target graph's root `schema` refuses (`400`, checked before
  the run starts, as the target's root would check it). A failure inside the target routes to the target's
  own handlers. The end of each run is logged with its status, the only record of an outcome nobody waits
  for.
- **With `for_each`, one run per element.** The node still continues at once; `concurrency` (1-30,
  default 3) bounds how many runs are active, and the next starts as an earlier one ends. Each run has its
  own TTL and its own end, and a run that suspends keeps its own record, keyed by its position in the list.
  Every element's input is checked before any run starts, so a refused element starts none. The
  [`for_each` suspension rules](workflow-suspension.md) apply unchanged: freeze a derived array into
  `model` before fanning out, and a suspending graph is never reached through a flow launched by
  `for_each`.
- **One notification for the whole set** is ONE asynchronous subgraph that fans out inside with a
  synchronous `for_each` and notifies at its end. A parent cannot join runs it does not wait for.

This is the seam between the semantic layer and the composable (Event Script) layer beneath it —
authoring the target flow: [Event Script AI agent guide](../event-script/ai-agent-guide.md) +
[flow grammar](../event-script/flow-grammar.md).

## graph.task {#task}

Invokes a **composable function** — a `TypedLambdaFunction` registered with `@PreLoad` — through its
route name. The lightweight way to plug a small piece of custom business logic into a graph: your
own function becomes, in effect, a custom skill.

```
skill=graph.task
task=<function-route>
input[]=input.body -> *                  # '*' merges the mapped value into the request body
input[]=text(minigraph) -> header.x-app  # 'header.{name}' sets a request header
input[]=input.body.id -> model.id        # 'model.{key}' stages a state-machine variable
output[]=result -> output.body
```

**The deployment gate holds the pair together.** A `task` route names a composable function the author
means to call, so CompileGraph rejects — as a hard error naming the node — a node carrying `task` with no
`skill`, a `task` under a skill that never calls one (only `graph.task`, `graph.suspend` and
`graph.resume` consume a task route), and a `graph.task` node with no `task`: each is an inert node the
graph would traverse while nothing runs.

Worked example (tutorial-13 — any registered route is callable, so `async.http.request` turns
the node into an HTTP client by configuration):

```
create node hello-task
with type Task
with properties
skill=graph.task
task=async.http.request
input[]=input.body.person_id -> model.person_id
input[]=text(http://127.0.0.1:${rest.server.port:8080}) -> host
input[]=text(/api/mdm/profile/{model.person_id}) -> url
input[]=text(GET) -> method
input[]=text(application/json) -> headers.accept
input[]=text(5000) -> headers.x-ttl
output[]=result -> output.body
```

`input[]` entries apply **in order**, so field mappings after a `*` merge into the request body,
and the body auto-converts when the function declares a PoJo input. A `model.{key}` target stages
a **state-machine variable** instead of a body field, and later entries can reference it as a
**dynamic variable** — `{model.person_id}` above resolves inside the `text(...)` constant, the
same idiom as Event Script. The `${rest.server.port:8080}` reference is **environment/config
substitution**, resolved when the model is loaded (at deployment compile, and at `instantiate
graph` for a dry-run) while the authored and exported model keeps the placeholder. The result lands at
`{node}.result` and response headers at `{node}.header` — in `output[]` mappings, **`result`
(bare) is the function's whole result** and `result.{key}` a field of it (same rule as
`graph.extension`). An `output[]` source is a constant, a simple-plugin call (`f:…`), `result`/`result.{key}`,
`model.*` or this node's own `{node}.*` — `input.*` is valid only on the input side; to echo a request value, stage it at
a mapper node (`input.body.id -> model.id`) and map `model.id` out. Any other source fails the node
with an error that names the entry. Optional `for_each[]` with `concurrency`
(1–30, default 3) iterates with bounded fork-join, the results in list order; one failing element
fails the node with its own status and error, and no further batch starts. `exception=<node>`
routes failures with the same generic `error.source`/`code`/`message`/`stack` context as
[`graph.api.fetcher`](#api-fetcher), so one handler serves them all
([failure routing](command-reference.md#failure-routing)).

**A static decision table is graph data, not function code.** A lookup table that changes with
legislation rather than with each request — a restriction rule by state, a rate by band — belongs on
a **skill-less node**. At instantiation the engine copies every node's properties into the state
machine, so the node's alias is a mapping source (`{node-name}` in the
[namespaces table](command-reference.md#namespaces)): a `graph.data.mapper` decision node resolves
the rule with the `lookup` simple plugin (the common case, no function at all), and **one `input[]`
entry hands the whole table to a generic function** when the ruling needs more than a lookup. Two
reasons to prefer it. **Readability:** the product owner reads and
certifies the rules on the graph, in the business vocabulary, and a new table ships as a new graph
version (`v2026-08-prime-rates`), never as a code change. **Simplicity:** one table replaces a ladder
of IF-THEN-ELSE — a chain of [`graph.math`](#math) decision nodes, or conditionals inside a composable
function — that grows a branch per rule and buries the ruling in control flow. Do not hard-code the
table in `graph.math` statements or in a function bundled with the graph: neither is reusable, and
neither is certifiable from the graph.

The table node, shared by both examples below — `keys` names the rules in priority order and each
rule lists the values that select it, every value a JSON array written as text so the node reads as
a table in the Playground:

```
create node state-rules
with type DecisionTable
with properties
keys=[ "community-property", "separate-property" ]
community-property=[ "CA", "TX" ]
separate-property=[ "NY" ]
```

**Common case — the `lookup` simple plugin, no function.** A [`graph.data.mapper`](#data-mapper)
node is the decision node: `f:lookup(table, value, default)` returns the name of the first rule that
lists the value (compared as text, case-insensitively), or the optional third argument on a miss
(`null` when it is omitted):

```
create node select-rule
with type Decision
with properties
skill=graph.data.mapper
mapping[]=f:lookup(state-rules, input.body.state, text(unknown)) -> output.body.rule
```

**When the ruling needs more than a lookup — a composable function.** One `input[]` entry hands the
whole table to the function; the function stays generic by reading the rule names from `table.keys`
and reconstructing the JSON-text lists (Java: `SimpleMapper.getInstance().getMapper().readValue(text,
List.class)`; Rust: `serde_json::from_str`), ignoring any other property on the node (a `purpose`, a
`source`). In the field, even complex rulings generalize into a small number of such decision-table
functions:

```
create node select-rule
with type Task
with properties
skill=graph.task
task=v1.decision.table
input[]=state-rules -> table
input[]=input.body.state -> key
output[]=result.rule -> output.body.rule
```

Two variations of the table node: `key[]=member` lines build a real list property (one row per
member in the Playground; `lookup` and the function accept both), and a nested table can be **one
JSON text property** (a multi-line `'''…'''` value) that [`f:json`](command-reference.md#constants)
parses at mapping time (`input[]=f:json(state-rules.table) -> table`) — `f:lookup` also takes the
table as JSON text directly. Wire the table node under the graph's island
(`connect knowledge to state-rules with table`) so that [no node is left unconnected](#island).
Pinned on both engines by `unit-test-lookup-1` (the plugin path: TX, ny and a miss defaulting to
`unknown`) and `unit-test-task-9` (the function path, incl. the `f:json` variation; an unknown key
returns the function's own 404 as the graph output). When the answer is a value per key rather
than a rule name, the table is a [keyed table](#keyed-table) read with a dynamic key.

**Gotchas:** the `task` route must exist at runtime or the node fails fast; a call is bounded by
`model.ttl` (default 30 s) — or by the node's optional `ttl` property (duration syntax, e.g.
`10s`), which overrides the propagated value for this node only, the same deadline override as
[`graph.api.fetcher`](#api-fetcher) and [`graph.extension`](#extension). That deadline bounds the
**event call** only — it cannot reach inside a generic function, so a function with its own
downstream timeout contract takes it from the input mapping: the AsyncHttpClient reads
`headers.x-ttl` in **milliseconds** as its HTTP timeout (default 30 s when absent) and propagates
it on the wire as the `X-TTL` header. For multi-step
orchestration, prefer [`graph.extension`](#extension) — `graph.task` is for a single function
call. Writing the function itself:
[function AI agent guide](../event-driven/ai-agent-guide.md) (`#[preload]` + `ComposableFunction`).

**`ttl` — one grammar, two meanings.** On the three calling skills (`graph.task`,
`graph.api.fetcher`, `graph.extension`) the node `ttl` is a **child-call deadline**; on the
[suspend node](#suspend) the same `<digits>` + `s`/`m`/`h`/`d` grammar sets the **store-record
expiry** — a persistence timer, not a deadline. On any other skill the property is rejected by
the CompileGraph gate and the playground pre-run check. (The Java engine has a third meaning —
a script execution deadline on `graph.js` — which does not exist here because
[`graph.js` is retired in this Rust port](#js); the validator's rejection message accordingly
names three skills, not four.) Note also that model metadata
(`model.cid`/`instance`/`flow`/`ttl`/`trace`/`parent`/`root`/`none`/`run`) is engine-managed and
**immutable** — a data mapping that writes to it is rejected at compile time (the CompileGraph
gate and the pre-run check) and again at runtime in both walker lanes. The per-node `ttl` is the
sanctioned deadline mechanism, not rewriting `model.ttl`.

**A task's provider on the node — `server.url` and `server.header[]` (RFC-0017).** When the function lives in a
language-pack sidecar or a container the engine's Event-over-HTTP map (`yaml.event.over.http`, loaded once at startup)
has never heard of — the shape of a hot-deployed graph on an engine that holds no user-defined function — the node
names the provider: `server.url=${TARGET_UTIL_SERVER}/api/event` is the provider's Event-over-HTTP endpoint, and each
`server.header[]=name: value` entry is a transport header on the call, such as a gateway's token, with the usual
`${...}` substitution so the graph holds the variable's name and never the secret. The URL holds no user id and
no password: a request to such a provider is refused with a 400 that says so, since a credential travels in a header. the provider named on the node wins
over a local function and over the Event-over-HTTP map — explicit beats implicit; a URL without a path gets
`/api/event`, and a URL with a path is used as written, which is how an API gateway's own path reaches the target. The
request's own `header.*` entries still travel inside the envelope to the function. The reachability check is skipped
(the provider decides, and its answer is the node's error: a 404 for a route it lacks, a 403 for a function it does
not publish - the Event API serves public functions only, so the provider's function must be public, as a language
pack's extension functions are), `for_each` calls one element at a time under the same
concurrency window, and the deadline travels as `X-TTL` as always. The same two properties are accepted on
[`graph.suspend`](#suspend) and [`graph.resume`](#resume), whose `task` names the state-store function, so a language
pack can host a state store. The gate refuses the property on any other skill, a header without a URL, a URL that does
not resolve to an absolute `http`/`https` URL (an unset variable leaves a path with no host; use `${VAR:default}` on a
developer's machine), and a header entry that is not `name: value`. Deployment:
[Hot deployment](ai-agent-guide.md#hot-deploy).

## graph.suspend {#suspend}

Persists the workflow state of the running graph to an external state store and lets the run
complete — the transaction resumes later through [`graph.resume`](#resume) with the same business
correlation ID. A **superset of `graph.task`**: the `task` property names the pluggable store
function, but the persistence envelope (`{cid, graph, node, ttl, model, seen, run}`) is assembled
by the skill itself — **no input/output mapping on the node**. The record is scoped by
**graph + cid** (the Redis reference keys it `graph:{graph_id}:{cid}`), so one business
transaction may suspend independently in each domain's graph and in each subgraph. When the
graph runs as one iteration of a parent's `for_each` fan-out, the iteration index is appended
as a third segment (`graph:{graph_id}:{cid}:{index}`) so concurrent iterations do not collide
— see [Workflow suspension](workflow-suspension.md#design-rules).

```
skill=graph.suspend
task=v1.redis.persist.model
ttl=2d
```

The node carrying this skill **must be named `suspend`** — a reserved alias like `root`/`end`.
Two patterns reach it, named after the node that pauses: a **checkpoint node** — a working node
with a drawn edge to `suspend` — pauses when its skill completes (the edge is the declaration; a
continuation edge is mandatory and the node is never re-executed on resume), and a **decision
node** pauses by returning `suspend` from its IF-THEN-ELSE (the decision re-executes against the
new input on every resume; it must not draw an edge to `suspend`). The ADRs call these shapes
*edge mode* and *jump mode*. The retired `suspend=true` property is ignored (deprecation
WARN). `ttl` is **mandatory with no default** (duration syntax `20s/5m/2h/2d`) — it becomes the
store record's expiry. Unless the graph staged its own `output.*`, the caller of the suspended
run receives `{"type": "suspended", "cid": ...}`.

**Gotchas:** the store must acknowledge (2xx) before the graph completes — a failed persist fails
the node (`exception=` routes it); a suspension point must be the sole active branch (never
between a fan-out and its join); only `model.*` survives — map what later steps need into the
model **before** the checkpoint. Full story: [Workflow Suspension](workflow-suspension.md).

## graph.resume {#resume}

Restores the workflow state persisted by [`graph.suspend`](#suspend) and continues traversal at
the recorded suspension point — **past a checkpoint node without re-executing it**, or by
**re-executing a decision node** against the new request input. Also a superset of
`graph.task` — the `task` property names the store function (`type=get`, body `{cid, graph}` —
the graph id scopes the lookup to this graph's own records),
restoration is encapsulated, no mapping on the node.

```
skill=graph.resume
task=v1.redis.retrieve.model
```

Place it early — conventionally named `resume`, right after `root` or after setup nodes. Found:
the persisted model merges into the state machine (the current run's reserved keys always win),
traversal bookkeeping is restored (downstream joins still see pre-suspension branches), and the
walker jumps past the checkpoint onto its normal path. Not found — a **fresh transaction (the
normal first-run case)** or an expired record: traversal continues along the node's own forward
path. Either way the skill sets **`model.run`** to `resume` or `fresh`; the engine does not
distinguish absent from expired, so handling that condition is application logic — gate the
forward path with a `graph.math` IF-THEN-ELSE on `model.run` (or a `graph.task`) to reject,
advise the UI, or jump to a recovery node.

**Gotchas:** the record is consumed on retrieval (a duplicate resume behaves as a fresh run, never
a double execution); `model.cid` is the retrieval key, so resume-bearing endpoints deserve
rest.yaml `authentication`. Full story: [Workflow Suspension](workflow-suspension.md).

## graph.join {#join}

A synchronization barrier for parallel branches. It returns `next` **only when all** connected
upstream nodes have completed, and `.sink` (pause) until then. **Completion is success-only and
current**: a branch that failed into its `exception=` route does not count while it retries, and
a `RESET` node stops counting until it re-executes successfully — so a retry loop feeding a join
holds the barrier instead of firing it prematurely. A **chained upstream join** counts only once
it actually **fired** (an evaluation that sank does not count), so multi-stage joins compose
safely.

```
skill=graph.join
```

```
connect fetch-name to join with done
connect fetch-address to join with done
connect join to combine with proceed
```

**Gotchas:** needs at least two predecessors to be meaningful; it is the explicit fork-join
mechanism — without it, traversal proceeds as branches complete. The fork side needs no special
node: **multiple outgoing connections from one node run their branches in parallel** (see
[connect](command-reference.md#connect)). Data mapping is thread-safe, but branches should not
overwrite the **same scalar key** (last writer wins) — use per-branch `model.*` keys, or the
race-free `[]` **list append** (element order then follows completion order; use numeric indices
after the join when order must be deterministic).

## graph.island {#island}

Marks an **isolated** node: it always returns `.sink`, so traversal does not continue through it.
That isolation is the point — an island is **not executable, but it is required knowledge
structure**: linking Dictionary, Provider, and data-entity nodes under it gives the graph its
**entity-relationship diagram**. The graph is living documentation of enterprise knowledge — a
new joiner (or an agent) discovers the domain model by reading the connected dictionaries and
entities, not just the execution path.

**Convention (required): leave no node unconnected** — wire every config node into the island
structure (see [Island — the knowledge layer](command-reference.md#island)):

```
skill=graph.island
```

```
connect root to dictionary with contains
connect dictionary to person-name with data
connect dictionary to person-address with data
connect person-name to mdm-profile with provider
connect person-address to mdm-profile with provider
```

## Progress events — watching a run {#progress}

A caller that watches a run gets **progress events** while it goes on, then **one terminal event**: `result` (the
run's response, a suspension's advice included) or `error`. A caller that waits for the result alone gets nothing
new. The entry decides the transport:

| Entry | Return route | Receives |
| --- | --- | --- |
| REST, a plain response | the REST automation's response route | the final result only, as before |
| REST with `stream: true` | the request's ordered reply lane | progress events, then the result, as server-sent events (`event:` names the type); a run that sends no progress answers single-shot |
| WebSocket, `/ws/graph-run/{graph_id}` | the session | one text frame per event; the session closes after the result ([`graph.websocket.enabled`](../configuration-reference.md#graph-websocket-enabled)) |
| any event (Kafka, Event-over-HTTP, another flow) | the route its [`x-return-path`](../reserved-names-and-headers.md#x-return-path) names | progress events, then the result, when [`return.path.routes`](../configuration-reference.md#return-path-routes) declares the route |

**A node opts in with `progress={text}`.** The engine sends `node.start` with the text when it reaches the node.
On a `graph.task` node the function also gets `x-return-path` for its own events - `llm.run` sends `run.start`,
`turn.start`, `turn.end`, `tool.start`, `tool.end`, `approval.wait` and `run.end` - and a synchronous
`graph.extension` subgraph returns its events the same way, naming itself. A node without the property sends
nothing and passes nothing, so a function that forwards its headers cannot leak a caller's return path.
CompileGraph refuses a blank `progress` and an input mapping to `header.x-return-path`.

**Every request of a `graph.task` node also carries `x-graph-id` and `x-node`** - the graph's id and the node's
alias, set by the engine after the input mapping (see
[the graph context headers](../reserved-names-and-headers.md#x-graph-id)); `llm.run` copies both onto each
`llm.chat` turn, so the LLM helper's transcript audit store records the graph and the node of every model turn.
A request that is one iteration of a `for_each` - the node's own, or that of a parent whose `graph.extension` node
runs this graph for each element - carries `x-iteration-index` as well, the position of the iteration from zero.

```
create node investigate
with type Task
with properties
skill=graph.task
task=llm.run
progress=Investigating the order
input[]=f:json(credit-tools.tools) -> tools
input[]=input.body.question -> prompt
```

Every event is one JSON object:

```json
{ "type": "progress", "event": "tool.start", "seq": 4, "time": "2026-11-04T23:30:11.120Z",
  "cid": "6f1e0c2a8b4d4f7e9a3c5d2b1e0f4a7c", "graph": "credit-review", "node": "investigate",
  "data": { "turn": 1, "id": "c1", "name": "credit_limit", "route": "credit.limit.lookup" } }
```

- `seq` counts from 1 for each sender - the engine, or one `llm.run` call - which `graph` and `node` identify, so a
  receiver orders a sender's events by `seq` and finds a gap the same way. A transport may not keep order.
- `message` (on `node.start`, the property's text) and `data` carry names, routes, counts and statuses only: never
  model output, a tool's input or a tool's result.
- The terminal event carries `status`, and `body` on a `result` or `message` on an `error`.

**How it works.** The function of a node with `progress` is given the node's **relay** (`graph.progress.*`, a
private route of the run), not the caller's route: the relay names the sender's graph and node, frames each event
for the transport, and is drained before the terminal event, so every event a sender sent arrives before the end.
The engine sends and never waits: delivery belongs to the route (a Kafka wrapper gives durability), and a failing
return route never fails the run. Progress events are sent untraced (`PostOffice::send_untraced`). A run that ends
without a terminal event of its own - a flow timeout - still ends its caller's channel with an `error`. A run that
suspends sends its advice as the `result`; a resume is a new run, watched or not.

On a `stream: true` endpoint the engine opens the stream with its own idle allowance, the flow's TTL plus a few
seconds, because this engine's HTTP edge times a stream's idle allowance exactly: the engine's own terminal event -
an `error` when the flow times out after the run streamed progress - and the `done` event always reach the client
before the edge would time the stream out.

**The generic return path.** `x-return-path` names any composable function: a local function, a route another
application serves over Event-over-HTTP, or a wrapper that publishes each event to a Kafka topic - the
`kafka.progress.publisher` sample in `examples/kafka-demo` computes the partition from the event's `cid`, so one
run's events stay in order on one partition. A new transport is a new wrapper function, never an engine change.

## See also {#see-also}

- [MiniGraph command grammar](command-reference.md) — the full command language, the
  [constant set](command-reference.md#constants), and
  [Provider & Dictionary authoring](command-reference.md#provider-dictionary).
- [AI agent guide](ai-agent-guide.md) — driving the Playground via the companion endpoint.
- [`minigraph-commands.json`](minigraph-commands.json) — the machine-readable command catalog.
