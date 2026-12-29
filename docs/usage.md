# Using it

```markdown
## Amorce
%% amorce %%
- [x] Finish the slides
	- Open the file
	- Write the outline
- [x] Call Zoe
%% /amorce %%
```

## What happens to your notes

- Each finished task goes in the note of the day you finished it, in the order you finished them.
- **Only what is between the two marks ever changes.** Obsidian hides them when you read the note. What you type between them is replaced.
- If the note already has the heading, as with a template, the tasks go right under it. Otherwise the heading is added at the end.
- A missing daily note is created only for a day with finished tasks.
- A task you put back in the list leaves its note, for the last seven days.
- If one of the two marks is missing, the note is left alone and the plugin says so.

The folder, the format and the template come from Daily notes, or from the Periodic Notes plugin when its daily notes are on.
In a template, `{{title}}`, `{{date}}`, `{{time}}` and `{{date:YYYY}}` work. Other template plugins do not run.

## Commands

| Command | What it does |
|---|---|
| Write the finished tasks of the last days | writes the last seven days now. Opens Amorce if it is closed |
| Write every finished task of the last year | the last 364 days. It can create many notes: back up your vault first |

## Settings

| Setting | Usual value | What it does |
|---|---|---|
| Heading | `## Amorce` | the line above the tasks. Changing it does not move the tasks already written |
| Steps | on | writes the steps you checked under each task |
| How often | every 30 minutes | 10, 30 or 60 minutes, or only when you ask |
| Where Amorce is | `/Applications/Amorce.app/Contents/Helpers/amorce-mcp` | for an app in another folder |

The regular check also runs when Obsidian opens. It does nothing while Amorce is closed.

## Privacy

The plugin only reads Amorce, and nothing goes on the internet.
