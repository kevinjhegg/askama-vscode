<!-- SYNTAX TEST "text.html.markdown" "Askama and htmx in a Markdown file's html code blocks, and not in its prose"
Prose with {{ name }} and {% if x %} stays plain.
<!--       ^^ - punctuation.section.embedded.begin.askama
<!--          ^^^^ - variable.other.askama
<!--                         ^^ - keyword.control.askama

```html
    {% extends "base.html" %}
<!--   ^^^^^^^ keyword.control.askama
<div class="{{ actions::button("filled") }}">{{ row.name }}</div>
<!--           ^^^^^^^ entity.name.namespace.askama
<!--                                         ^^ punctuation.section.embedded.begin.askama
<!--                                                ^^^^ variable.other.property.askama
<button hx-delete="/units/{{ row.id }}" hx-target="#grid">
<!--    ^^^^^^^^^ entity.name.type.htmx
<!--                         ^^^ variable.other.askama
<!--                                    ^^^^^^^^^ entity.name.type.htmx
    {# a comment #}
<!--^^ comment.block.askama
```

After the fence, {{ name }} is plain again.
<!--             ^^ - punctuation.section.embedded.begin.askama

```rust
let s = "{{ not_askama }}";
<!--        ^^^^^^^^^^ - variable.other.askama
```
