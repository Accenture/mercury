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

//! Rust port of the Java `InboxText` (`org.platformlambda.simpleinbox.InboxText`): the texts of a page
//! and how a time is read and written. Everything here is a rule that the Java twin of this
//! gateway follows too, so that both write the same file for the same message: the shared vector
//! file holds them.
//!
//! **Behavior parity.** A time is an instant in epoch milliseconds, computed with the civil-calendar
//! arithmetic the engine's own timestamps use, so that every date the Java reader accepts - the
//! years 0001 to 9999 - is accepted here. A text is blank by Java's `String.isBlank()`, and the
//! keys of a facts block and the headers of a command are ordered as a Java `TreeMap` orders them,
//! by UTF-16 code units.

use std::cmp::Ordering;

use rmpv::Value;

const LAST_YEAR: i64 = 9999;
const DAY_MS: i64 = 86_400_000;
const DELETE: char = '\u{7f}';

/// The local time of the file names and of the times on a page: the machine's time zone for the
/// application, a fixed offset of UTC for the shared vector file.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Zone {
    /// The machine's time zone (Java `ZoneId.systemDefault()`).
    System,
    /// A fixed offset of UTC, in seconds east of Greenwich.
    Fixed(i32),
}

impl Zone {
    /// A fixed offset written `+01:00` or `-05:30` (Java `ZoneId.of`), or `None`.
    pub fn fixed(text: &str) -> Option<Zone> {
        let mut cursor = Cursor::new(text);
        let negative = cursor.sign()?;
        let hours = cursor.digits(2)?;
        let minutes = if cursor.eat(b':') {
            cursor.digits(2)?
        } else {
            return None;
        };
        if !cursor.done() || hours > 18 || minutes > 59 {
            return None;
        }
        let seconds = (hours * 60 + minutes) * 60;
        Some(Zone::Fixed(if negative { -seconds } else { seconds } as i32))
    }

    /// The offset of UTC, in seconds, that the zone has at an instant.
    fn offset_seconds(&self, instant: i64) -> i64 {
        match self {
            Zone::Fixed(seconds) => i64::from(*seconds),
            Zone::System => jiff::Timestamp::from_millisecond(instant)
                .map(|at| i64::from(jiff::tz::TimeZone::system().to_offset(at).seconds()))
                .unwrap_or(0),
        }
    }
}

/// The time now, in epoch milliseconds.
pub fn now() -> i64 {
    std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|elapsed| elapsed.as_millis() as i64)
        .unwrap_or(0)
}

// ---- values ------------------------------------------------------------------------------------

/// Java `map.get(key)`: the value at `key`, `None` when the key is missing or holds nil. A map
/// that repeats a key answers with the last one, as a Java map built by successive puts does.
pub(crate) fn get<'a>(map: &'a Value, key: &str) -> Option<&'a Value> {
    entries(map)
        .iter()
        .rev()
        .find(|(name, _)| name.as_str() == Some(key))
        .map(|(_, value)| value)
        .filter(|value| !value.is_nil())
}

/// The entries of a map, or none for any other value.
pub(crate) fn entries(map: &Value) -> &[(Value, Value)] {
    match map {
        Value::Map(entries) => entries,
        _ => &[],
    }
}

/// The elements of a list, or `None` for any other value.
pub(crate) fn list(value: Option<&Value>) -> Option<&[Value]> {
    match value {
        Some(Value::Array(items)) => Some(items),
        _ => None,
    }
}

/// The text of a string value, or `None` for any other value.
pub(crate) fn text(value: Option<&Value>) -> Option<&str> {
    value.and_then(Value::as_str)
}

/// The text at `key` of a map that the reader has checked; empty when it is not there.
pub(crate) fn text_at<'a>(map: &'a Value, key: &str) -> &'a str {
    text(get(map, key)).unwrap_or_default()
}

/// A map key as text (Java `String.valueOf(key)`).
pub(crate) fn key_text(key: &Value) -> String {
    match key.as_str() {
        Some(text) => text.to_string(),
        None => key.to_string(),
    }
}

/// Java `String.compareTo`: UTF-16 code unit order, as a `TreeMap<String, _>` keeps it.
pub(crate) fn java_cmp(a: &str, b: &str) -> Ordering {
    a.encode_utf16().cmp(b.encode_utf16())
}

/// The 24 characters of white space: the tab to the carriage return, the space, and the Unicode
/// spaces - what the Inbox dashboard of the language packs takes off a text.
pub(crate) fn space(c: char) -> bool {
    matches!(
        c,
        '\t' | '\n' | '\u{b}' | '\u{c}' | '\r' | ' ' | '\u{a0}' | '\u{1680}' | '\u{2000}'
            ..='\u{200a}' | '\u{2028}' | '\u{2029}' | '\u{202f}' | '\u{205f}' | '\u{3000}'
    )
}

/// True for text that says something: a text with more in it than white space, as the Inbox
/// dashboard reads one, so that the two gateways refuse the same messages.
pub(crate) fn said_text(text: &str) -> bool {
    !text.chars().all(space)
}

/// A text without the white space at its ends: the 24 characters that [`said_text`] looks past.
pub(crate) fn trimmed(text: &str) -> &str {
    text.trim_matches(space)
}

/// True for a value that a page shows as a paragraph: there is something left of it as one.
pub(crate) fn shown(value: Option<&Value>) -> bool {
    text(value).is_some_and(|given| !paragraph(given).is_empty())
}

/// True for a value that is text and says something.
pub(crate) fn said(value: Option<&Value>) -> bool {
    text(value).is_some_and(said_text)
}

// ---- texts -------------------------------------------------------------------------------------

/// True for a control character or the space: what a line cannot hold, or holds as one space.
fn blank(c: char) -> bool {
    c <= ' ' || c == DELETE
}

/// True for a text without a control character, which a line of a command can hold as it is.
pub(crate) fn fits_one_line(text: &str) -> bool {
    !text.chars().any(|c| c < ' ' || c == DELETE)
}

/// A text on one line: every run of control characters and spaces is one space, and none at the
/// ends.
pub fn one_line(text: &str) -> String {
    let mut line = String::new();
    let mut gap = false;
    for c in text.chars() {
        if blank(c) {
            gap = true;
        } else {
            if gap && !line.is_empty() {
                line.push(' ');
            }
            gap = false;
            line.push(c);
        }
    }
    line
}

/// The text of a heading or a label.
pub(crate) fn heading(text: &str) -> String {
    let line = one_line(text);
    if line.is_empty() {
        "(none)".to_string()
    } else {
        line
    }
}

/// A text between two backticks, so it holds none of its own.
pub(crate) fn code(text: &str) -> String {
    one_line(text).replace('`', "'")
}

/// A word of an answer's statement of who answered, which may be missing or no text.
pub(crate) fn word(value: Option<&Value>) -> String {
    let word = text(value).map(code).unwrap_or_default();
    if word.is_empty() {
        "unknown".to_string()
    } else {
        word
    }
}

/// A paragraph: its line ends as line feeds, and nothing blank around it.
pub(crate) fn paragraph(text: &str) -> String {
    text.replace("\r\n", "\n")
        .replace('\r', "\n")
        .trim_matches(blank)
        .to_string()
}

/// A word of a POSIX shell: single quotes, and a single quote inside as `'\''`.
pub(crate) fn quoted(text: &str) -> String {
    format!("'{}'", text.replace('\'', "'\\''"))
}

// ---- times -------------------------------------------------------------------------------------

/// Reads a text from its start: the digits, the marks and the end that a time is made of.
struct Cursor<'a> {
    bytes: &'a [u8],
    at: usize,
}

impl<'a> Cursor<'a> {
    fn new(text: &'a str) -> Cursor<'a> {
        Cursor {
            bytes: text.as_bytes(),
            at: 0,
        }
    }

    fn peek(&self) -> Option<u8> {
        self.bytes.get(self.at).copied()
    }

    fn done(&self) -> bool {
        self.at == self.bytes.len()
    }

    /// Takes `byte` when it is next.
    fn eat(&mut self, byte: u8) -> bool {
        let found = self.peek() == Some(byte);
        if found {
            self.at += 1;
        }
        found
    }

    /// Requires `byte` next.
    fn expect(&mut self, byte: u8) -> Option<()> {
        self.eat(byte).then_some(())
    }

    /// A plus or a minus: true for the minus.
    fn sign(&mut self) -> Option<bool> {
        if self.eat(b'+') {
            Some(false)
        } else if self.eat(b'-') {
            Some(true)
        } else {
            None
        }
    }

    /// Exactly `count` ASCII digits, as a number.
    fn digits(&mut self, count: usize) -> Option<i64> {
        let mut number = 0;
        for _ in 0..count {
            let digit = self.peek().filter(u8::is_ascii_digit)?;
            number = number * 10 + i64::from(digit - b'0');
            self.at += 1;
        }
        Some(number)
    }

    /// The digits of a fraction: one to nine of them, read to the millisecond.
    fn fraction_millis(&mut self) -> Option<i64> {
        let from = self.at;
        while self.peek().is_some_and(|byte| byte.is_ascii_digit()) {
            self.at += 1;
        }
        let digits = &self.bytes[from..self.at];
        if digits.is_empty() || digits.len() > 9 {
            return None;
        }
        let mut millis = 0;
        for place in 0..3 {
            millis = millis * 10 + i64::from(digits.get(place).map_or(0, |digit| digit - b'0'));
        }
        Some(millis)
    }
}

/// An ISO-8601 time with `Z` or an offset, as the Inbox dashboard of the language packs reads one,
/// so that the two gateways refuse the same messages: a date, an upper-case T, a time to the
/// minute or to the second with a fraction of up to nine digits, read to the millisecond. The
/// instant in epoch milliseconds, or `None` when the value is no such time.
pub fn instant_of(value: Option<&Value>) -> Option<i64> {
    let mut cursor = Cursor::new(text(value)?);
    let year = cursor.digits(4)?;
    cursor.expect(b'-')?;
    let month = cursor.digits(2)?;
    cursor.expect(b'-')?;
    let day = cursor.digits(2)?;
    cursor.expect(b'T')?;
    let hour = cursor.digits(2)?;
    cursor.expect(b':')?;
    let minute = cursor.digits(2)?;
    let mut second = 0;
    let mut millis = 0;
    if cursor.eat(b':') {
        second = cursor.digits(2)?;
        if cursor.eat(b'.') {
            millis = cursor.fraction_millis()?;
        }
    }
    let (negative, hours, minutes) = if cursor.eat(b'Z') {
        (false, 0, 0)
    } else {
        let negative = cursor.sign()?;
        let hours = cursor.digits(2)?;
        cursor.expect(b':')?;
        (negative, hours, cursor.digits(2)?)
    };
    if !cursor.done() || hours > 23 || minutes > 59 {
        return None;
    }
    let written = utc(year, month, day, hour, minute, second, millis)?;
    shifted(written, negative, hours, minutes)
}

/// The time that a page shows, read back: `2026-12-24 08:30:20 +01:00`.
pub(crate) fn local_instant_of(text: &str) -> Option<i64> {
    let mut cursor = Cursor::new(text);
    let year = cursor.digits(4)?;
    cursor.expect(b'-')?;
    let month = cursor.digits(2)?;
    cursor.expect(b'-')?;
    let day = cursor.digits(2)?;
    cursor.expect(b' ')?;
    let hour = cursor.digits(2)?;
    cursor.expect(b':')?;
    let minute = cursor.digits(2)?;
    cursor.expect(b':')?;
    let second = cursor.digits(2)?;
    cursor.expect(b' ')?;
    let negative = cursor.sign()?;
    let hours = cursor.digits(2)?;
    cursor.expect(b':')?;
    let minutes = cursor.digits(2)?;
    if !cursor.done() {
        return None;
    }
    let written = utc(year, month, day, hour, minute, second, 0)?;
    shifted(written, negative, hours, minutes)
}

/// A date and a time of UTC as an instant, or `None` for a date the calendar does not have, a
/// time the clock does not have, and a year before 0001.
fn utc(
    year: i64,
    month: i64,
    day: i64,
    hour: i64,
    minute: i64,
    second: i64,
    millis: i64,
) -> Option<i64> {
    let valid = year >= 1
        && (1..=12).contains(&month)
        && day >= 1
        && day <= days_in_month(year, month)
        && hour <= 23
        && minute <= 59
        && second <= 59;
    valid.then(|| {
        days_from_civil(year, month, day) * DAY_MS
            + ((hour * 60 + minute) * 60 + second) * 1000
            + millis
    })
}

/// The instant that a written time names with its offset, or `None` outside the years 0001 to
/// 9999 of UTC.
fn shifted(written: i64, negative: bool, hours: i64, minutes: i64) -> Option<i64> {
    let shift = (hours * 60 + minutes) * 60_000;
    let instant = if negative {
        written + shift
    } else {
        written - shift
    };
    let (year, _, _) = civil_from_days(instant.div_euclid(DAY_MS));
    (1..=LAST_YEAR).contains(&year).then_some(instant)
}

fn days_in_month(year: i64, month: i64) -> i64 {
    match month {
        4 | 6 | 9 | 11 => 30,
        2 if year % 4 == 0 && (year % 100 != 0 || year % 400 == 0) => 29,
        2 => 28,
        _ => 31,
    }
}

/// The days from 1970-01-01 to a date of the proleptic Gregorian calendar (Howard Hinnant's
/// `days_from_civil`).
fn days_from_civil(year: i64, month: i64, day: i64) -> i64 {
    let year = if month <= 2 { year - 1 } else { year };
    let era = year.div_euclid(400);
    let year_of_era = year.rem_euclid(400);
    let day_of_year = (153 * (if month > 2 { month - 3 } else { month + 9 }) + 2) / 5 + day - 1;
    let day_of_era = year_of_era * 365 + year_of_era / 4 - year_of_era / 100 + day_of_year;
    era * 146_097 + day_of_era - 719_468
}

/// The year, the month and the day of a count of days from 1970-01-01 (`civil_from_days`).
fn civil_from_days(days: i64) -> (i64, i64, i64) {
    let days = days + 719_468;
    let era = days.div_euclid(146_097);
    let day_of_era = days.rem_euclid(146_097);
    let year_of_era =
        (day_of_era - day_of_era / 1460 + day_of_era / 36_524 - day_of_era / 146_096) / 365;
    let day_of_year = day_of_era - (365 * year_of_era + year_of_era / 4 - year_of_era / 100);
    let shifted_month = (5 * day_of_year + 2) / 153;
    let day = day_of_year - (153 * shifted_month + 2) / 5 + 1;
    let month = if shifted_month < 10 {
        shifted_month + 3
    } else {
        shifted_month - 9
    };
    let year = year_of_era + era * 400 + i64::from(month <= 2);
    (year, month, day)
}

/// The parts of an instant in a zone: the date, the time of day to the millisecond and the
/// zone's offset in seconds.
struct Local {
    year: i64,
    month: i64,
    day: i64,
    hour: i64,
    minute: i64,
    second: i64,
    millis: i64,
    offset: i64,
}

fn local_parts(instant: i64, zone: Zone) -> Local {
    let offset = zone.offset_seconds(instant);
    let there = instant + offset * 1000;
    let (year, month, day) = civil_from_days(there.div_euclid(DAY_MS));
    let of_day = there.rem_euclid(DAY_MS);
    Local {
        year,
        month,
        day,
        hour: of_day / 3_600_000,
        minute: of_day / 60_000 % 60,
        second: of_day / 1000 % 60,
        millis: of_day % 1000,
        offset,
    }
}

/// A time as a page shows it: the folder's local time with its offset.
pub fn local(instant: i64, zone: Zone) -> String {
    let at = local_parts(instant, zone);
    let minutes = at.offset.abs() / 60;
    format!(
        "{:04}-{:02}-{:02} {:02}:{:02}:{:02} {}{:02}:{:02}",
        at.year,
        at.month,
        at.day,
        at.hour,
        at.minute,
        at.second,
        if at.offset < 0 { '-' } else { '+' },
        minutes / 60,
        minutes % 60
    )
}

/// A time as a comment line begins: the folder's local time to the minute, without its offset.
pub(crate) fn minute(instant: i64, zone: Zone) -> String {
    let at = local_parts(instant, zone);
    format!(
        "{:04}-{:02}-{:02} {:02}:{:02}",
        at.year, at.month, at.day, at.hour, at.minute
    )
}

/// A time as a message carries it: UTC, to the millisecond.
pub(crate) fn iso(instant: i64) -> String {
    let at = local_parts(instant, Zone::Fixed(0));
    format!(
        "{:04}-{:02}-{:02}T{:02}:{:02}:{:02}.{:03}Z",
        at.year, at.month, at.day, at.hour, at.minute, at.second, at.millis
    )
}

/// The instant of a date and a time to the minute in a zone, as a comment line names one, or
/// `None` for a date the calendar does not have, a time the clock does not have, and an instant
/// outside the years 0001 to 9999 of UTC. A time that the zone has twice is the earlier one, and
/// a time that it skips is read with the offset before the gap (Java `LocalDateTime.atZone`).
pub(crate) fn minute_instant(
    year: i64,
    month: i64,
    day: i64,
    hour: i64,
    minute: i64,
    zone: Zone,
) -> Option<i64> {
    let written = utc(year, month, day, hour, minute, 0, 0)?;
    let instant = match zone {
        Zone::Fixed(seconds) => written - i64::from(seconds) * 1000,
        Zone::System => {
            let civil = jiff::civil::DateTime::new(
                i16::try_from(year).ok()?,
                i8::try_from(month).ok()?,
                i8::try_from(day).ok()?,
                i8::try_from(hour).ok()?,
                i8::try_from(minute).ok()?,
                0,
                0,
            )
            .ok()?;
            jiff::tz::TimeZone::system()
                .to_ambiguous_timestamp(civil)
                .compatible()
                .ok()?
                .as_millisecond()
        }
    };
    let (in_utc, _, _) = civil_from_days(instant.div_euclid(DAY_MS));
    (1..=LAST_YEAR).contains(&in_utc).then_some(instant)
}

/// A time as a file name begins: the folder's local time to the millisecond.
pub(crate) fn stamp(instant: i64, zone: Zone) -> String {
    let at = local_parts(instant, zone);
    format!(
        "{:04}{:02}{:02}-{:02}{:02}{:02}-{:03}",
        at.year, at.month, at.day, at.hour, at.minute, at.second, at.millis
    )
}

// ---- JSON --------------------------------------------------------------------------------------

/// A JSON string: the quotes, the backslash and the control characters escaped, everything else
/// as it is.
pub(crate) fn json(text: &str) -> String {
    let mut out = String::new();
    quote(&mut out, text);
    out
}

/// A JSON value over several lines: two spaces a level, an object's keys sorted.
pub(crate) fn pretty(value: &Value) -> String {
    let mut out = String::new();
    write(&mut out, value, "");
    out
}

fn write(out: &mut String, value: &Value, indent: &str) {
    match value {
        Value::Nil => out.push_str("null"),
        Value::Boolean(flag) => out.push_str(if *flag { "true" } else { "false" }),
        Value::Integer(number) => out.push_str(&number.to_string()),
        Value::F32(number) => out.push_str(&decimal(f64::from(*number))),
        Value::F64(number) => out.push_str(&decimal(*number)),
        Value::String(text) => quote(out, &String::from_utf8_lossy(text.as_bytes())),
        Value::Map(entries) => write_map(out, entries, indent),
        Value::Array(items) => write_list(out, items, indent),
        other => quote(out, &other.to_string()),
    }
}

/// A decimal as `serde_json` prints one; a value that JSON cannot hold is null.
fn decimal(number: f64) -> String {
    serde_json::Number::from_f64(number).map_or_else(|| "null".to_string(), |n| n.to_string())
}

fn write_map(out: &mut String, entries: &[(Value, Value)], indent: &str) {
    if entries.is_empty() {
        out.push_str("{}");
        return;
    }
    // a Java TreeMap: sorted by key, and of two entries with one key the later one stays
    let mut sorted: Vec<(String, &Value)> = Vec::with_capacity(entries.len());
    for (key, value) in entries {
        let key = key_text(key);
        match sorted.iter_mut().find(|(name, _)| *name == key) {
            Some(entry) => entry.1 = value,
            None => sorted.push((key, value)),
        }
    }
    sorted.sort_by(|a, b| java_cmp(&a.0, &b.0));
    let inner = format!("{indent}  ");
    out.push('{');
    let mut separator = "\n";
    for (key, value) in sorted {
        out.push_str(separator);
        out.push_str(&inner);
        quote(out, &key);
        out.push_str(": ");
        write(out, value, &inner);
        separator = ",\n";
    }
    out.push('\n');
    out.push_str(indent);
    out.push('}');
}

fn write_list(out: &mut String, items: &[Value], indent: &str) {
    if items.is_empty() {
        out.push_str("[]");
        return;
    }
    let inner = format!("{indent}  ");
    out.push('[');
    let mut separator = "\n";
    for item in items {
        out.push_str(separator);
        out.push_str(&inner);
        write(out, item, &inner);
        separator = ",\n";
    }
    out.push('\n');
    out.push_str(indent);
    out.push(']');
}

fn quote(out: &mut String, text: &str) {
    out.push('"');
    for c in text.chars() {
        match c {
            '"' => out.push_str("\\\""),
            '\\' => out.push_str("\\\\"),
            '\n' => out.push_str("\\n"),
            '\r' => out.push_str("\\r"),
            '\t' => out.push_str("\\t"),
            '\u{8}' => out.push_str("\\b"),
            '\u{c}' => out.push_str("\\f"),
            c if c < ' ' => out.push_str(&format!("\\u{:04x}", c as u32)),
            c => out.push(c),
        }
    }
    out.push('"');
}

#[cfg(test)]
mod tests {
    use super::*;

    fn time(text: &str) -> Option<i64> {
        instant_of(Some(&Value::from(text)))
    }

    #[test]
    fn a_time_is_read_as_the_dashboard_reads_one() {
        assert_eq!(Some(0), time("1970-01-01T00:00:00Z"));
        assert_eq!(Some(0), time("1970-01-01T00:00Z"));
        assert_eq!(Some(1), time("1970-01-01T00:00:00.0019Z"));
        assert_eq!(Some(0), time("1970-01-01T02:00:00+02:00"));
        assert_eq!(Some(19_800_000), time("1970-01-01T00:00:00-05:30"));
        assert_eq!(
            time("2026-12-22T07:30:20.001Z"),
            time("2026-12-22T09:30:20.0019+02:00")
        );
        assert_eq!(
            None,
            time("2026-02-30T07:30:20Z"),
            "a date the calendar does not have"
        );
        assert_eq!(
            Some(time("2024-03-01T00:00:00Z").unwrap() - DAY_MS),
            time("2024-02-29T00:00:00Z")
        );
        assert_eq!(None, time("2026-12-22T24:00:00Z"));
        assert_eq!(None, time("2026-12-22T07:30:60Z"));
        assert_eq!(
            None,
            time("2026-12-22T07:30:20.Z"),
            "a fraction needs a digit"
        );
        assert_eq!(
            None,
            time("2026-12-22T07:30:20.0123456789Z"),
            "at most nine digits"
        );
        assert_eq!(None, time("2026-12-22T07:30:20"), "Z or an offset");
        assert_eq!(None, time("2026-12-22t07:30:20Z"));
        assert_eq!(None, time("2026-12-22T07:30:20+24:00"));
        assert_eq!(None, time("0000-01-01T00:00:00Z"));
        assert!(time("0001-01-01T00:00:00Z").is_some());
        assert_eq!(
            None,
            time("0001-01-01T00:00:00+01:00"),
            "before the year 0001 in UTC"
        );
        assert!(time("9999-12-31T23:59:59.999Z").is_some());
        assert_eq!(
            None,
            time("9999-12-31T23:59:59-01:00"),
            "after the year 9999 in UTC"
        );
        assert_eq!(None, instant_of(Some(&Value::from(20261222))));
        assert_eq!(None, instant_of(None));
    }

    #[test]
    fn a_time_is_written_in_the_zone() {
        let zone = Zone::fixed("+01:00").expect("an offset");
        let instant = time("2026-12-22T07:30:20.001Z").expect("a time");
        assert_eq!("2026-12-22 08:30:20 +01:00", local(instant, zone));
        assert_eq!("20261222-083020-001", stamp(instant, zone));
        assert_eq!(
            "2026-12-22 02:00:20 -05:30",
            local(instant, Zone::fixed("-05:30").expect("an offset"))
        );
        assert_eq!(
            "2026-12-22 07:30:20 +00:00",
            local(instant, Zone::fixed("+00:00").expect("an offset"))
        );
        assert_eq!(
            Some(instant - 1),
            local_instant_of("2026-12-22 08:30:20 +01:00"),
            "a page shows a time to the second"
        );
        assert_eq!(None, local_instant_of("2026-12-22 08:30:20"));
        assert_eq!(None, Zone::fixed("Europe/Paris"));
        // the machine's zone answers with some offset, whatever it is
        assert_eq!(26, local(instant, Zone::System).len());
    }

    #[test]
    fn the_time_of_a_comment_line_is_read_in_the_zone_and_written_to_the_minute() {
        let east = Zone::fixed("+01:00").expect("an offset");
        let west = Zone::fixed("-05:30").expect("an offset");
        assert_eq!(
            time("2026-12-22T07:41:00Z"),
            minute_instant(2026, 12, 22, 8, 41, east)
        );
        assert_eq!(
            time("2026-12-22T08:11:00Z"),
            minute_instant(2026, 12, 22, 2, 41, west)
        );
        assert_eq!(None, minute_instant(2026, 2, 30, 8, 41, east));
        assert_eq!(None, minute_instant(2026, 12, 22, 24, 0, east));
        assert_eq!(None, minute_instant(0, 12, 22, 8, 41, east));
        assert_eq!(None, minute_instant(1, 1, 1, 0, 30, east));
        assert_eq!(None, minute_instant(9999, 12, 31, 23, 59, west));
        let instant = time("2026-12-22T23:59:59.999Z").expect("a time");
        assert_eq!("2026-12-23 00:59", minute(instant, east));
        assert_eq!("2026-12-22T23:59:59.999Z", iso(instant));
        // the machine's zone: noon is never in a change of the offset
        let noon = minute_instant(2026, 7, 1, 12, 0, Zone::System).expect("a time");
        assert_eq!("2026-07-01 12:00", minute(noon, Zone::System));
        assert_eq!("a b", trimmed("\u{a0}\t a b \u{3000}"));
    }

    #[test]
    fn a_text_is_put_on_one_line_and_quoted() {
        assert_eq!("Clause 14 differs", one_line("  Clause 14\tdiffers\r\n"));
        assert_eq!("(none)", heading(" \u{7f} "));
        assert_eq!("it's 'c1'", code("it's `c1`"));
        assert_eq!("unknown", word(Some(&Value::from(7))));
        assert_eq!("unknown", word(None));
        assert_eq!(
            "First line.\nSecond line.",
            paragraph("\r\n  First line.\r\nSecond line.  \n\n")
        );
        assert_eq!("'it'\\''s'", quoted("it's"));
        assert_eq!(
            "\"say \\\"yes\\\" \\\\ now\\n\\u0001é\"",
            json("say \"yes\" \\ now\n\u{1}é")
        );
        assert!(said_text("x"));
        assert!(!said_text(" \t\u{a0}\u{2007}\u{3000}"));
        assert!(
            said_text("\u{1c}"),
            "a control character is not white space to the dashboard"
        );
        assert!(!fits_one_line("a\nb"));
        assert!(fits_one_line("a b"));
    }

    #[test]
    fn a_facts_block_sorts_its_keys_and_prints_numbers_as_json() {
        let value: Value = serde_json::from_str(
            r#"{"b": [1, 2.5, 3.0, true, null, {}], "a": {"z": "é", "y": []}, "a2": 125000.5}"#,
        )
        .expect("json");
        assert_eq!(
            "{\n  \"a\": {\n    \"y\": [],\n    \"z\": \"é\"\n  },\n  \"a2\": 125000.5,\n  \"b\": [\n    1,\n    \
             2.5,\n    3.0,\n    true,\n    null,\n    {}\n  ]\n}",
            pretty(&value)
        );
    }
}
