//! What the plugin decides: which task goes to which day, and how a note changes. It touches no file.

use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;

pub mod door;

const START: &str = "%% amorce %%";
const END: &str = "%% /amorce %%";

#[derive(Deserialize)]
struct List {
    #[serde(default)]
    done: Vec<Task>,
}

#[derive(Deserialize, Serialize, Clone, Debug, PartialEq)]
pub struct Task {
    title: String,
    /// `2026-12-29T22:13`, in the user's time.
    done_at: String,
    #[serde(default)]
    steps_done: Vec<String>,
}

/// The finished tasks of each day, the earliest first.
pub fn days(list: &str) -> Result<BTreeMap<String, Vec<Task>>, String> {
    let list: List = serde_json::from_str(list).map_err(|error| format!("Amorce answered something unknown: {error}"))?;
    let mut tasks = list.done;
    tasks.sort_by(|a, b| a.done_at.cmp(&b.done_at));
    let mut days: BTreeMap<String, Vec<Task>> = BTreeMap::new();
    for task in tasks {
        let day = task.done_at.split('T').next().unwrap_or_default().to_string();
        days.entry(day).or_default().push(task);
    }
    Ok(days)
}

#[derive(Deserialize)]
pub struct Page {
    pub note: String,
    pub heading: String,
    pub tasks: Vec<Task>,
    pub steps: bool,
}

/// The note with its tasks up to date. Only what is between the two marks ever changes.
pub fn write(page: &Page) -> Result<String, String> {
    let Page { note, heading, tasks, steps } = page;
    let mut block = format!("{START}\n");
    for task in tasks {
        block += &format!("- [x] {}\n", line(&task.title));
        if *steps {
            for step in &task.steps_done {
                block += &format!("\t- {}\n", line(step));
            }
        }
    }
    block += END;

    match (find(note, START), find(note, END)) {
        (Some(start), Some(end)) if start < end => Ok(format!("{}{block}{}", &note[..start], &note[end + END.len()..])),
        (None, None) if tasks.is_empty() => Ok(note.clone()),
        (None, None) => Ok(insert(note, heading.trim(), &block)),
        _ => Err(format!(
            "One of the marks \"{START}\" and \"{END}\" is missing. Remove the other one, and the tasks are written again."
        )),
    }
}

/// Under the heading when the note has it, as with a template. Otherwise at the end.
fn insert(note: &str, heading: &str, block: &str) -> String {
    if !heading.is_empty()
        && let Some(start) = find(note, heading)
    {
        let end = note[start..].find('\n').map_or(note.len(), |length| start + length);
        return format!("{}\n{block}{}", &note[..end], &note[end..]);
    }
    let before = note.trim_end();
    let space = if before.is_empty() { "" } else { "\n\n" };
    let heading = if heading.is_empty() { String::new() } else { format!("{heading}\n") };
    format!("{before}{space}{heading}{block}\n")
}

/// Where a line that says exactly this begins.
fn find(note: &str, wanted: &str) -> Option<usize> {
    let mut at = 0;
    for line in note.split_inclusive('\n') {
        if line.trim() == wanted {
            return Some(at + line.len() - line.trim_start().len());
        }
        at += line.len();
    }
    None
}

/// On one line, and without anything that looks like a mark.
fn line(text: &str) -> String {
    text.split_whitespace().collect::<Vec<_>>().join(" ").replace("%%", "%")
}

#[cfg(test)]
mod tests {
    use super::*;

    fn task(title: &str, done_at: &str, steps: &[&str]) -> Task {
        Task {
            title: title.into(),
            done_at: done_at.into(),
            steps_done: steps.iter().map(|step| step.to_string()).collect(),
        }
    }

    fn put(note: &str, tasks: &[Task]) -> Result<String, String> {
        write(&Page {
            note: note.into(),
            heading: "## Amorce".into(),
            tasks: tasks.to_vec(),
            steps: true,
        })
    }

    #[test]
    fn one_day_each() {
        let days = days(r#"{"queue": [], "done": [{"title": "b", "done_at": "2026-12-29T10:00", "id": "1"}, {"title": "a", "done_at": "2026-12-29T09:00"}, {"title": "c", "done_at": "2026-12-28"}]}"#).unwrap();
        assert_eq!(days.keys().collect::<Vec<_>>(), ["2026-12-28", "2026-12-29"]);
        assert_eq!(days["2026-12-29"].iter().map(|task| task.title.as_str()).collect::<Vec<_>>(), ["a", "b"]);
        assert!(super::days("The AI").is_err());
    }

    #[test]
    fn a_note_grows_then_only_its_block_changes() {
        let first = put("Morning.\n", &[task("Slides", "", &["Open the file"])]).unwrap();
        assert_eq!(first, "Morning.\n\n## Amorce\n%% amorce %%\n- [x] Slides\n\t- Open the file\n%% /amorce %%\n");
        assert_eq!(put(&first, &[task("Slides", "", &["Open the file"])]).unwrap(), first, "twice changes nothing");
        let edited = format!("{first}My words. é\n").replace("Morning", "Night");
        let next = put(&edited, &[task("Slides", "", &[]), task("Bank", "", &[])]).unwrap();
        assert_eq!(next, "Night.\n\n## Amorce\n%% amorce %%\n- [x] Slides\n- [x] Bank\n%% /amorce %%\nMy words. é\n");
        assert_eq!(put(&next, &[]).unwrap(), "Night.\n\n## Amorce\n%% amorce %%\n%% /amorce %%\nMy words. é\n");
    }

    #[test]
    fn under_the_heading_of_a_template() {
        let note = "# Day\r\n## Amorce\r\n\r\n## Notes\r\nx";
        assert_eq!(
            put(note, &[task("a", "", &[])]).unwrap(),
            "# Day\r\n## Amorce\r\n%% amorce %%\n- [x] a\n%% /amorce %%\n\r\n## Notes\r\nx"
        );
        assert_eq!(put("", &[task("a", "", &[])]).unwrap(), "## Amorce\n%% amorce %%\n- [x] a\n%% /amorce %%\n");
        assert_eq!(put(note, &[]).unwrap(), note, "nothing to say, nothing written");
    }

    #[test]
    fn a_title_cannot_break_the_note() {
        let note = put("", &[task("a\n%% /amorce %%\n# b", "", &[])]).unwrap();
        assert_eq!(note.matches(END).count(), 1);
        assert!(put(&note.replace(END, ""), &[]).is_err(), "half a block is left alone");
        assert!(put(&format!("{END}\n{START}\n"), &[]).is_err());
    }
}
