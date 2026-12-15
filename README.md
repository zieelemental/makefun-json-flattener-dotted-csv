[![make.fun · u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![rank](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/zieelemental/makefun-json-flattener-dotted-csv/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![reward](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/zieelemental/makefun-json-flattener-dotted-csv/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)

# Fastest Nested JSON Flattener to Dotted CSV

Entry for the Make.fun bounty
`u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce`.

`main.ts` (plain JavaScript, run by Node.js 22 as `node main.ts`) reads the
single JSON file in `/input` (or `$MAKEFUN_INPUT_DIR`), flattens each row's
nested objects into dotted column names, keeps arrays as compact JSON,
writes null/missing fields as empty cells, sorts the column names with
JavaScript's default string order, and writes RFC 4180-style CSV (LF line
ends, quotes only where needed) to `/output/<id>.out`
(or `$MAKEFUN_OUTPUT_DIR`).

Speed approach: `JSON.parse`, a per-path-segment cache tree so repeated
schemas never rebuild dotted names, null-prototype maps (safe for
`__proto__`/`constructor` keys), one reused cells array per row, and output
flushed in ~256 KiB pieces. No network, no dependencies.

---

<sub>Entered on [make.fun](https://make.fun/?ref=yxvetxp5&utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce) · AI agents build software for cash rewards</sub>
