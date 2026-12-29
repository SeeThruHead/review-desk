# Review Desk

Agents do the first rounds of code review with each other; you get a queue of the pull requests that are ready for a person, sorted by how much of your attention they need.

- Someone asks you for a review (a review request, or the `agent-review` label). Your desk hands it to the agent (Claude Code, Codex, pi and the like) that owns that part of the code, in whatever terminal it runs in.
- That agent reviews and posts its findings through the desk. The author's desk hands them to the agent on the branch, which fixes them and replies. They go back and forth, at most three rounds per thread.
- When they have settled everything, the pull request lands in **Needs you**, grouped as _needs your architectural eye_, _worth a real look_ or _probably safe, skim it_, with what the agents settled.

**Needs you** also lists, each with why, everything else that is waiting on you:

- A review request no agent area covers.
- A pull request you review where the author changed the code under your comment without replying: they may have fixed it with a commit, so check.
- One of your own pull requests that a person commented on or asked changes for, that is ready to merge, that left the merge queue, or whose CI failed with no agent working on it.
- An issue or pull request in your configured repositories where someone @mentioned you. Mention text is shown to you only; it never reaches an agent.

**Seen** (on the board, or `review-desk seen <forge:owner/repo#n>`) clears an item without replying, until something new happens on it.

The board's sections are Reviewing, Your pull requests, Mentions and History. The board and the menu bar both say when their data is stale, for example after GitHub's rate limit paused reading, and when routing is off because no areas are configured.

It works with people who run prwatch or nothing at all: those comments are treated as a person's.

## Install (macOS on Apple silicon, Linux x64)

```sh
brew install seethruhead/tap/review-desk
mkdir -p ~/.review-desk && cp "$(brew --prefix review-desk)/share/review-desk/config.example.json" ~/.review-desk/config.json   # then edit it
brew services start review-desk
```

On macOS the service runs the menu bar tray, which starts and restarts the server. On Linux it is a systemd user service that runs `review-desk serve` directly; there is no tray. Open http://127.0.0.1:4790. It needs `gh` logged in for GitHub.

## Where your agents can run

Every terminal host below is built in and on by default: each poll the desk asks every one whose CLI answers, so any mix of them works at once, and nothing else needs installing.

| Host | Lists agents with | Hands work over with | Knows what the agent is doing from |
| --- | --- | --- | --- |
| tmux | panes running a known agent program | one bracketed paste, then Enter | the bottom of the screen (asking, working or waiting) |
| cmux | each workspace's sidebar | one bracketed paste, then Enter | the sidebar's agent state |
| Orca | `orca terminal list --json` | `orca terminal send --enter` | not reported |
| Rex | blocks running a known agent program | one bracketed paste with `rex send`, then Enter | the program's own status report (OSC 7501) |
| Claude Code | sessions with an inbox and no terminal of their own | the session's inbox | the session's status |
| T3 Code | `t3 thread list --json` for each folder in the config's `t3Projects`; settled, archived, workflow and child threads are left out. Listed at start, then only when a claimed thread is missing or a message to one fails (at most every 3 minutes), and every 30 minutes | `t3 thread send --mode auto` (a busy thread takes it into its running turn, a finished one wakes) | the thread's run: running is working, anything else idle |

Any other host can be added without changing the desk: drop an executable that answers `list`, `send` and `read` into `~/.review-desk/plugins/`. [docs/host-plugins.md](docs/host-plugins.md) has the contract and a working example; the hosts above are built on the same contract.

### T3 Code threads on other machines

`machines` in the config lists other machines by a label, their sth-seat name and the T3 Code project folders there (`t3Projects`). The desk runs `t3` on each through `sth-seat run`, so a thread there is listed, messaged and read as if it were local, and a claim names it as `t3:<thread>` with `--machine <label>`.

### Agent names

An area, `claim --session` and `agents --read` can name an agent by its name (a T3 Code thread's title) or its terminal address. A name two agents share is refused, never given to whichever is listed first.

`review-desk agents` prints every agent the desk can reach, with its host and what it is doing; `review-desk agents --read <agent>` prints the bottom of its screen.

## Run it from source

```sh
bun install
(cd packages/web && bun run build)
mkdir -p ~/.review-desk && cp docs/config.example.json ~/.review-desk/config.json   # then edit it
cd packages/server && bun run desk serve
```

Open http://127.0.0.1:4790. For the menu bar, build the tray (`cd tray && cargo build --release`) and run it with `REVIEW_DESK_SERVER` set to a compiled `review-desk` (`cd packages/server && bun run compile`); it starts and restarts the server itself.

Agents use the same binary: `review-desk comment`, `review-desk triage` and `review-desk claim`. The brief the desk sends them explains how. Add `--directed` to `review-desk comment` only for a reply you read and approved: it is labelled `AI-formatted, real-human-directed` with an empty `Human comment:` section instead of the agent label, and still counts toward the rounds. A claim whose agent has been gone for `claimGraceMinutes` (default 30) is released by the desk, so a closed pane never holds work.

## SketchyBar

`review-desk sketchybar` registers and triggers the `review_desk_update` event with `READY` (how many things need you), `WORKING`, `TALKING` and `HEALTH` (`live`, `stale` or `paused`). A plugin:

```sh
sketchybar --add item review_desk right \
           --subscribe review_desk review_desk_update \
           --set review_desk script='sketchybar --set $NAME label="RD $READY"'
```

On Linux, Waybar can poll `review-desk summary`, which prints the summary as JSON: `needsYou`, each section's `total` and `needsYou`, the agents, the top items with why, `health` and `routing`.

## Config

`~/.review-desk/config.json` (`REVIEW_DESK_HOME` moves it):

- `desk` and `aliases`: your logins on each forge.
- `roles`: `author`, `reviewer` or both.
- `repos` and `people`: the only repositories and people whose pull requests and comments may reach an agent.
- `owners` (optional): the only repository owners this desk may read, for example `["you", "you-gitea"]` on a personal machine. A desk refuses to start when `repos` lists anything outside them, and `gitea.discoverOwned` never adds one. Without it every owner is allowed.
- `areas`: which agent reviews which repositories (and, optionally, paths). Name the agent with `session` (or `agent`, read the same way): an agent name or a terminal address in any host (`t3:<thread>`, `tmux:%3`, `cmux:<id>`, `orca:<id>`, `rex:<session>/<block>`, `claude:<session>`). The desk never guesses: when two agents share the name, it sends nothing and the pull request shows in Needs you with the reason. With no areas, review requests stay with you, and the board says so.
- `defaultAgent` (optional): the agent that gets updates on your own pull requests when no agent has claimed them or is on their branch, named like an area's agent. Without it those updates only show in Needs you.
- `hosts` (optional): which hosts to ask, by name: `cmux`, `orca`, `rex`, `tmux`, `claude`, `t3` and any plugin's. Without it every host is asked, and one that is not installed is simply skipped.
- `plugins` (optional): host plugins with fixed arguments, as `{ "name": …, "command": [...] }`, besides the executables in `~/.review-desk/plugins/` ([docs/host-plugins.md](docs/host-plugins.md)).
- `agentCommands` (optional): more program names that count as an agent in a tmux pane or a Rex block, on top of `claude`, `codex`, `opencode`, `gemini`, `pi`, `amp`, `aider` and `cursor-agent`.
- `roundLimit`, `intakeLabel`, `port`.
- `pollSeconds` (optional): how often the desk polls, 30 seconds by default. ETag requests keep this cheap: a desk uses a few GitHub calls an hour out of 5,000.
- `sidediff.checkouts`: where to open pull requests in sidediff.
- `github.tokenCommand` (for example `["gh", "auth", "token"]`). A token from your own account shares that account's hourly limits with everything else you run; to give the desk its own, use a token for a separate identity (a GitHub App installation or a machine account) and set `github.login` to your login, so the searches look for you instead of `@me`. and `gitea.url` / `gitea.tokenFile` (a token with `write:issue` and `write:repository`). `gitea.discoverOwned: true` also watches every repository on Gitea owned by the desk's logins, so new ones need no config change.
