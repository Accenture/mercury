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

//! A function's answer, handed to its worker as a future
//! ([`PostOffice::answer_later`](crate::PostOffice::answer_later)).
//!
//! A worker runs one function at a time and answers the caller when the
//! function returns. A function that waits for something outside the engine -
//! a broker's acknowledgement - would hold its worker for the wait. Such a
//! function hands the rest of its work to its worker as a future and returns:
//! the worker gives the future a task of its own and takes its next event,
//! and the caller is answered when the future ends, as it would have been had
//! the function returned the same result itself.
//!
//! The Java engine has no such call. There a function of this kind is an
//! event interceptor that answers its caller from a callback, and stamps the
//! answer itself (`SimpleKafkaNotification`, `AsyncHttpClient`). On this
//! engine the answer stays the worker's to build, so it is built in one place.
//!
//! The future travels in a **tokio `task_local!`**, as the trace state does:
//! the worker scopes a slot around the function's call and takes what the
//! function left there.

use std::cell::RefCell;
use std::future::Future;
use std::pin::Pin;

use crate::envelope::EventEnvelope;
use crate::function::AppError;

/// The answer of one call, still to come.
pub(crate) type Answer = Pin<Box<dyn Future<Output = Result<EventEnvelope, AppError>> + Send>>;

tokio::task_local! {
    static ANSWER: RefCell<Option<Answer>>;
}

/// Run a function's call in a scope that can take its answer as a future.
/// Returns the call's output, and the future that the function handed over
/// if it handed one over.
pub(crate) async fn run_scoped<F>(call: F) -> (F::Output, Option<Answer>)
where
    F: Future,
{
    ANSWER
        .scope(RefCell::new(None), async {
            let output = call.await;
            let answer = ANSWER.with(|slot| slot.borrow_mut().take());
            (output, answer)
        })
        .await
}

/// Leave a future for the worker of the function that runs in this task. The
/// future comes back when no function runs in this task, or when this call
/// has handed one over already.
pub(crate) fn hand_over<F>(answer: F) -> Result<(), F>
where
    F: Future<Output = Result<EventEnvelope, AppError>> + Send + 'static,
{
    let mut pending = Some(answer);
    let _ = ANSWER.try_with(|slot| {
        let mut slot = slot.borrow_mut();
        if slot.is_none() {
            if let Some(answer) = pending.take() {
                *slot = Some(Box::pin(answer));
            }
        }
    });
    match pending {
        Some(answer) => Err(answer),
        None => Ok(()),
    }
}
