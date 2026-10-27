# Testing Policy

Add focused unit tests for financial calculations, backup validation,
canonicalization, SHA-256 integrity, migrations, import/export, and browser
working-copy storage. Use synthetic fixtures only; never place a person's
actual `.c12f` backup in the repository.

Add component or end-to-end coverage only for user flows where a visual action
could cause data loss, such as import replacement, reset, and export. Static
layout changes do not need tests by default, but must remain accessible.
