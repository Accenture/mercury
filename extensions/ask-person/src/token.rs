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

//! Rust port of the Java `ResumeToken` (`org.platformlambda.askperson.ResumeToken`): the resume
//! token of RFC-0022 section 5, `v1.<payload>.<mac>` - the canonical JSON of `{c, e, g, q}`, which
//! are the correlation id, the expiry in epoch seconds, the graph and the question id, and its
//! HMAC-SHA256 under the installation's signing text, each part base64url without padding. It is
//! ADR-0039's ticket, issued by the engine.
//!
//! A token has one spelling. A part with padding, a payload with a space, a field too many or a
//! whole number written with a fraction is malformed whoever signed it, so that the four runtimes
//! accept the same tokens and no other. Nothing here judges the expiry: the caller does, after it
//! has matched the graph and the transaction.
//!
//! The module is public for the shared vector file, whose token cases the crate's tests run against
//! it. An application has no use for it: `ask.person` issues a token and `ask.answer` verifies it.
//!
//! *Rust port:* the HMAC is `ring`'s, which every Mercury application already links through the
//! engine's TLS stack, so the crate adds no crate to an application's tree; its verification
//! compares in constant time, as Java's `MessageDigest.isEqual` does.

use base64::engine::general_purpose::URL_SAFE_NO_PAD;
use base64::Engine;
use platform_core::AppError;
use ring::hmac;
use rmpv::Value;

use crate::json::canonical;
use crate::value::{entries, get, map_of, text};

/// The version every token names.
pub const VERSION: &str = "v1";
const MAC_BYTES: usize = 32;
const UNAUTHORIZED: i32 = 401;
const MALFORMED: &str = "the token is malformed";
const GRAPH_KEY: &str = "g";
const CORRELATION_KEY: &str = "c";
const QUESTION_KEY: &str = "q";
const EXPIRY_KEY: &str = "e";

/// What a token states.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Payload {
    /// The graph that asked.
    pub graph: String,
    /// The transaction.
    pub correlation_id: String,
    /// The question the token answers.
    pub question_id: String,
    /// When the token expires, in epoch seconds.
    pub expiry: i64,
}

impl Payload {
    /// The four fields under their one-letter keys.
    pub fn to_map(&self) -> Value {
        map_of(vec![
            (CORRELATION_KEY, Value::from(self.correlation_id.as_str())),
            (EXPIRY_KEY, Value::from(self.expiry)),
            (GRAPH_KEY, Value::from(self.graph.as_str())),
            (QUESTION_KEY, Value::from(self.question_id.as_str())),
        ])
    }
}

/// The token for a payload, signed with `key`.
pub fn issue(payload: &Payload, key: &[u8]) -> String {
    let encoded = canonical(&payload.to_map()).into_bytes();
    format!(
        "{VERSION}.{}.{}",
        URL_SAFE_NO_PAD.encode(&encoded),
        URL_SAFE_NO_PAD.encode(mac(&encoded, key))
    )
}

/// The payload of a token that one of the signing keys signed - the current key first. A refusal
/// is a 401 with the reason, which never holds the token.
pub fn verify(token: &str, keys: &[Vec<u8>]) -> Result<Payload, AppError> {
    let parts: Vec<&str> = token.split('.').collect();
    if parts.len() != 3 || parts.iter().any(|part| part.is_empty()) {
        return Err(AppError::new(UNAUTHORIZED, MALFORMED));
    }
    if parts[0] != VERSION {
        return Err(AppError::new(
            UNAUTHORIZED,
            "the token's version is not supported",
        ));
    }
    let (Some(payload_bytes), Some(signature)) = (decode(parts[1]), decode(parts[2])) else {
        return Err(AppError::new(UNAUTHORIZED, MALFORMED));
    };
    if signature.len() != MAC_BYTES {
        return Err(AppError::new(UNAUTHORIZED, MALFORMED));
    }
    if !signed_by_one(&payload_bytes, &signature, keys) {
        return Err(AppError::new(
            UNAUTHORIZED,
            "the token's signature is invalid",
        ));
    }
    payload_of(&payload_bytes).ok_or_else(|| AppError::new(UNAUTHORIZED, MALFORMED))
}

fn signed_by_one(payload: &[u8], signature: &[u8], keys: &[Vec<u8>]) -> bool {
    let mut signed = false;
    // every key is tried, so that the time taken does not say which key signed
    for key in keys {
        let key = hmac::Key::new(hmac::HMAC_SHA256, key);
        signed |= hmac::verify(&key, payload, signature).is_ok();
    }
    signed
}

/// The payload that the signed bytes spell, or `None` when they are not the canonical JSON of the
/// four fields.
fn payload_of(bytes: &[u8]) -> Option<Payload> {
    let spelled = std::str::from_utf8(bytes).ok()?;
    let map: Value = serde_json::from_str(spelled).ok()?;
    let fields = entries(&map);
    let known = [GRAPH_KEY, CORRELATION_KEY, QUESTION_KEY, EXPIRY_KEY];
    if !map.is_map()
        || fields
            .iter()
            .any(|(key, _)| !key.as_str().is_some_and(|name| known.contains(&name)))
        || known.iter().any(|name| get(&map, name).is_none())
        || canonical(&map) != spelled
    {
        return None;
    }
    let said = |key: &str| text(get(&map, key)).filter(|value| !value.is_empty());
    // a whole number is an integer as it is written: 25.0 is not one
    let expiry = match get(&map, EXPIRY_KEY) {
        Some(Value::Integer(n)) => n.as_i64()?,
        _ => return None,
    };
    Some(Payload {
        graph: said(GRAPH_KEY)?.to_string(),
        correlation_id: said(CORRELATION_KEY)?.to_string(),
        question_id: said(QUESTION_KEY)?.to_string(),
        expiry,
    })
}

fn mac(payload: &[u8], key: &[u8]) -> Vec<u8> {
    let key = hmac::Key::new(hmac::HMAC_SHA256, key);
    hmac::sign(&key, payload).as_ref().to_vec()
}

/// The bytes of a part, or `None` when the part is not the one spelling the encoder gives them.
fn decode(part: &str) -> Option<Vec<u8>> {
    let data = URL_SAFE_NO_PAD.decode(part).ok()?;
    (URL_SAFE_NO_PAD.encode(&data) == part).then_some(data)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn payload() -> Payload {
        Payload {
            graph: "contract-review".to_string(),
            correlation_id: "c-1".to_string(),
            question_id: "0123456789abcdef0123456789abcdef".to_string(),
            expiry: 1_800_000_000,
        }
    }

    #[test]
    fn a_token_that_is_issued_verifies_under_its_key_alone() {
        let key = format!("unit-{}", uuid::Uuid::new_v4().simple()).into_bytes();
        let other = format!("other-{}", uuid::Uuid::new_v4().simple()).into_bytes();
        let token = issue(&payload(), &key);
        assert!(token.starts_with("v1."));
        assert_eq!(
            verify(&token, std::slice::from_ref(&key)).unwrap(),
            payload()
        );
        // the previous key of a rotation is tried as well
        assert_eq!(verify(&token, &[other.clone(), key]).unwrap(), payload());
        let refused = verify(&token, &[other]).unwrap_err();
        assert_eq!(refused.status(), 401);
        assert_eq!(refused.message(), "the token's signature is invalid");
        assert_eq!(verify(&token, &[]).unwrap_err().status(), 401);
    }

    #[test]
    fn a_token_has_one_spelling() {
        let key = format!("unit-{}", uuid::Uuid::new_v4().simple()).into_bytes();
        let keys = [key.clone()];
        let sign = |spelled: &str| {
            format!(
                "v1.{}.{}",
                URL_SAFE_NO_PAD.encode(spelled),
                URL_SAFE_NO_PAD.encode(mac(spelled.as_bytes(), &key))
            )
        };
        for spelled in [
            "{\"c\":\"c\",\"e\":1.0,\"g\":\"g\",\"q\":\"q\"}",
            "{\"c\":\"c\", \"e\":1,\"g\":\"g\",\"q\":\"q\"}",
            "{\"c\":\"c\",\"e\":1,\"g\":\"g\",\"q\":\"q\",\"x\":1}",
            "{\"c\":\"c\",\"e\":1,\"g\":\"g\"}",
            "{\"c\":\"\",\"e\":1,\"g\":\"g\",\"q\":\"q\"}",
            "{\"g\":\"g\",\"c\":\"c\",\"e\":1,\"q\":\"q\"}",
            "[1]",
            "not json",
        ] {
            let refused = verify(&sign(spelled), &keys).unwrap_err();
            assert_eq!(refused.message(), MALFORMED, "{spelled}");
        }
        let good = sign("{\"c\":\"c\",\"e\":1,\"g\":\"g\",\"q\":\"q\"}");
        assert_eq!(verify(&good, &keys).unwrap().expiry, 1);
        // a part with padding, a part too many, another version
        assert_eq!(
            verify(&format!("{good}="), &keys).unwrap_err().message(),
            MALFORMED
        );
        assert_eq!(
            verify(&format!("{good}.x"), &keys).unwrap_err().message(),
            MALFORMED
        );
        assert_eq!(
            verify(&good.replacen("v1", "v2", 1), &keys)
                .unwrap_err()
                .message(),
            "the token's version is not supported"
        );
    }
}
