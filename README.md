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
- Some LuaLS type syntax is not covered: `(readonly)`-style modifiers, `{` types split over several lines, generic
  parameters with constraints or defaults on aliases, `T...` and `...` types outside `@return`, and a parenthesized type
  continued over several lines.
- Tags outside LuaCATS, such as `@brief` and `@note`, are not parsed.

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
