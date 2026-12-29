use crate::{Page, days, write};
use serde::Deserialize;
use serde_json::{Value, json};

#[derive(Deserialize)]
#[serde(rename_all = "lowercase")]
enum Ask {
    Days(String),
    Write(Page),
}

pub fn answer(text: &str) -> String {
    let result: Result<Value, String> = match serde_json::from_str(text) {
        Ok(Ask::Days(list)) => days(&list).map(|days| json!(days)),
        Ok(Ask::Write(page)) => write(&page).map(Value::String),
        Err(error) => Err(error.to_string()),
    };
    match result {
        Ok(value) => json!({"ok": value}),
        Err(problem) => json!({"problem": problem}),
    }
    .to_string()
}

#[unsafe(no_mangle)]
extern "C" fn reserve(length: usize) -> *mut u8 {
    Box::into_raw(vec![0u8; length].into_boxed_slice()).cast()
}

#[unsafe(no_mangle)]
unsafe extern "C" fn run(text: *mut u8, length: usize) -> u64 {
    let text = unsafe { Box::from_raw(std::ptr::slice_from_raw_parts_mut(text, length)) };
    let answer = answer(&String::from_utf8_lossy(&text)).into_bytes().into_boxed_slice();
    let length = answer.len() as u64;
    (Box::into_raw(answer).cast::<u8>() as u64) << 32 | length
}

#[unsafe(no_mangle)]
unsafe extern "C" fn release(text: *mut u8, length: usize) {
    drop(unsafe { Box::from_raw(std::ptr::slice_from_raw_parts_mut(text, length)) });
}
