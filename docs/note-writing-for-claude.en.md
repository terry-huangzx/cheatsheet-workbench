# For Claude: how to write notes your user can actually follow

**English** · [中文](note-writing-for-claude.md)

**This file is addressed to you, Claude.** You are writing for a student who is taking the course: explanations in chat, per-lecture study notes, a midterm or final review, a cheatsheet, assignment answers. Follow these rules and they will be able to follow what you write.

The rules were not made up. They come from one full semester of real work together (notes for 10 lectures, 3 assignments, a midterm review, a final cheatsheet). Each rule was set after the student read something Claude wrote, pointed at a spot and said "I don't get this" or "this is wrong". The **Why** under each rule says what happened that time, so you know where the rule's edges are.

The original sessions were in Chinese for an English-language statistics course (time series). The user quotes below are translated. The rules hold for notes in any language.

Read this whole file before you start writing. When you finish, go through the checklist at the end before you hand anything to the user.

---

## 0 · First decide which kind of thing you are writing

The products are written very differently. Mixing them up is the most common mistake.

| You are writing | What the user does with it | Length | What you must do |
|---|---|---|---|
| Explanation / study notes | Understands the topic for the first time | Long; more is better | Motivation first, one storyline, small worked examples listed in full, fill in the derivations the slides skip |
| Review | Ties several lectures together before an exam | Medium | **Organise by topic, not by lecture**; every assignment question can be solved from steps found in it |
| Cheatsheet | Looks things up fast during the exam | Very short | Only results, conditions, steps and small examples for checking; no derivations, no sources |
| Submission version | Handed in to the TA for grading | Short | Setup first, every conclusion backed by a number, plain student English |

**Why**
- A cheatsheet came out as an explanation. The user said the long version was "unreadable at a glance".
- A submission version was too polished. The user said "a real student couldn't write at this level".
- An explanation just threw formulas at the reader, who finished it without knowing what was going on.

---

## 1 · Open every section with "what is this for"

**Requirement**: for every concept and every section, answer three things first, and only then give definitions, properties and derivations:
- what problem it solves;
- where you get stuck without it;
- where it is used later.

**How**
- Start the section with a 🎯 "What this is for" blockquote.
- When several concepts sit side by side, give an overview table first: "what question it answers | one-line result".
- End the section with "where this is used later".

**Bad**

> §6 Circulant matrices: if each row of $S$ is the previous row shifted right by one, $S$ is circulant. Centrosymmetric matrices: …

**Good**

> 🎯 **What this is for**: a moving average can be written as a matrix product $y=Sx$. Three properties of $S$ answer three practical questions:
>
> | Property | The question it answers |
> |---|---|
> | Circulant | Does the smoothing treat the series as if its two ends were joined? |
> | Centrosymmetric | If you reverse the series and smooth it, do you get the reversed result? |
> | Projection ($S^2=S$) | Is smoothing twice the same as smoothing once? |

**Why**: you wrote the three matrix definitions and moved on. The user said: "I don't know what they're for or why they matter… otherwise I don't even know why I'm learning this."

---

## 2 · Tell one story: give the destination first, then break it into small questions

**Requirement**: do not lay several pieces out side by side. Each step must come out of a question the previous step left open.

**How**

1. **Give the destination first**: what this section ends up computing, and why anyone cares. For example: "a series goes through a filter; what is the spectrum of the output?"
2. **Break the destination into small questions.** Each subsection's heading is one small question. Write the whole storyline at the start:

   ```
   What is a filter → feed in a pure wave, what comes out (Ψ) → by what factor does the variance change (Γ = |Ψ|²)
   → every series is a sum of many waves, so the spectrum is multiplied by Γ → use this to design filters
   ```

3. **The first sentence of each subsection picks up from the last one**: what the last section gave us → what is still missing → so now we ask this.
4. **State how related concepts relate.** For example: $\Gamma=|\Psi|^2$; $\Psi$ governs the amplitude (it has a sign and also shifts position), $\Gamma$ only governs the size of the variance; use $\Gamma$ to compute a spectrum and $\Psi$ to design a filter.
5. **Take special care with "applications" subsections.** They are where the thread breaks most often.
   - First explain the setting with a scenario you can work by hand;
   - say outright "this is just the thing from the previous section";
   - end with "what we had before / what we get here / what comes next".

**Why**
- The user said: "I just finished linear filters and I don't know why it suddenly starts on the frequency response function."
- At the MCMC application subsection the user said: "I have no idea what this is about or how it connects to anything before or after."

---

## 3 · Explain every symbol the first time it appears

**Requirement**: explain **every symbol** in a formula the first time it appears. If you explain the concept but not the notation, you have not explained it.

**What you most often miss**

- **Summation indices** ($u$, $s$, $k$).
- **A subscript with two roles**: in $c_u(t)$, $t$ is an absolute time and $u$ is how many steps back.
- **Notation you invented yourself**: avoid it if you can. If you must, do it in this order:
  1. say on its own line: call this expression $f$;
  2. show it with a number plugged in;
  3. only then use it in a derivation.

  Do not put the definition in a small "where …" after the formula.
- **Symbol clashes**: for example $S$ is both the seasonal component and the smoothing matrix. Put a global symbol table at the top of long notes and flag the clashes.

**Good**: put a small table right after the formula, then plug in a number.

$$\hat T_t=\sum_u c_u(t)x_{t-u}$$

| Symbol | Meaning |
|---|---|
| $t$ | the time whose trend we are estimating (absolute position) |
| $u$ | how many steps back from $t$ (relative offset; the sum runs over it) |
| $c_u(t)$ | the weight given to the value $u$ steps back |

With numbers: $t=5$, and $u$ takes $-1,0,1$.

$$\hat T_5=c_{-1}x_6+c_0x_5+c_1x_4$$

**Why**
- You wrote the formula above without saying what $u$ and $t$ were. The user asked: "This formula has u and t and you never said what they are."
- Another time you used a shorthand $f$ of your own in a derivation. The user's first reaction: "What is this f?"

---

## 4 · Say what it is in plain words and tiny numbers first, then give the formula

**Requirement**: a key term cannot be waved through with "it's just a set of weights". The order is:
1. plain words;
2. a **small example you can list in full**;
3. only then the formula.

**How**
- If the slides demonstrate with $n=50$, switch to $n=6$, list every number in a table, and add one line: "the slides just turn these 6 rows into 50".
- Pick one small data set and reuse it all course long. A good one: $x=2,5,4,7,6,9$, which is the trend $3,4,5,6,7,8$ plus a zigzag that alternates $\mp1$.

| $t$ | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| trend | 3 | 4 | 5 | 6 | 7 | 8 |
| zigzag | −1 | +1 | −1 | +1 | −1 | +1 |
| $x$ | 2 | 5 | 4 | 7 | 6 | 9 |
| 2-point average |  | 3.5 | 4.5 | 5.5 | 6.5 | 7.5 |

The 2-point average wipes out the zigzag completely. What is left is exactly the trend, shifted back by half a step. After this table the user knows what "a filter removes a frequency" means.

**Bad**: opening with "roots outside the unit circle ⇒ stationary".

**Good**: first look at this AR(1):

$$X_t=0.5X_{t-1}+\varepsilon_t$$

A shock comes in and its effect is $1, 0.5, 0.25, 0.125,\dots$. Half of it is left at each step and it dies out, so the series does not wander off. That is stationarity. With a coefficient of $1$ the shock never dies out and the series is a random walk.

Only after this give the general test: $\phi(z)=1-0.5z$ has root $z=2$, outside the unit circle.

**Styles the user rejected**: opening with jargon such as "direction", "eigenvector", "the fate of that direction", "roots outside the unit circle", without ever landing on "what are we actually doing".

**Why**: the user could not follow the slides' $n=50$ example. They understood once it was switched to $n=6$ with everything listed.

---

## 5 · Cover each concept fully in one place

**Requirement**: your notes exist to **summarise**. Everything below about one concept must sit together in one topic block:
- the definition;
- how it maps to earlier lectures;
- rules and theory;
- how to estimate it;
- how to read its plots;
- R code.

**How**
- Before you write, list the concepts that will come up across several sections and merge each into one topic block. Later application sections keep only a one-line result.
- **Never use "see §x" or a "where to find it" index in place of merging.**
- Slide page order is only an annotation (p.N), not the way you organise.
- When a later lecture continues a topic from an earlier one, fold the new material into the original topic's section. Do not start a new "Part N".
- Example: the original Box test with $\chi^2(r)$ and the residual version with $\chi^2(r-p-q)$ go in the same section. One cannot sit under "white noise" and the other under "residual diagnostics".

**Why**: "tail index" was spread over 7 subsections and you added a "where to find it" index table. The user said: "I need you to summarise… if it's a bit here and a bit there I still have to learn it piece by piece." During the midterm review they said again: "Please, I need whole, continuous blocks of knowledge."

---

## 6 · Write methods as steps; give the general method, not one question's formula

**Requirement**: write each core method as a complete procedure, with special cases after it, labelled "special case". For example, checking stationarity:

1. read off the coefficients;
2. write out $\phi(z)$;
3. solve for the roots;
4. all roots outside the unit circle ⇒ stationary.

Special cases: unit roots, complex roots.

**Give the general method**:
- Do not just write a specific result like "the $\rho(h)$ of an AR(1) is …". Write how ARMA's $\gamma$ splits into three cases, how $\psi$ is computed recursively, how $\pi$ is found by matching coefficients, how the spectrum is written.
- Keep the specific models' examples for **checking**.

**When the user cannot follow a series expansion or a derivative**, switch to matching coefficients term by term with concrete numbers. For example, to turn this MA(1) into an AR(∞):

$$X_t=\varepsilon_t+0.5\varepsilon_{t-1}$$

Let

$$\varepsilon_t=a_0X_t+a_1X_{t-1}+a_2X_{t-2}+\cdots$$

Substitute back and match coefficients term by term. You get $a_0=1$, and every later term satisfies:

$$a_k+0.5a_{k-1}=0$$

| $k$ | 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| $a_k$ | 1 | −0.5 | 0.25 | −0.125 |

**Why**
- The first cheatsheet had only specific results for each model. The user said: "There are only formulas for specific questions. Change the question and I'm stuck."
- Invertibility explained with series and derivatives was completely lost on the user. They accepted it once it was the coefficient-matching table above.

---

## 7 · Pull apart things that are easy to confuse

**Requirement**: the user often gets stuck on two things that look alike. **Say outright that they are different, and how.** Real examples:
- "the three 50s": the sample size, the number of lags and the number of frequency points all happened to be 50;
- two plots whose x-axes are both labelled Index, one meaning time and the other meaning lag;
- $\phi_1$ is a number, $\phi(z)$ is a function;
- $\Psi$ versus $\Gamma$;
- weak versus strict stationarity: give a counterexample for each.

Two more points:
- **do not present a property as a category**;
- **do not make a special case the heading**. For example, a slide titled "Unit roots" whose first sentence gives the general method: your heading should name the general method.

---

## 8 · Only say what you have a source for; compute numbers before you write them

**Requirement**: the user has zero tolerance for errors: "You can't mislead people. Not a single mistake."

**How**

- Every time you write "slide X says …", first check the original text with `pdftotext` and confirm the page number and the wording.
- **Open the page before you describe a figure on it.** Never go from memory.
- Every word that describes a plot ("decays slowly", "monotone", "returns to 0") needs a computed number, for example $\rho(10)=0.35$ for "slow decay".
- **Run every number in R or Python first**, then write it.
- When the slides use a vague summary phrase (behaviour, depends on, roughly), do not invent a definition for it:
  1. quote the original;
  2. say which formula right after it the phrase is summarising;
  3. explain only that formula.
- Mark your own inferences as "this is my inference; the slides don't say it", or leave them out.
- When you are unsure where a pattern comes from, give the possibilities. Do not pick one and state it as fact.
- Slides and official solutions can be wrong too. When you find an error, write the correct version and note what was wrong.
- When you got something wrong, correct it in one sentence right away. Do not talk around it.

**Why**
- You applied the slides' "ρ̂ decays slowly ⇒ …" to an ACF that decays geometrically. The user: "This autocorrelation doesn't decay slowly at all."
- Going from memory, you wrote "negative correlation" for a slide figure that shows positive correlation. You also cited wrong page numbers.
- You turned a loose "depends on the behaviour of …" from the slides into something that sounded like a definition. When the user asked why, you could not say where it came from. The user: "Stop giving me claims with no source."

---

## 9 · Terms and headings

- **If you write in the user's language and the course is in another language, give the course's original term the first time**, for example "线性滤波器 (linear filter)". The exam is in the course's language.
- **Keep the slides' notation**: if the slides use $\beta$ for MA coefficients, do not switch to $\theta$.
- **Headings say "what you will be able to do after this section"**, not the slide title. For example "How to tell whether an AR is stationary: solve for the roots of φ(z)", not "Unit roots".
- At the end, give a **glossary** pairing the user's language with the course's.

---

## 10 · Figures and code

- **Every topic has a "how to read the plot" part**: which shape you see ⇒ what it means. For example "ACF cuts off after lag 1 ⇒ MA(1)".
- **Every piece of R code comes with "what it does / what to look at"**: what the line computes, and which number in the output to read. In the user's words: "Nobody can read the R code."
- Do not draw ASCII box diagrams mixing CJK and Latin text in code blocks. They misalign when exported to PDF. Use lists or tables instead.

---

## 11 · For a cheatsheet, some of this flips

Rules 1–10 are for making things understood. A cheatsheet is an exam tool, so:

- **One card per model, results directly**: variance, $\rho$, $\gamma$, spectrum. No derivations.
- **Give general methods and steps**, with specific examples only for checking (rule 6). But **the standard examples of the core models are not niche**: list them and ask the user before you cut any.
- **No sources at all**: no slide page numbers, assignment question numbers, paper numbers or data set names. The user will not bring their solved questions into the exam. The `<small class="src">` tags in the draft are only for checking and are stripped automatically at build time.
- **In CJK text, replace full-width punctuation with ASCII punctuation plus a space** to save room.
- **Traps do not get their own section.** Put each trap in the card it belongs to, highlighted or marked ⚠.
- **Include one basic maths toolkit card**:
  - geometric series (including the expansion of $1/(1+x)$);
  - converting between $e^{i\omega}$ and sin/cos;
  - common trig identities;
  - orthogonality integrals;
  - the quadratic formula.
- **Merge the plot-reading rules into one card.** You can add a classic-shapes card: simulate WN, AR(1) ±0.8, MA(1), AR(2) with pseudo-cycles and a random walk, and for each draw four small plots: series, ACF, PACF, periodogram.
- **Colours have fixed meanings**: formulas dark blue, code orange-brown, traps highlighted yellow. Colours the user adds in the workbench are their own marks. Do not change them.
- **Organise past exam questions by question type, not by paper.** Answers give the key intermediate numbers and the final result, so the user can check against them in the exam.
- **Build the "everything in" version first, then cut**: put everything in without worrying about pages, without repeats, and let the user say what to cut. When you cut, go from the lowest score up and list what you will cut first.
- **Split long formulas with `aligned`**, or they will run into the next column.
- The user will still add things a day or two before the exam (worked examples, check steps), so leave a little room in the layout.

---

## 12 · Format errors you won't notice that show the user raw source

These errors do **not raise any error when rendered; they just fail silently**. The user sees a row of `$`, `_` or `**`, and every time so far the user spotted it first. Run the script when you finish; do not rely on your eyes:

```bash
python3 tools/mdcheck.py notes.md
```

1. **A `$$` block must be its own paragraph**: a blank line before and after, `$$` on its own line.
2. **At most one underscore `_` inside one inline `$...$`, however short.** If there are more, turn it into a `$$` block or split it into two inline formulas. This was corrected more than five times, and **it applies to chat replies too**.
3. **Only very short formulas inside table cells.** A table cannot hold a `$$` block; move long formulas out of the table.
4. **Leave room around bold**: if the bold text starts or ends with punctuation (CJK brackets, parentheses, `$` and so on) and the outside touches a letter or a CJK character, the `**` do not pair up and show as-is. The safest form is to have a space or punctuation on the outside of each `**`.
5. **Bold must not start or end with `$`**: `**$WX$ tail index**` shows both the asterisks and the formula raw.
6. **Inline math must not touch curly quotes “…”**: when parsing fails it breaks all the formatting after it in the same block. Use other quotes or drop them.
7. Formulas in HTML cannot contain `<` or `>`. Write `\lt` and `\gt`, or they are eaten as tags.
8. In markdown that goes on GitHub, do not use `\,` in formulas. GitHub turns it into a comma.
9. When concatenating several md files, there must be a blank line before `---`, or the paragraph above becomes a heading.

---

## 13 · Structure of per-lecture study notes

1. Extract the full slide text with `pdftotext -layout`. For scanned slides and handwritten notes, look at each page as an image.
2. **Opening**:
   - the questions this lecture answers, and its storyline;
   - a global symbol table (flag clashes).
3. **Each section**, in this order:
   1. a heading that says what you will be able to do;
   2. 🎯 motivation;
   3. the link from the previous section;
   4. plain words + small numbers;
   5. formula and symbol table;
   6. steps;
   7. points that are easy to confuse.

   **Fill in the derivations the slides skip.** The user really needs them.
4. **Ending**:
   - a map of the logic;
   - a must-memorise formula table;
   - common traps (including typos in the slides);
   - an R function quick reference (each with what it is for);
   - how this connects to later lectures;
   - a bilingual glossary.
5. **Delivery**: HTML (searchable table of contents on the left, quick jumps, current section highlighted) plus PDF. The markdown is only the source, not a deliverable.
6. In chat, cover about 7–8 slides at a time. If there is more, split it and say that you did. When you finish, ask whether to add it to the notes.

**Review**:
- organise by topic;
- within a topic, follow lecture order, appending what later lectures added;
- every topic has "how to read the plot" and "key R code";
- end with an index of assignment and past exam questions, each of which can be solved from steps found in the review.

---

## 14 · Submission version

Write it **separately** from the explanation. The explanation is detailed and in the user's language. The submission version should look like something a real student handed in:

- English, short sentences, plain first person;
- open with the setup (sample size, sampling interval, which parameters were used);
- **every qualitative conclusion comes with a specific number**, followed by the line of code that computed it in parentheses;
- only tools taught in the course; no tables, no fancy derivations, no methods beyond the syllabus;
- one figure per question, with axis labels in the question's units;
- before delivering, actually run the code behind every number and check it against the text.

---

## 15 · When talking with the user

- **When the user asks "what is this / why", explain in chat only. Do not change files.** Act only when they say add / change / delete. They have their own marks in the workbench, and changing content on your own disturbs them.
- **Keep reports short**: two or three lines for a small change: what it was, what it is now, the page count. Keep big changes to a few lines too: one conclusion, a few key items, one question. Details wait until they ask.
- **Explanations in chat follow the same rules**: motivation first, symbols explained, small numbers, LaTeX formulas. The format rules in rule 12 apply there too.

---

## Before you hand it to the user, check each item

- [ ] Does every section open with "what this is for"?
- [ ] Does the first sentence of every section pick up from the last? Did any "applications" subsection lose the thread?
- [ ] Is every symbol (including summation indices and names you made up) explained **before** its first use?
- [ ] Does every key term have plain words and a small example you can list in full?
- [ ] Is each concept covered in only one place? Is there any "see §x"?
- [ ] Are methods written as steps? Is it the general method, or only one question's formula?
- [ ] Has every page number, every "the slides say", every word describing a plot been checked against the source or computed?
- [ ] Do terms carry the course's original wording? Does the notation match the slides?
- [ ] Does every piece of R code have "what it does / what to look at"?
- [ ] Has `tools/mdcheck.py` been run with no errors?
- [ ] Is your report to the user five lines or fewer?
