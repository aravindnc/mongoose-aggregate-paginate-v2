# Changelog

## v1.1.6

[2026-12-31]

- Fixed pipeline stage order when using `$facet` without prepagination so `$match` runs in order after field-adding stages (e.g. `$lookup`, `$addFields`, `$project`, `$group`) and `totalDocs` is counted after stages like `$group`, `$unwind`, and `$limit` (#78, fixes #77).

## v1.1.5

[2026-08-03]

- Fixed `$lookup` operator and other field-adding aggregation stages not working correctly when used without prepagination (#73).
- Optimized document counting by using only pre-placeholder stages for count pipeline when `PREPAGINATION_PLACEHOLDER` is set (#75).

## v1.1.4

[2025-02-17]

- Optimizes the aggregation pipeline generated while using facet by moving the shared pipeline stages above the facet stage which were earlier duplicated

## v1.1.3

[2025-01-23]

- Added prepaginate string support for TypeScript

## v1.1.2

[2024-07-23]

- Fix for #63, #60

## v1.1.1

[2024-07-05]

- Added match stage before facet to improve performance.

## v1.1.0

[2024-06-24]

- Added Support for prepagination.
- Added TS Files.
