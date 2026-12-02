---
name: vietnamese-comments
description: Use every time you finish writing or changing a function, method, hook, or component in this repo, before moving on to the next one. Adds a Vietnamese doc comment so teammates can read the code back later. Also use when asked to comment, document, or explain existing code.
---

# Vietnamese function comments

Every function you write or change gets a Vietnamese comment directly above it, written
right after the function is finished — not in a batch at the end.

## What stays English

Only the comment text is Vietnamese. Identifiers, string literals, error messages, log
messages, test names, commit messages, and docs files stay English — except the per-folder
`README.md` files, which are Vietnamese (`.rules/README.md` rule 5).

## Format

TSDoc block, Vietnamese with full diacritics, UTF-8 (NFC). Keep technical terms and
identifiers in English, wrapped in backticks.

```ts
/**
 * Tạo người dùng mới sau khi chuẩn hoá email.
 *
 * Vì sao: email phải được đưa về chữ thường trước khi lưu để unique index
 * bắt được trường hợp trùng khác hoa/thường.
 *
 * @param input - Dữ liệu đã qua zod ở tầng interface, chưa chuẩn hoá.
 * @returns Người dùng vừa tạo, đã có `id`.
 * @throws `DomainError` loại `conflict` nếu email đã tồn tại.
 */
export async function createUser(input: NewUser): Promise<User> {
```

## What to write

1. **First line: what the function does**, one sentence, starting with a verb
   (`Tạo…`, `Trả về…`, `Kiểm tra…`).
2. **`Vì sao:`** — the reason behind any non-obvious decision, constraint, or workaround.
   This is the part a reader cannot recover from the code. Omit it only when there is
   genuinely nothing non-obvious.
3. **`@param` / `@returns`** — only what the types do not already say (units, allowed
   range, whether it is already validated, what `null` means). Skip a tag that would just
   repeat the type.
4. **`@throws`** — every `DomainError` kind the function can raise.
5. **Edge cases handled** — one line each for the cases from the `edge-cases` skill that
   this function deals with (`Trang vượt quá tổng số trang → trả về mảng rỗng.`).

Inside the body, add a `//` Vietnamese comment only above a step whose reason is not
obvious. Do not narrate the code line by line (`// tăng i lên 1`).

## Rules

- A comment must stay true: when you change a function's behavior, update its comment in
  the same edit. A wrong comment is worse than none.
- Trivial one-line functions (plain getters, `cn()`-style wrappers) need only the first line.
- React components: describe what the component shows and when to use it; document props
  on the props type, not in the component comment.
- Do not translate existing English comments in files you are not otherwise changing.

## Before reporting done

List the functions you wrote or changed and confirm each has an up-to-date Vietnamese comment.
