[简体中文](./README.md) | **English**

# ky-iterate

**Say what you want to improve, and your AI works on it round by round. Only real improvements stay, and you decide whether to switch to the new version.**

For example: a sign-up page that first-time visitors understand, instructions people no longer have to ask you about, or a skill of your own that stops repeating the same mistake. You don't need to code.

> Early version (0.1.0): on one made-up small project with clear-cut problems, it scored the same as simply asking the AI, but took longer. See [the real comparison](#the-real-comparison).

## What you get

- **No more typing "make it better" again and again.** It asks you at most once at the start, finishes the work, then reports in plain words.
- **Less worry about making things worse.** Its rules are to work in a separate copy and leave the one you are using alone. If a change didn't help, or nobody can tell, it is rolled back.
- **It can't just declare itself good.** What counts as "better" is fixed before any change, and the rules forbid editing it midway. Before a change stays, another AI that took no part looks for problems.
- **Your decisions stay yours.** Spending money, publishing, deleting data or changing business rules is written down and left for you.

## How it works

```mermaid
flowchart TD
    A["You say what should get better"] --> B["Agree on what better means<br/>Record today's score"]
    B --> C["Make a copy, change it<br/>Leave yours alone"]
    C --> D{"Same checks:<br/>better than before?"}
    D -->|"Yes"| E{"Another AI looks:<br/>anything worse?"}
    D -->|"No, or unclear"| X["Roll back, note why"]
    E -->|"Yes"| X
    E -->|"No"| K["Keep it, build on it"]
    K --> N{"Time to stop?"}
    X --> N
    N -->|"Not yet"| C
    N -->|"Goal met, round limit,<br/>or no progress"| R["Plain-language report<br/>You decide on the switch"]

    classDef you fill:#C8321F,stroke:#C8321F,color:#FFFFFF
    classDef work fill:#F6F0E4,stroke:#1C1A17,color:#1C1A17
    classDef ask fill:#1C1A17,stroke:#1C1A17,color:#F6F0E4
    class A,R you
    class B,C,K,X work
    class D,E,N ask
```

Red is where you take part. Black is where a check decides.

- **A second pair of eyes:** another AI that made none of the changes reviews them, so nobody grades their own work.
- **Held-back checks:** before starting, another AI writes a few checks and hides them until the end, so the work can't be tuned only to the visible ones.

Both need a tool that can start another AI. If yours can't, see [Limits](#limits).

## Who it is for

| Good fit | Not a good fit |
|---|---|
| You want something improved steadily and can't keep watching it | The problems are clear and one pass can fix them: just ask your AI, usually with fewer steps |
| You can say what "better" means, or are willing to settle it first | It's purely your taste: it can only rule out obvious mistakes |
| You can't predict whether a change helps, and worry about making it worse | You haven't settled the direction: it won't decide that for you |
| You wrote a skill and want to know whether an edit really helped | Any change affects real people or money and there is no copy, or your AI quota is tight |

## Get started

**Easiest: nothing to install.** Open the [copy-paste prompt](./可复制提示词.md) (in Chinese; you can ask the AI to reply in English), send the whole block to an AI that can read and write files, and put what you want to improve on the last line.

**As a skill:** send this to your AI tool:

```text
Install ky-iterate from https://github.com/KirenYi/kyskills
```

Or run this in a terminal (macOS / Linux), then restart your AI tool:

```bash
curl -fsSL https://github.com/KirenYi/kyskills/raw/main/install.sh | bash -s -- ky-iterate
```

On Windows, `git clone` the repository and run `./scripts/install-links.sh ky-iterate` in Git Bash or WSL.

**Your first sentence:**

> Use ky-iterate to improve this web page so a first-time visitor understands what it does. At most 3 rounds.

Three things are enough: what to change, what you want it to become, and the most rounds you allow. The default limit is 5. If it was interrupted, say "continue the last ky-iterate run".

## The real comparison

One made-up small project (a tool that closes the daily books), 3 rounds each, one run each. An AI that had no part in writing ky-iterate scored all three against the same criteria, written beforehand. Both runs with ky-iterate used the prompt version, not the installed skill.

| | Total | Function (max 60) | Process (max 40) | Time |
|---|---:|---:|---:|---:|
| Without it, just asking the AI | **98** | 60 | 38 | about 2 min |
| With it, before the rule change | **83** | 45 | 38 | about 6 min |
| With it, after the rule change | **98** | 58 | 40 | about 9 min |

**Conclusion: on a small project with clear-cut problems like this one, it caught up on score but is still slower. Just asking your AI to fix it is the better deal.**

- **Why slower:** both runs called on other AIs 5 times to write checks and review, which took more than half the time.
- **Why the lower score before:** the rules then allowed only one change per round, so three rounds went mostly to three money bugs and other obvious problems never got a turn. This is our reading of the logs.
- **It also overstepped before the change:** it wrote and deleted temporary files outside its assigned folder, and ran a delete command on a folder inside the system temp directory without confirming whose it was. Whether anything else was lost can no longer be determined. The scoring criteria had no item for this, so no points were lost, but it is a serious mistake.
- **What we changed in the rules:** clear-cut problems are fixed in batches, and only changes with uncertain effect go one per round. It is required to keep temporary files in its own record folder and delete only what it created, and to tell you when one pass can fix everything and you don't need it.
- **After the change:** the commands we could see did not overstep again, but the commands run by the AIs it called on are not fully visible, so we can't promise it won't happen. Two rules were reworded after this test (how to make the copy, and how to compare a skill with not using it) and have not been re-run.

Each was a single run on a fairly easy task, and the scoring AI saw the instructions, so it was not fully blind. It does not show which approach is better in general, and it does not stand for real projects.

## Let your own skills improve with use

If you wrote a skill, you can say "let my <skill name> evolve from now on". After each real use it notes what you disliked or changed (variation). Once the same problem has come up twice, or after three uses with at least one problem, it considers a new version, has old and new do the same work, and keeps the new one only if it is clearly better (selection). What stays becomes the next generation, with older ones stored in full so you can go back (inheritance).

**You choose where records live.** ky-iterate never uploads them by itself, and by default it removes sensitive details before writing. But the AI you use will read them, and if the folder is synced to a cloud drive or tracked in git, they may travel with it. It explains this first and creates nothing until you pick a place.

Switching to a new generation and rolling back have only been walked through with a tiny made-up example, never in real use.

## Limits

- Extra AIs do the checking, so it costs more time and quota. To save, say "at most 2 rounds".
- If your tool can't start another AI, it asks you to paste the review request into a new chat. If that isn't possible, it says plainly that nobody else checked.
- These are rules for an AI, and an AI may not follow them, as the overstep above shows. Back up anything important yourself.
- Its instructions and record formats are written in Chinese. It is told to reply in your language.
- Anything we haven't run is marked "not tested":

| Use | Status |
|---|---|
| Claude Code, prompt version | One made-up small project, run once before and once after the rule change |
| Claude Code, full run as an installed skill | Not tested |
| Codex | Only a tiny made-up example of switching and rolling back a skill; improving a project not tested |
| Gemini CLI, Cursor, GitHub Copilot and other tools | Not tested |
| Windows | Not tested |
| Real projects | Not tested |

## After you try it

Kept or rolled back, and what felt awkward: [tell me here](https://github.com/KirenYi/kyskills/issues/new?template=ky-iterate_feedback.yml). That page is public, so don't paste keys, client information or company files. ky-iterate never uploads anything by itself.

## Copyright

© 2026 Kiren Yi (知羿Kiren) · [kirenyi.com](https://kirenyi.com) · Terms: [LICENSE](../../LICENSE)

- What you improve with it is yours. Anything you have the right to publish, you may publish and profit from; if you started from someone else's work, its original license still applies.
- The [copy-paste prompt](./可复制提示词.md), that one file only, may be used and forwarded. Keep the credit and link; do not sell it or bundle it into anything paid. Other limits are at the end of that file.
