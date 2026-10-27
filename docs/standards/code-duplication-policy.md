# Code Duplication Policy

Keep duplicated source below 5% according to `jscpd`, using a 50-token minimum
match. Run the duplication check before closing any task that adds or changes
screens, components, or domain logic.

Do not introduce clones of 12 or more lines. Reuse a focused component, helper,
or hook when repetition is real; do not create a generic abstraction for a
single use. Test fixtures may repeat when extraction would make them harder to
read, but use a factory after the third similar fixture.

The first web implementation may port a necessary mobile domain module to
preserve `.c12f` compatibility. Record the source module and cover it with
cross-product conformance tests instead of casually maintaining divergent
copies.
