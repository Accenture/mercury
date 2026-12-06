# Log masking

An elective filter for the application log - the Rust twin of the Java `extensions/log-masking`
(RFC-0019 of mercury-composable). It wraps the engine's logger and applies the rules of your
`log-masking.yaml` to a line before the engine's logger writes it.

It is a best effort. It masks what your rules match, in what it reads, and nothing else; it is not a
detector of credentials or of personal data. Nothing is masked until your application calls
`log_masking::install()`, and it costs time on every line.

The guide is `docs/guides/log-masking.md`: the rule file, how to write a pattern, what the filter
reads and what it does not reach, and what it costs.

## Use it

```toml
[dependencies]
mercury-platform-core = "x.y.z"
mercury-log-masking = "x.y.z"
```

> `x.y.z` denotes the current Mercury version shown in the root `Cargo.toml`.

Write the application's `main` yourself, in place of `platform_core::auto_start_main!()`, and install
the masking logger before the engine starts. The `log` crate takes one logger for a process, and the
engine's own `logging::init()` leaves a logger that is in place where it is.

```rust
fn main() -> Result<(), platform_core::AppError> {
    // the application's own resources/ folder, as auto_start_main!() sets it
    platform_core::resources::prepend_resource_root(concat!(env!("CARGO_MANIFEST_DIR"), "/resources"));
    // reads classpath:/log-masking.yaml; an error here stops the start
    log_masking::install()?;
    platform_core::AutoStart::run()
}
```

Copy the sample rule file `sample/log-masking.yaml` into the `resources` folder of your application
and make it yours. It is a few labelled rules to start from, and not a list of what is personal
data.

```yaml
masking:
  max.length: 8192
  rules:
    - name: 'bearer token'
      pattern: 'Bearer\s+([A-Za-z0-9._~+/=-]+)'
    - name: 'e-mail address'
      pattern: '[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}'
      replacement: '<e-mail>'
```

When the application starts, one line says what is in force:

```text
Log masking is in force: 4 rule(s) of classpath:/log-masking.yaml, max.length 8192
```

A rule file that is not there, or that holds a rule the crate cannot use, is an error of `install()`
that names the file and the key at fault. Returned from `main`, it stops the start: a filter that
quietly filters nothing is worse than none.

## What is in the crate

| | |
|:--|:--|
| `install()`, `install_from(location)` | Put the masking logger in place around the engine's logger |
| `MaskingLogger` | The logger: wraps any `log::Log`, for an application that has a logger of its own |
| `MaskingRules` | The rules of a rule file, and what they do to a text and to a structured message |
| `sample/log-masking.yaml` | The sample rule file, to copy |

## Tests

- `tests/log_masking_vectors.rs` holds the rules to `log-masking-vectors.json`, the vector file that the
  Java engine's module shares, and holds the sample rule file to the vectors' sample set.
- `tests/masking_logger.rs` runs the masking logger with the sample rules: a text line, a structured
  message and a trace record.
- `tests/install.rs` installs it as an application does.
- `tests/cost.rs` measures lines per second with the masking logger and without it.
