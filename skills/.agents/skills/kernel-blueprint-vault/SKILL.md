---
name: kernel-blueprint-vault
description: Use when shaping a new project or product idea that will serve many owners (users, creators, households, customers), when deciding which part of a system a piece of information, rule or feature belongs in, or when separating platform work from one owner's content. Triggers include "how should I structure this", "engine vs content", "where does this belong", "studio as a service", "reuse the core for other products".
---

# Kernel, blueprint, vault

A three-layer frame for systems that serve many owners. Each layer is defined by
**who writes it and how it changes**, not by whether it is shared or private.

| Layer | Holds | Written by | Changes |
|---|---|---|---|
| **Kernel** | How to do the work well: methods, crafts, domain knowledge, pipeline, checks, safety rules, shared libraries | The platform designer | Rarely, carefully, for everyone |
| **Blueprint** | What this owner wants: goals, constraints, taste, rules, roles, requests | The owner, on purpose (the kernel may draft; the owner decides) | When the owner's mind changes |
| **Vault** | What has happened: outputs, logs, history, measurements, what was learned | Running the system | Every day; the owner curates |

## The placement tests

Apply all three to any item:

- **Kernel test:** would a second owner need zero changes to use it? If it names
  an owner, their people, places or preferences, it is not kernel.
- **Blueprint test:** is it a choice or statement a person made, or would make if
  asked? Stated facts about themselves count ("my daughter is allergic to
  peanuts", "bad knee", "3 days a week").
- **Vault test:** was it produced by running the system (a plan, a log entry, an
  observation, an inferred pattern)?

**The common misplacement:** splitting by shared vs private, which puts domain
knowledge in the blueprint and everything about an owner in the vault. Both
blueprint and vault are per owner; the line between them is authorship. Domain
knowledge (recipes, exercise science, storytelling craft) is kernel, because every
owner needs it unchanged.

**One item often splits across all three.** "Maya is allergic to peanuts":
the stated fact is blueprint; "allergies are hard constraints, including hidden
sources" is kernel; "Wednesday's plan swapped satay for teriyaki because of it" is
vault.

## Flows between layers

- **Kernel runs the blueprint and writes the vault.**
- **Vault feeds the blueprint only through the owner.** The system proposes ("the
  knee flares after hill runs: drop hills?"); the owner approves. Never silent.
- **Kernel learns from patterns owners choose to share, never from their content.**
  Pull-only.
- **Items move between layers over time, visibly.** A designed trait (blueprint)
  gets corrected by observation (vault), and the correction is promoted back.
- **An owner's workaround is a kernel backlog item.** Hand-editing the vault, or
  hacking around a missing feature, means the blueprint or kernel has a gap.

## Not a fourth layer

- **Ownership** (whose blueprint and vault) is a dimension. Shared ownership (a
  team, a family) needs permissions per section, not a new layer.
- **Nesting** lives inside the blueprint: defaults, then org or house style, then
  project, then the single request. Lower levels override higher ones.
- **Reuse across products:** each product has its own kernel. If several kernels
  share a core (chat, scheduling, auth), that core is a library they use, not a
  layer above the owner.
- **Runtime state** (caches, queues, sessions) is plumbing; keep only what is worth
  remembering in the vault.

## Output recipe

When applying the frame to a project, produce, in order:

1. One line per layer: what it is for in this project.
2. Per layer: what goes in (concrete items), who writes it, how it changes.
3. One request traced end to end: blueprint in, kernel runs, vault out.
4. One item that splits across layers, placed with the tests.
5. The vault-to-blueprint feedback path, with an example.
6. Where the frame strains here (shared ownership, regulated data, multi-product
   reuse) and how to handle it.

## Worked examples

- **Story studio as a service.** Kernel: story, comedy and dialogue craft; the
  seed-to-episode pipeline; critics; gates; hard content rules. Blueprint: the
  studio's house style, universes (world, cast, promise), series (audience,
  format, lead), episode requests. Vault: episodes, scripts, takes, voices and
  sets made, continuity, run logs.
- **Personal assistant.** Kernel: chat, capture, scheduler, safety rules,
  approvals, how to research and keep a wiki. Blueprint: the owner's roles,
  workflows, permissions, tone. Vault: wiki, sources, conversations, decisions.
- **Fitness coach.** Kernel: exercise science, program design, injury red flags.
  Blueprint: goal, constraints, preferences, coaching style. Vault: workouts,
  paces, sleep, injuries, what worked.

## Common mistakes

- Putting domain knowledge in the blueprint because "it's product-specific". It is
  kernel for this product.
- Putting owner-stated preferences in the vault because "it's their data". If they
  said it on purpose, it is blueprint.
- Letting the system write the blueprint directly from observations.
- Adding a fourth layer for ownership, nesting or shared code.
