---
name: fpt-diagrams
description: Use when drawing or editing a context diagram, use case diagram, crow's foot ERD, main workflow (swimlane) or sequence diagram for the SRS/SDS of this repo. All diagrams are draw.io (.drawio) files following the notation used in FPT University course reports. Also use when asked to export diagrams to PNG or to review a diagram against these conventions.
---

# FPT report diagrams (draw.io)

Conventions are taken from a finished FPT report project (UCMS, WDP301) — not from an
official university document. If the lecturer's template or feedback disagrees, the
lecturer wins: follow it and update this file.

## Rules for every diagram

- Source is a `.drawio` file (uncompressed mxGraph XML), written by hand as XML. One file
  per diagram type, one `<diagram>` page per figure.
- Labels are English. Names of entities, states and roles match the code.
- Black and white, no shadows, no gradients. Colour is allowed only in the ERD, to group
  entities by module.
- Every figure must stay readable on an A4 page. Too dense → split into pages, do not shrink.
- Export each page to PNG next to the source and commit both in the same change:
  `drawio -x -f png -s 2 -b 10 -p <page, 1-based> -o img/<File>_<NN>_<Page-name>.png <File>.drawio`
- After exporting, open the PNG and look at it: overlapping labels and crossing lines are
  defects to fix, not details.
- **No notes on the figure.** No note shapes, callouts, legends of business rules, BR/UC
  codes, dates, "changed on…" remarks or explanatory text boxes. A figure holds only its own
  notation: shapes, short labels, lines. Anything that needs a sentence goes in the SRS/SDS
  text under the figure. The only text besides labels is the page title.
- **A main workflow is the happy path only.** Rejections, validation errors, timeouts,
  retries and cancellations are never drawn there. Alternative flows belong to the
  sequence diagram of the use case (`alt` / `opt` frames) and to its specification.
- The diagram follows the SRS. A use case, actor, flow or entity that is not in the SRS is
  not drawn — raise it with the user instead.

## Context diagram

A level-0 data flow diagram: what crosses the system boundary, nothing inside it.

- One circle in the centre holding the system name. No processes, no data stores.
- One rectangle per external entity: human actors on the left, external systems
  (OAuth, mail, file storage…) on the right.
- One straight arrow per data flow, one direction per arrow. Never a two-headed arrow —
  a request and its response are two flows.
- Flow label is a **noun phrase naming data** (`Membership application`,
  `Review decisions`), never a verb or a use case name.
- Every flow maps to at least one use case; keep that mapping table in the SRS.

```
system:  ellipse;whiteSpace=wrap;html=1;strokeWidth=2;fontSize=28;fontStyle=1;
entity:  rounded=0;whiteSpace=wrap;html=1;fontSize=21;fontStyle=1;
flow:    edgeStyle=none;rounded=0;html=1;endArrow=classic;endFill=1;fontSize=17;labelBackgroundColor=#ffffff;
```

Pin each flow with `exitX/exitY` and `entryX/entryY` so arrows stay parallel and evenly spaced.

## Use case diagram

- One page per actor; split a large actor by business area (`Club Leader - Events & finance`).
  Page title top-left: `Use cases of <Actor>`.
- Stick-figure actors outside the system boundary on the left; external systems as actors
  on the right. The boundary is a rectangle titled with the system name.
- **One oval = one use case that has a specification in the SRS.** Label is verb + object
  (`Request to leave club`), without the UC code.
- **The actor connects straight to every use case it starts**, with a plain line (no
  arrowhead). No `Manage …` grouping ovals — to group, draw a frame around related ovals.
- `<<include>>`: dashed open arrow from base to included use case, only when the base
  *always* runs it. `<<extend>>`: dashed open arrow from the extension to the base, only
  for optional behaviour. Neither is a way to decompose a use case into its steps.
- Actor generalization: solid line with a hollow triangle pointing at the parent actor.
  The child inherits the parent's use cases — do not redraw them on the child's page.

```
actor:           shape=umlActor;verticalLabelPosition=middle;verticalAlign=middle;labelPosition=left;align=right;spacingRight=8;html=1;outlineConnect=0;fillColor=#ffffff;strokeColor=#000000;fontSize=12;
use case:        ellipse;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#000000;fontSize=12;
boundary:        rounded=0;whiteSpace=wrap;html=1;fillColor=none;strokeColor=#000000;verticalAlign=top;fontStyle=1;fontSize=14;
association:     endArrow=none;html=1;strokeColor=#000000;
include/extend:  endArrow=open;dashed=1;html=1;strokeColor=#000000;fontSize=10;labelBackgroundColor=#ffffff;   (value="&lt;&lt;include&gt;&gt;")
generalization:  endArrow=block;endFill=0;endSize=12;html=1;strokeColor=#000000;
page title:      text;html=1;fontStyle=1;fontSize=16;align=left;
```

## ERD — crow's foot

A **conceptual** model: business entities and attributes. The physical schema
(collections, types, indexes) is a separate diagram.

- Each entity is a table: header with the entity name (singular, Title Case), one row per
  business attribute. No data types, no `PK`/`FK`/`UQ`, no `id` and no foreign-key rows —
  the relationship line already says it. Multi-valued attributes in *italics*.
- Each relationship is one orthogonal line labelled with a verb phrase read from the
  "one" side (`Club — organises — Event`).
- Cardinality is the symbol at each end, next to the entity it counts:
  `||` exactly one, `o|` zero or one, `o<` zero or many, `|<` one or many.
  The referenced side is `||` (or `o|` when the reference is nullable); the side holding
  the reference is `o<` (or `o|` when the reference is unique).
- An N:M relationship with its own attributes becomes an associative entity (rounded table)
  with two 1:N lines. A plain N:M uses a crow's foot on both ends.
- Header colour groups entities by module; add a legend page if colours are used, and a
  no-legend copy of the page for pasting into the report.

```
entity:     swimlane;rounded=0;fontStyle=1;childLayout=stackLayout;horizontal=1;startSize=26;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginBottom=0;align=center;fontSize=12;html=1;fillColor=#dae8fc;strokeColor=#6c8ebf;swimlaneFillColor=#ffffff;
attribute:  text;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=8;spacingRight=4;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontSize=11;html=1;
            (child of the entity cell, height 20, y = 26 + 20*n; add fontStyle=2 for multi-valued)
relation:   edgeStyle=orthogonalEdgeStyle;rounded=0;html=1;startArrow=ERmandOne;endArrow=ERzeroToMany;startFill=0;endFill=0;startSize=10;endSize=10;strokeColor=#555555;fontSize=11;labelBackgroundColor=#ffffff;
```

Arrow values: `ERmandOne` `||`, `ERzeroToOne` `o|`, `ERzeroToMany` `o<`, `ERoneToMany` `|<`.

For more than ~10 entities do not place tables by hand: write the cells without tuning
positions, then let draw.io lay them out with
`drawio -x --normalize --layout '[{"layout":"elkLayered","config":{"elk.direction":"RIGHT"}}]' -f xml -o <File>.drawio <File>.drawio`
and fix the remainder by hand.

## Main workflow (swimlane)

One business process from start to finish, happy path only.

- One page per process. Vertical lanes, one per actor plus one for the system; flow runs
  top to bottom.
- One start node, **one end node**. A second end node means an exception flow slipped in.
- Step label is verb + object, a few words (`Submit club application`). One box per
  business step — no UI clicks, no API calls, no field names.
- Aim for 8–15 steps. More than that is two processes or too much detail.
- **No decision diamonds by default**: a happy path has no rejected branch. A diamond is
  allowed only when both outcomes are normal business (`Budget requested?`), never for
  approve/reject or valid/invalid.
- Arrows are unlabelled, except the two edges leaving such a diamond.

```
lane:   swimlane;html=1;startSize=30;horizontal=1;fontStyle=1;fontSize=14;fillColor=#ffffff;strokeColor=#000000;
step:   rounded=1;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#000000;fontSize=12;
start:  ellipse;html=1;aspect=fixed;fillColor=#000000;strokeColor=#000000;
end:    ellipse;html=1;shape=endState;aspect=fixed;fillColor=#000000;strokeColor=#000000;
flow:   edgeStyle=orthogonalEdgeStyle;rounded=0;html=1;endArrow=block;endFill=1;strokeColor=#000000;
```

## Sequence diagram

One use case on **one page**: the main success scenario, plus its alternative flows as
`alt` / `opt` frames.

- Lifelines left to right in call order: actor, then the layers of this repo's
  architecture (`.rules/architecture.md`), then database / external system. Name them as
  in the code.
- Message label is the call or the data, short (`POST /clubs`, `create(input)`,
  `club`). Solid filled arrow for a call, dashed open arrow for a return.
- Alternative flows are `alt` (either/or, one operand per outcome, guard in `[brackets]`),
  `opt` (may or may not happen) and `loop` frames. Draw the alternatives listed in the use
  case specification — do not invent extra error branches the spec does not have.
- Skip trivial returns and internal helper calls; keep the messages a reader needs to
  follow the use case. If it does not fit one A4 page, cut detail — do not split into parts.

```
actor:       shape=umlActor;verticalLabelPosition=bottom;verticalAlign=top;html=1;outlineConnect=0;fillColor=#ffffff;strokeColor=#000000;
lifeline:    shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;html=1;container=1;collapsible=0;recursiveResize=0;outlineConnect=0;size=40;fillColor=#ffffff;strokeColor=#000000;
activation:  rounded=0;html=1;fillColor=#ffffff;strokeColor=#000000;   (width 10, child of the lifeline)
call:        html=1;rounded=0;endArrow=block;endFill=1;strokeColor=#000000;
return:      html=1;rounded=0;dashed=1;endArrow=open;endFill=0;strokeColor=#000000;
frame:       shape=umlFrame;whiteSpace=wrap;html=1;width=50;height=20;fillColor=none;strokeColor=#000000;fontStyle=1;   (value="alt"; operands split by a dashed line: endArrow=none;dashed=1;html=1;strokeColor=#000000;)
```
