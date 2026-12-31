# Comedy Podcast Localization Delivery (`v13h_prod`)

- `delivery/`: 7 full-episode Chinese localized masters (`48 kHz, 128 kbps`, total `299.11 min / 287.08 MB`).
  - Note: Original source bundle (`comedy_intern_share`) contains **7** core shows (`C1, C2, C3, C4, C6, C7, C8`); **`C5` does not exist** in the source dataset.
  - Pipeline: `v1u13b` (`VoxCPM2` dual-ref locked, `CFG=3.0, STEPS=10, 48kHz`) + lively `Qwen3-TTS` x-vector Chinese guides + `0.95x` pace tweak (`atempo=0.99-1.03`) + light de-muddy EQ (`75Hz HPF, 220Hz -2dB, 3kHz +1.2dB`) + Whisper-verified pure non-verbal `Fish S2 Pro` laugh bursts (zero prose) + episode-matched BGM (`C2` uses `smartless_theme.mp3`; `C1`/`C3`/`C7` use clean intro/transition music slots; `C4`/`C6`/`C8` kept clean dry to avoid leaking foreign speech/laughter).
- `delivery/audits/`: per-episode `audit.json` + `STATUS.json`.
- `audition/`: 7 untruncated preview clips (`0:00-2:30`, `48 kHz, 96 kbps`).
