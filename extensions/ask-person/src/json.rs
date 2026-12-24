//
// Copyright 2018-2026 Accenture Technology
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//     http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.
//

//! Rust port of the Java `Json` (`org.platformlambda.askperson.Json`): canonical JSON text - an
//! object's keys sorted, no spaces, Unicode kept as it is, and a whole number without a fraction.
//! It is the form a resume token's payload is signed as, which the language packs write with
//! `sort_keys` and `separators=(",", ":")`. The tests compare two JSON values by it.
//!
//! *Rust port:* MessagePack's binary and extension values have no JSON form. Java writes any other
//! object by its `toString`, which for a `byte[]` is its identity; the port writes the bytes as
//! UTF-8 text (lossy), as the agent loop's crate does.

use rmpv::Value;

use crate::value::{java_cmp, key_text};

/// A value as canonical JSON text.
pub fn canonical(value: &Value) -> String {
    let mut out = String::new();
    write(&mut out, value);
    out
}

fn write(out: &mut String, value: &Value) {
    match value {
        Value::Nil => out.push_str("null"),
        Value::Boolean(b) => out.push_str(if *b { "true" } else { "false" }),
        Value::Integer(n) => out.push_str(&n.to_string()),
        Value::F32(f) => out.push_str(&double(f64::from(*f))),
        Value::F64(f) => out.push_str(&double(*f)),
        Value::String(s) => quote(out, &String::from_utf8_lossy(s.as_bytes())),
        Value::Map(entries) => write_map(out, entries),
        Value::Array(items) => {
            out.push('[');
            for (i, item) in items.iter().enumerate() {
                if i > 0 {
                    out.push(',');
                }
                write(out, item);
            }
            out.push(']');
        }
        Value::Binary(bytes) => quote(out, &String::from_utf8_lossy(bytes)),
        Value::Ext(_, bytes) => quote(out, &String::from_utf8_lossy(bytes)),
    }
}

/// The keys in Java `TreeMap<String, _>` order; of a repeated key the last value, as successive
/// puts leave it.
fn write_map(out: &mut String, entries: &[(Value, Value)]) {
    let mut sorted: Vec<(String, &Value)> = Vec::with_capacity(entries.len());
    for (key, value) in entries {
        let key = key_text(key);
        match sorted.iter_mut().find(|(name, _)| *name == key) {
            Some(entry) => entry.1 = value,
            None => sorted.push((key, value)),
        }
    }
    sorted.sort_by(|a, b| java_cmp(&a.0, &b.0));
    out.push('{');
    for (i, (key, value)) in sorted.iter().enumerate() {
        if i > 0 {
            out.push(',');
        }
        quote(out, key);
        out.push(':');
        write(out, value);
    }
    out.push('}');
}

/// A whole value that a long holds is written as one, so 25 and 25.0 are the same value; any other
/// value as Java's `String.valueOf(double)` writes it.
fn double(d: f64) -> String {
    if d.fract() == 0.0 && d.abs() < 9.0e15 {
        return (d as i64).to_string();
    }
    if d.is_nan() {
        return "NaN".to_string();
    }
    if d.is_infinite() {
        return if d > 0.0 { "Infinity" } else { "-Infinity" }.to_string();
    }
    if (1.0e-3..1.0e7).contains(&d.abs()) {
        return d.to_string();
    }
    // Java's computerized scientific notation: a mantissa with at least one decimal, then E
    let text = format!("{d:e}");
    let (mantissa, exponent) = text.split_once('e').unwrap_or((&text, "0"));
    if mantissa.contains('.') {
        format!("{mantissa}E{exponent}")
    } else {
        format!("{mantissa}.0E{exponent}")
    }
}

fn quote(out: &mut String, s: &str) {
    out.push('"');
    for c in s.chars() {
        match c {
            '"' => out.push_str("\\\""),
            '\\' => out.push_str("\\\\"),
            '\n' => out.push_str("\\n"),
            '\r' => out.push_str("\\r"),
            '\t' => out.push_str("\\t"),
            '\u{8}' => out.push_str("\\b"),
            '\u{c}' => out.push_str("\\f"),
            c if (c as u32) < 0x20 => out.push_str(&format!("\\u{:04x}", c as u32)),
            c => out.push(c),
        }
    }
    out.push('"');
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::value::map_of;

    #[test]
    fn keys_are_sorted_and_nothing_is_spaced() {
        let value = map_of(vec![
            ("q", Value::from("é\n\u{1}\"")),
            ("c", Value::Array(vec![Value::from(1), Value::F64(2.0)])),
            ("e", Value::Nil),
            ("b", Value::Boolean(true)),
        ]);
        assert_eq!(
            canonical(&value),
            "{\"b\":true,\"c\":[1,2],\"e\":null,\"q\":\"é\\n\\u0001\\\"\"}"
        );
    }

    #[test]
    fn of_a_repeated_key_the_last_value_is_written() {
        let value = map_of(vec![("a", Value::from(1)), ("a", Value::from(2))]);
        assert_eq!(canonical(&value), "{\"a\":2}");
    }

    #[test]
    fn a_number_is_written_as_java_writes_it() {
        assert_eq!(canonical(&Value::F64(25.0)), "25");
        assert_eq!(canonical(&Value::F64(-0.0)), "0");
        assert_eq!(canonical(&Value::F64(1.5)), "1.5");
        assert_eq!(canonical(&Value::F32(0.5)), "0.5");
        assert_eq!(canonical(&Value::F64(1.0e-5)), "1.0E-5");
        assert_eq!(canonical(&Value::F64(1.25e20)), "1.25E20");
        assert_eq!(canonical(&Value::F64(1.0e16)), "1.0E16");
        assert_eq!(canonical(&Value::F64(f64::NAN)), "NaN");
        assert_eq!(canonical(&Value::F64(f64::NEG_INFINITY)), "-Infinity");
        assert_eq!(canonical(&Value::from(-7)), "-7");
    }

    #[test]
    fn a_key_that_is_no_text_and_bytes_have_a_form() {
        let value = Value::Map(vec![(Value::from(1), Value::Binary(b"ab".to_vec()))]);
        assert_eq!(canonical(&value), "{\"1\":\"ab\"}");
    }
}
