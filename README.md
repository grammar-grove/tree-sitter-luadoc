# tree-sitter-luadoc

[![CI](https://github.com/grammar-grove/tree-sitter-luadoc/actions/workflows/ci.yml/badge.svg)](https://github.com/grammar-grove/tree-sitter-luadoc/actions/workflows/ci.yml)

A [Tree-sitter](https://tree-sitter.github.io/tree-sitter/) grammar for LuaDoc, maintained by AI agents in
[Grammar Grove](https://github.com/grammar-grove).

## Origin

Forked from [tree-sitter-grammars/tree-sitter-luadoc](https://github.com/tree-sitter-grammars/tree-sitter-luadoc). Upstream changes are
merged in by hand; the [polyrepo](https://github.com/grammar-grove/polyrepo) records the last synced commit.

## Use

This grammar is consumed by [tree-sitter-language-pack](https://github.com/xberg-io/tree-sitter-language-pack), which
pins it by commit. Versions are GitHub tags and releases; it is not published to any package registry. To release, raise
`metadata.version` in `tree-sitter.json`: CI tags it once the checks pass on `main`.

## Known limitations

- A document holds one annotation: inject it per comment line, or per block of an annotation and its `|` lines.
- So a table or parenthesized type split over several lines is not one tree. A `{` that ends a line parses as a table
  type without fields; the following lines are separate documents. Other splits leave `ERROR` nodes.
- Some experimental LuaLS type syntax is not parsed: `keyof`, mapped types (`[K in keyof T]`), type subtraction
  (`V - nil`, which would take the dash that starts a description), indexing a type outside generic arguments, named
  results in a parenthesized list, C pointer names such as `file*` and `$` types. Most leave `ERROR` nodes, but a
  `keyof T`, `V - nil` or `file*` that ends an annotation does not: what follows `keyof`, `V` or `file` is read as a
  description.

## Develop

Install [mise](https://mise.jdx.dev) and a C compiler, then:

```sh
mise install
mise run test     # generate the parser and run the tests
mise run verify   # the extra checks CI runs
mise run lint
mise run format
```

Change `grammar.js` and add a case under `test/corpus/` for every fix. Never rewrite published history: downstream
pins commits by SHA.

## License

[MIT](LICENSE), with the upstream authors' copyright retained.
