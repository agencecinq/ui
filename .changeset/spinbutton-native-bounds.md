---
"@agencecinq/spinbutton": major
---

The markup is the only state of the spinbutton. On `input type="number"`, it reads the native `min`, `max` and `step`, which the browser exposes to assistive technologies and its stepper arrows obey, so the native arrows no longer go past the bounds before the value is clamped back. See the migration in the README.

- On a number input, use `min` and `max` instead of `aria-valuemin` and `aria-valuemax`, drop `aria-valuenow`, and move `data-step` from the host to `step` on the input. The component no longer writes `aria-valuenow` there.
- `input type="text"` with `role="spinbutton"` still reads `aria-valuemin`, `aria-valuemax` and `data-step`, and the component still writes `aria-valuenow`.
- `value` and `options` are read-only getters over the markup.
- The keys step from the number in the input, even before it is committed.
- The component no longer writes the `value` attribute, so a form reset restores the initial value. It listens to the reset and updates the buttons, `aria-valuenow` and `aria-valuetext` to match.
- `aria-invalid` no longer stays on a value clamped back between the bounds. A number input reports its own validity while the user types. On a text input, the component sets `aria-invalid="true"` while the text is not a number or is out of the bounds, and removes it on commit.
- The docs add two vertical layouts, stacked and stepper.
