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

//! Rust port of the Java `Fields` (`org.platformlambda.askperson.Fields`): the fields of a request,
//! read with the refusals that name them.

use platform_core::AppError;
use rmpv::Value;

use crate::value::{get, java_is_blank};

const BAD_REQUEST: i32 = 400;

/// A refusal of the request, status 400.
pub(crate) fn bad(reason: impl Into<String>) -> AppError {
    AppError::new(BAD_REQUEST, reason)
}

/// A text the request must carry: a blank one is as good as missing.
pub(crate) fn required(input: &Value, name: &str) -> Result<String, AppError> {
    match optional(input, name)? {
        Some(value) if !java_is_blank(&value) => Ok(value),
        _ => Err(bad(format!("{name} is required"))),
    }
}

/// A text the request may carry, as it is given.
pub(crate) fn optional(input: &Value, name: &str) -> Result<Option<String>, AppError> {
    match get(input, name) {
        None => Ok(None),
        Some(value) => match value.as_str() {
            Some(text) => Ok(Some(text.to_string())),
            None => Err(bad(format!("{name} must be text"))),
        },
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::value::map_of;

    #[test]
    fn a_blank_text_is_as_good_as_missing() {
        let input = map_of(vec![("a", Value::from("  ")), ("b", Value::from(1))]);
        assert_eq!(
            required(&input, "a").unwrap_err().message(),
            "a is required"
        );
        assert_eq!(
            required(&input, "z").unwrap_err().message(),
            "z is required"
        );
        assert_eq!(
            required(&input, "b").unwrap_err().message(),
            "b must be text"
        );
        assert_eq!(required(&input, "b").unwrap_err().status(), 400);
        assert_eq!(optional(&input, "a").unwrap(), Some("  ".to_string()));
        assert_eq!(optional(&input, "z").unwrap(), None);
    }
}
