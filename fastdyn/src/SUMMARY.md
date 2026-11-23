# Trebuchet: end-to-end firmware and translation optimization

Trebuchet compares firmware optimization, execution through FastDyn, persistence of native translations, and offline cache optimization in one measured pipeline. It is in [FastDyn main at `5f2ed3359486`](https://github.com/boardrunner2049/FastDyn/tree/5f2ed3359486c83cf1767c4bd308af2dd3595d21); its QEMU submodule is pinned to [`957530a637cf`](https://github.com/boardrunner2049/qemu/tree/957530a637cf5e4ca38df4f7aec3f967031bd0e5) and its standalone FirmBOLT submodule to [`6f7a533741b8`](https://github.com/boardrunner2049/firmbolt/tree/6f7a533741b8ec21a1460b20b6fa3faf73bf0e07). A newer upstream submodule HEAD is **not** equivalent to the checked-in gitlink.

```mermaid
flowchart LR
    A["Unoptimized firmware"] --> B["FirmBOLT guest rewrite"]
    B --> C["FastDyn / QEMU"]
    C --> D["Ordinary warm SuperCache"]
    D --> E["scopt selected host cache"]
    E --> F["Checked paired evaluation"]
```

## Five comparison arms

| Arm | Guest image | Emulator | Cached native code |
| --- | --- | --- | --- |
| `stock-O0` | Original `-O0` | Stock QEMU | None |
| `fd-O0` | Original `-O0` | FastDyn | None |
| `fd-fb` | FirmBOLT output | FastDyn | None |
| `fd-fb-warm` | FirmBOLT output | FastDyn | Ordinary warm |
| `fd-fb-scopt` | FirmBOLT output | FastDyn | Selected scopt candidate, or warm fallback |

Stock QEMU with the optimized guest and FastDyn with the unoptimized guest plus warm cache are additional controls. The driver measures guest-window and whole-process elapsed time separately, checks results from every arm, and rejects an incomplete or invalid campaign instead of dropping failures. Training profiles, held-out cache selection, and final scoring use distinct input sets.

## Reproduce the controlled FreeRTOS dataset

The in-tree dataset is **five designed workloads built on FreeRTOS**, not five independent production firmware applications: `compute` (packet processing), `fwbench` (protocol and queues), `kernbench` (kernel services), `libbench` (C-library operations), and `algobench` (compute kernels). All run as `-O0` Cortex-M3 MPS2 guests with three training, three held-out and three final inputs each.

The host must be x86-64 Ubuntu, permit `setarch x86_64 -R`, and provide stock `qemu-system-arm`, an Arm GNU toolchain, and the pinned QEMU/FirmBOLT build dependencies. Run from the FastDyn source root:

```bash
git checkout --detach 5f2ed3359486c83cf1767c4bd308af2dd3595d21
git submodule update --init third_party/common/qemu third_party/firmbolt
source ./setup.sh --build-qemu --qemu-root third_party/common/qemu
python3.12 -m venv scopt-env
scopt-env/bin/pip install -e 'tools/scopt[test]'
export PATH="$PWD/scopt-env/bin:$PATH"

# Build the pinned standalone FirmBOLT llvm-bolt using its README first.
export TREBUCHET_WORK="$HOME/trebuchet-work"
tools/trebuchet/trebuchet.sh fixture dataset
```

The commands above **do not build llvm-bolt**. Follow the [standalone FirmBOLT source](https://github.com/boardrunner2049/firmbolt/tree/6f7a533741b8ec21a1460b20b6fa3faf73bf0e07) to build and qualify it before running Trebuchet. The driver defaults to `third_party/firmbolt/third_party/preflight/llvm-build/bin/llvm-bolt`, overridable with `FIRMBOLT_BOLT`. It fetches pinned FreeRTOS inputs and generates a separate work directory. Choose `TREBUCHET_CPUS` only for CPUs genuinely available for isolated measurements.

To run just the protocol category:

```bash
TREBUCHET_WORKLOAD=fwbench tools/trebuchet/trebuchet.sh fixture all
```

The stages build the `-O0` firmware, profile FirmBOLT on training inputs, generate an ELF and fresh FastDyn configuration, capture/import/profile warm translations, build candidate host caches, select and confirm them on held-out inputs, and score final inputs. Read the [driver](https://github.com/boardrunner2049/FastDyn/blob/5f2ed3359486c83cf1767c4bd308af2dd3595d21/tools/trebuchet/trebuchet.sh) and [full setup](https://github.com/boardrunner2049/FastDyn/blob/5f2ed3359486c83cf1767c4bd308af2dd3595d21/tools/trebuchet/README.md). These commands were inspected for this book, **not executed**.

## Source-reported measurements

The [22 November dataset record](https://github.com/boardrunner2049/FastDyn/blob/5f2ed3359486c83cf1767c4bd308af2dd3595d21/tools/trebuchet/README.md) reports **840 checked timed launches**, 24 scored blocks per category. Geometric-mean guest-window speedups: FirmBOLT vs FastDyn `-O0`, **1.217×**; warm-cache step, **1.032×**; selected scopt step, **1.092×**; full pipeline vs unoptimized FastDyn, **1.373×**; full pipeline vs stock QEMU, **1.106×**. These are controlled FreeRTOS dataset results, not a claim for arbitrary firmware.

Whole-process geometric means differ: **1.295×** against unoptimized FastDyn but **0.913× against stock QEMU** (a slowdown). `kernbench` falls back to ordinary warm caching when no scopt candidate passes confirmation. Some categories regress against stock QEMU even when the guest window improves. Do not treat guest-only speedups as host-process performance.

## Separate real-firmware PX4 experiment

A [PX4 FMUv6C v1.17.0 mission campaign](https://github.com/boardrunner2049/FastDyn/tree/5f2ed3359486c83cf1767c4bd308af2dd3595d21/tools/trebuchet/experiments/px4_memset_layout) exercises the actual ARM/NuttX firmware, FMI3 plant, mission upload, flight and landing. Its scoped guest-side FirmBOLT `memset` relocation/reordering experiment passed **12 scored missions** but measured **0.973×** median speedup (slower), bootstrap 95% interval **0.958–1.017×**. A broader rewrite was rejected by PC-relative-reference and flash-layout gates.

The host optimization is **not yet a valid timing result**. After fixing profile-phase admission, its PX4 layout passes produced nonidentity artifacts with changed units and passed static V1–V8 checks. The preserved warm replays nevertheless appended **7,280** and **7,537** translations. Without independently sealed zero-append replay, there is no defensible PX4 host or combined speedup. See the [negative-result record](https://github.com/boardrunner2049/FastDyn/blob/5f2ed3359486c83cf1767c4bd308af2dd3595d21/tools/trebuchet/experiments/px4_memset_layout/RESULTS.md) and [continuation evidence](https://github.com/boardrunner2049/FastDyn/blob/5f2ed3359486c83cf1767c4bd308af2dd3595d21/tools/trebuchet/experiments/px4_memset_layout/HOST-CONTINUATION.md). The scoped `memset` placement policy should remain disabled.

## Candidate recipes and current limits

Main includes [parameterized candidate recipes](https://github.com/boardrunner2049/FastDyn/blob/5f2ed3359486c83cf1767c4bd308af2dd3595d21/tools/trebuchet/lib/candidates.md) that allow variants of the same stage to have distinct pass parameters, identities and output snapshots. They can compose eligible native, SFB and B3 stages. Declaring a candidate is not proof that it is correct or faster; freeze the application, incumbent, useful work and measurement budget before comparing it.

An [optional QEMU direct-slot index overlay](https://github.com/boardrunner2049/FastDyn/blob/5f2ed3359486c83cf1767c4bd308af2dd3595d21/tools/scopt/docs/direct-slot-index.md) avoids linear scans of links while retaining runtime arm/invalidation checks. Its focused tests do not establish real-application performance. The source-reported PX4 profile-phase correction likewise establishes pass activation, not a sealed runtime improvement.

## Source guide

- [Trebuchet implementation and tests](https://github.com/boardrunner2049/FastDyn/tree/5f2ed3359486c83cf1767c4bd308af2dd3595d21/tools/trebuchet)
- [Current scopt README and prerequisites](https://github.com/boardrunner2049/FastDyn/blob/5f2ed3359486c83cf1767c4bd308af2dd3595d21/tools/scopt/README.md)
- [Current QEMU binding documentation](https://github.com/boardrunner2049/FastDyn/blob/5f2ed3359486c83cf1767c4bd308af2dd3595d21/tools/scopt/docs/qemu.md)
