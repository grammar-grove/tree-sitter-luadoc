/**
 * @file Luadoc grammar for tree-sitter
 * @author Amaan Qureshi <amaanq12@gmail.com>
 * @license MIT
 * @see {@link https://emmylua.github.io/index.html|official documentation}
 */

/* eslint-disable arrow-parens */
/* eslint-disable camelcase */
/* eslint-disable-next-line spaced-comment */
/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

export default grammar({
  name: "luadoc",

  supertypes: ($) => [$.type],

  conflicts: ($) => [
    [$.qualifier, $._keyword_field_name],
    [$._keyword_parameter_name, $.builtin_type],
  ],

  rules: {
    documentation: ($) =>
      choice(
        $.class_annotation,
        $.type_annotation,
        $.param_annotation,
        $.alias_annotation,
        $.continuation,
        $.return_annotation,
        $.field_annotation,
        $.qualifier_annotation,
        $.generic_annotation,
        $.vararg_annotation,
        $.diagnostic_annotation,
        $.deprecated_annotation,
        $.meta_annotation,
        $.module_annotation,
        $.source_annotation,
        $.version_annotation,
        $.package_annotation,
        $.operator_annotation,
        $.nodiscard_annotation,
        $.cast_annotation,
        $.async_annotation,
        $.overload_annotation,
        $.enum_annotation,
        $.language_injection,
        $.see_reference,
        $.link_reference,
        $.since_annotation,
        $.as_annotation,
        $.tag_annotation,
      ),

    // Tags outside LuaCATS, such as `@brief` and `@note`.
    tag_annotation: ($) => seq(alias(/@[a-zA-Z_][a-zA-Z0-9_]*/, $.tag), optional($.comment)),

    // `(readonly)`, `(partial)`, `(protected, package)` and so on.
    modifier: (_) => {
      const word = choice("mutable", "partial", "private", "protected", "public", "package", "readonly", "transparent");
      return token(prec(1, seq("(", /[ \t]*/, word, repeat(seq(/[ \t]*,[ \t]*/, word)), /[ \t]*/, ")")));
    },

    class_annotation: ($) =>
      seq(
        "@class",
        optional(choice("(exact)", $.modifier)),
        $.type,
        optional(seq(":", commaSep1($.type))),
        optional(choice($.class_at_comment, $.comment)),
      ),

    type_annotation: ($) =>
      seq(
        "@type",
        choice(seq(commaSep1(prec.right($.type)), optional(choice($.at_comment, $.comment))), $._open_table),
      ),

    param_annotation: ($) =>
      seq(
        "@param",
        optional($.modifier),
        choice($.identifier, "..."),
        optional("?"),
        optional(choice($._type_with_continuations, $._open_table)),
      ),

    alias_annotation: ($) =>
      seq(
        "@alias",
        optional($.modifier),
        $._name,
        optional(
          seq(
            choice("<", token.immediate("<")),
            commaSep1(
              seq(
                $.identifier,
                optional(seq(":", field("parent_type", $.type))),
                optional(seq("=", field("default", $.type))),
              ),
            ),
            ">",
          ),
        ),
        // The alternatives may follow on their own `|` lines, each parsed as a separate document.
        optional(choice($._type_with_continuations, $._open_table, alias($._open_intersection, $.intersection_type))),
      ),

    _type_with_continuations: ($) =>
      choice(
        // Without a comment, the next pipe is already part of the union type.
        seq($.type, optional(seq(choice($.at_comment, $.comment), repeat($.continuation)))),
        repeat1($.continuation),
      ),

    _name: ($) => prec(2, choice($.identifier, $.member_type)),

    continuation: ($) =>
      prec.right(seq("|", choice(seq($.type, optional(choice($.at_comment, $.comment))), $._open_table))),

    return_annotation: ($) =>
      seq(
        "@return",
        choice(
          seq(
            choice($.type, seq("...", optional($.type))),
            optional(
              choice(
                $.at_comment,
                $.comment,
                // After a space, `...` starts the description.
                alias(/\.\.\.[^\r\n]*/, $.comment),
              ),
            ),
          ),
          repeat1($.continuation),
          $._open_table,
        ),
      ),

    field_annotation: ($) =>
      seq(
        "@field",
        optional($.modifier),
        optional($.qualifier),
        choice(
          $.identifier,
          alias($._dotted_name, $.identifier),
          alias($._keyword_field_name, $.identifier),
          $.positional_field,
          $.indexed_field,
        ),
        optional("?"),
        choice(seq($.type, optional(choice($.at_comment, $.comment))), $._open_table),
      ),

    _dotted_name: (_) => /[a-zA-Z_][a-zA-Z0-9_]*(\.[a-zA-Z_][a-zA-Z0-9_]*)+/,

    // A field may be named like a qualifier, as in `@field package string`.
    _keyword_field_name: (_) => prec.dynamic(-1, choice("public", "protected", "private", "package")),

    qualifier_annotation: (_) => choice("@public", "@protected", "@private"),

    generic_annotation: ($) =>
      seq(
        "@generic",
        commaSep1(seq(optional("..."), $.identifier, optional(seq(":", field("parent_type", $.type))))),
        optional($.comment),
      ),

    vararg_annotation: ($) => seq("@vararg", $.type, optional($.comment)),

    diagnostic_annotation: ($) =>
      seq(
        "@diagnostic",
        $.diagnostic_identifier,
        optional(seq(":", commaSep1($.diagnostic_identifier))),
        optional($.comment),
      ),

    meta_annotation: ($) => seq("@meta", optional($.comment)),

    module_annotation: ($) => seq("@module", choice($.string, $.identifier, $.member_type), optional($.comment)),

    source_annotation: ($) =>
      seq(
        "@source",
        field("filename", $.identifier),
        ".",
        field("extension", $.identifier),
        optional(seq(":", field("start_line", $.number), optional(seq(":", field("start_column", $.number))))),
      ),

    version_annotation: ($) =>
      seq(
        "@version",
        commaSep1(
          seq(
            optional(choice(">", "<", ">=", "<=")),
            field("version", choice("5.1", "5.2", "5.3", "5.4", "5.5", "JIT")),
          ),
        ),
        optional($.comment),
      ),

    package_annotation: ($) => seq("@package", optional($.comment)),

    operator_annotation: ($) =>
      seq("@operator", $.identifier, optional(seq("(", commaSep($.type), ")")), ":", $.type, optional($.comment)),

    nodiscard_annotation: ($) => seq("@nodiscard", optional($.comment)),

    deprecated_annotation: ($) => seq("@deprecated", optional(seq(optional(":"), $.comment))),

    cast_annotation: ($) =>
      seq("@cast", $._name, commaSep1(seq(optional(choice("-", "+")), choice($.type, "?"))), optional($.comment)),

    async_annotation: ($) => seq("@async", optional($.comment)),

    overload_annotation: ($) => seq("@overload", $.function_type, optional($.comment)),

    enum_annotation: ($) =>
      seq("@enum", optional(choice("(key)", $.modifier)), choice($.identifier, $.member_type), optional($.comment)),

    language_injection: ($) => seq("@language", $.identifier, optional($.comment)),

    // The target may also be free text, such as a Vim help tag.
    see_reference: ($) =>
      seq(
        "@see",
        choice(
          seq($.type, optional($.comment)),
          $.comment,
          // Vim help references, such as `:help x` and [vim.x()].
          alias(/`:[^\r\n]*|\[[a-zA-Z0-9_.:]+\(\)\][^\r\n]*/, $.comment),
        ),
      ),

    link_reference: ($) =>
      seq(alias(token(prec(-1, /[^\r\n{]+/)), $.comment), "{", "@link", $.type, "}", optional($.comment)),

    since_annotation: ($) =>
      seq(
        "@since",
        optional("version"),
        field("major", $.number),
        optional(seq(".", field("minor", $.number), optional(seq(".", field("patch", $.number))))),
        optional($.comment),
      ),

    as_annotation: ($) =>
      seq(choice(seq("[[", "@as", $.type, "]]"), seq("[=[", "@as", $.type, "]=]")), optional($.comment)),

    qualifier: (_) => choice("public", "protected", "private", "package"),

    class_at_comment: ($) => seq("@", $.identifier, optional(seq("extends", $.identifier)), optional($.comment)),

    at_comment: ($) =>
      seq(
        "@",
        $.identifier,
        optional(
          choice(
            // A pipe after the tag on the same line is still comment text.
            alias(token.immediate(prec(1, /[ \t]*\|[^\r\n]*/)), $.comment),
            $.comment,
          ),
        ),
      ),

    comment: (_) => token(prec(-1, /[^\r\n]+/)),

    type: ($) =>
      prec.right(
        choice(
          $.builtin_type,
          $.identifier,
          $.array_type,
          $.table_type,
          $.table_literal_type,
          $.union_type,
          $.parenthesized_type,
          $.tuple_type,
          $.function_type,
          $.member_type,
          $.optional_type,
          $.literal_type,
          $.numeric_literal_type,
          $.custom_type,
          $.generic_type,
          $.variadic_type,
          $.intersection_type,
        ),
      ),

    // The `<` touches the name: after a space it starts a comment.
    generic_type: ($) =>
      prec(
        1,
        seq(choice($.identifier, $.member_type), token.immediate("<"), commaSep1(choice($.type, $.indexed_type)), ">"),
      ),

    // `T['key']`, only among generic arguments: elsewhere a `[` after a type starts a description.
    indexed_type: ($) => seq($.type, "[", $.type, "]"),

    variadic_type: ($) => seq($.type, token.immediate("...")),

    intersection_type: ($) => prec.right(seq($.type, "&", $.type)),

    array_type: ($) => choice(seq($.type, "[", token.immediate("]"))),

    table_type: ($) => seq("table", "<", field("key", $.type), optional(seq(",", field("value", $.type))), ">"),

    table_literal_type: ($) =>
      seq(
        "{",
        commaSep(
          seq(
            field("field", choice(seq($.identifier), seq("[", choice($.type, $.number), "]"))),
            optional("?"),
            ":",
            $.type,
          ),
        ),
        "}",
      ),

    // A table whose fields are on the following comment lines. Only where nothing may follow on the line: a comment
    // valid after `{` would make the lexer take the space after `{` into the first field name.
    _open_table: ($) => alias("{", $.table_literal_type),
    _open_intersection: ($) => seq($.type, "&", $._open_table),

    union_type: ($) => prec.right(seq($.type, "|", $.type)),

    parenthesized_type: ($) => seq("(", choice($.type, $._spread), ")"),
    // `...T`, the rest of a list.
    _spread: ($) => prec.right(seq("...", optional($.type))),

    tuple_type: ($) =>
      choice(seq("(", commaSep2(choice($.type, $._spread)), ")"), seq("[", commaSep(choice($.type, $._spread)), "]")),

    function_type: ($) =>
      prec.right(
        seq(
          // `async[f]` is async when the function passed as `f` is.
          optional(seq("async", optional(seq(token.immediate("["), $.identifier, "]")))),
          choice("fun", "function"),
          optional(seq("<", commaSep1($._type_parameter), ">")),
          "(",
          commaSep($._function_argument),
          ")",
          optional(
            seq(optional(seq(":", field("name", $.identifier))), ":", commaSep1(prec.right($._function_result))),
          ),
        ),
      ),

    _type_parameter: ($) =>
      seq(
        optional("..."),
        $.identifier,
        optional(token.immediate("...")),
        optional(seq(":", field("parent_type", $.type))),
      ),

    _function_argument: ($) =>
      choice($.parameter, $.type, seq("...", optional($.type)), seq($.modifier, "..."), seq("self", optional("?"))),

    _function_result: ($) => prec.right(choice($.type, seq("...", optional($.type)))),

    parameter: ($) =>
      seq(
        optional($.modifier),
        choice(seq(choice($.identifier, alias($._keyword_parameter_name, $.identifier), "self"), optional("?")), "..."),
        ":",
        $.type,
      ),

    // A parameter of a function type may be named like a builtin type, as in `fun(table: T)`.
    _keyword_parameter_name: (_) =>
      choice("any", "async", "boolean", "function", "nil", "number", "string", "table", "userdata"),

    member_type: ($) => seq($.type, choice(token.immediate("#"), "."), $.identifier),

    optional_type: ($) => seq($.type, "?"),

    literal_type: (_) => choice(seq('"', /[^"]*/, '"'), seq("'", /[^']*/, "'")),

    custom_type: ($) => seq("`", $.identifier, "`"),

    builtin_type: (_) =>
      prec.right(
        choice("any", "boolean", "function", "CFunction", "nil", "number", "string", "table", "userdata", "void"),
      ),

    string: (_) => token(choice(seq('"', /[^"]*/, '"'), seq("'", /[^']*/, "'"))),

    number: (_) => /\d+/,

    numeric_literal_type: (_) => /-?\d+(\.\d+)?/,

    positional_field: ($) => seq("[", $.number, "]"),

    indexed_field: ($) => seq("[", choice($.identifier, $.string), "]"),

    identifier: (_) => /[a-zA-Z_][a-zA-Z0-9_]*/,

    diagnostic_identifier: (_) => /[a-zA-Z_][a-zA-Z0-9_-]*/,
  },
});

/**
 * Creates a rule to optionally match one or more of the rules separated by a comma
 *
 * @param {Rule} rule
 *
 * @return {ChoiceRule}
 *
 */
function commaSep(rule) {
  return optional(commaSep1(rule));
}

/**
 * Creates a rule to match one or more of the rules separated by a comma
 *
 * @param {Rule} rule
 *
 * @return {SeqRule}
 *
 */
function commaSep1(rule) {
  return seq(rule, repeat(seq(",", rule)));
}

// commaSep2

/**
 * Creates a rule to match two or more of the rules separated by a comma
 *
 * @param {Rule} rule
 *
 * @return {SeqRule}
 */
function commaSep2(rule) {
  return seq(rule, seq(",", rule), repeat(seq(",", rule)));
}
