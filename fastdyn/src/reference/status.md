# Capability status

This book records the source revision behind each explanation. Historical core chapters retain the FastDyn baseline `f9666d7f518c373e89831d8e14a6371a27fe6436`; the JIT patcher and manual inline lab use `5b8bf3ddb01d63a4d5f86701d358e390a950cb9c`. Automatic MMIO, current vCPU hot paths, and secondary execution remain pinned to `e44dca2edbc3b32cb1f2a48d3d0be203bd9b5576`. The latest FastDyn main revision reviewed for this edition is `3a09fe31e3ff9c64a6d7c2ab50b4c0019ee8c78b` (21 November 2026), whose documentation-facing changes are the Trebuchet evaluation framework and integration of FirmBOLT and scopt into main. Tempo remains separately reviewed at `771b99650004fcbf3ab216970cf8fd9fae91aa6c`.

## Current optimization status

| Capability | Status and scope | Guide |
| --- | --- | --- |
| FirmBOLT firmware optimization | Present in main by `3a09fe3`; historical detailed design/evidence remains pinned to the earlier `firmbolt` snapshot `b14f14c` | [FirmBOLT](../advanced/firmbolt.md) |
| Supercache optimizer / scopt | Present in main by `3a09fe3`; historical detailed optimizer chapter remains pinned to `124699d` and matching QEMU `934890e` | [Supercache optimizer](../advanced/supercache-optimizer.md) |
| Trebuchet evaluation | Main `3a09fe3`: stock-QEMU, FirmBOLT, FastDyn, SuperCache, and scopt arms with preflight validation, workload-aware measurement, reports, and artifact checks | [Trebuchet](../advanced/trebuchet.md) |
| Real PX4 evidence | Main `3a09fe3`: a scoped FirmBOLT rewrite of PX4 v1.17.0 changes 8 bytes and is about 3.9% slower in the recorded trial; SuperCache/host arms remain unmeasured until the pinned runtime is built | [Trebuchet](../advanced/trebuchet.md) |

## Other main-branch capabilities

The previously documented runtime capabilities remain available at their chapter-level pins: configurable firmware execution, virtuals/modifiers, manual and automatic MMIO paths, saved-PC MMIO, constant-PC chaining, host analysis, runtime plugins, RTOS introspection, tracing, ObjectSan, C peripheral models, hardware/replay, FMI physics, flight-controller profiles, world integration, campaigns, co-simulation control, fuzzing, and profiling. See the relevant chapters for their exact revisions and evidence boundaries.

## Separately pinned components

| Snapshot | What it adds | Evidence boundary |
| --- | --- | --- |
| INAV: `3910be12b82443efe8abb75ef89aa02f5ef047f4` | MATEKF405 firmware adaptation, FMU bridge, receiver input, and smoke tests | Still a branch preview at this review; short functional/flight checks, not blanket mission qualification |
| PX4: `0e13b73986a66270a6d8452b2c0147af7b874d29` | FMUv6C profiles across five release lines, version sweep, and cache-management work | Still a branch preview at this review; version-specific validation levels |
| Supercache optimizer: `124699db203aae581735b4bdfb82e9b949332405` | Historical detailed snapshot for offline optimization and checked host inlining | Main now contains scopt, but this pin remains the evidence base for the detailed chapter |
| FirmBOLT: `b14f14cb4992d28d56cda5e73685a5f7c432c5cf` | Historical detailed Cortex-M/Thumb BOLT implementation and qualification | Main now contains FirmBOLT, but this pin remains the evidence base for the detailed chapter |
| Tempo: `771b99650004fcbf3ab216970cf8fd9fae91aa6c` | Native scheduler, federation compiler, typed routing, tracing, Python/TOML control | Separate repository |

## Read a result at its actual boundary

A boot smoke test, a sensor/motor check, an autonomous mission, a binary rewrite, and a performance measurement establish different things. Trebuchet's dataset evidence and PX4 evidence are deliberately reported separately: the PX4 record currently establishes a scoped rewrite and a measured regression, not a speedup.

## Source guide

- [Latest reviewed FastDyn main](https://github.com/boardrunner2049/FastDyn/tree/3a09fe31e3ff9c64a6d7c2ab50b4c0019ee8c78b)
- [Trebuchet implementation](https://github.com/boardrunner2049/FastDyn/tree/3a09fe31e3ff9c64a6d7c2ab50b4c0019ee8c78b/tools/trebuchet)
- [Trebuchet real-firmware record](https://github.com/boardrunner2049/FastDyn/blob/3a09fe31e3ff9c64a6d7c2ab50b4c0019ee8c78b/tools/trebuchet/docs/real_firmware_results.md)
- [Historical core snapshot](https://github.com/boardrunner2049/FastDyn/tree/f9666d7f518c373e89831d8e14a6371a27fe6436)
- [Automatic-MMIO and hot-path snapshot](https://github.com/boardrunner2049/FastDyn/tree/e44dca2edbc3b32cb1f2a48d3d0be203bd9b5576)
- [Detailed scopt evidence snapshot](https://github.com/boardrunner2049/FastDyn/tree/124699db203aae581735b4bdfb82e9b949332405/tools/scopt)
- [Detailed FirmBOLT evidence snapshot](https://github.com/boardrunner2049/FastDyn/tree/b14f14cb4992d28d56cda5e73685a5f7c432c5cf)
