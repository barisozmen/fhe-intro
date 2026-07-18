# FHE Canon — design direction

## Subject, audience, job

- **Subject:** the history and working ideas of homomorphic encryption
- **Audience:** technically curious builders who understand ordinary encryption but have not yet built an HE circuit
- **Single job:** make the evolution from one-operation homomorphisms to production encrypted computation understandable in one scroll

## Visual thesis

The page is a cryptographic instrument panel printed on polarized glass. Mathematical publishing supplies the typography; laboratory instruments supply the controls; a continuous signal line supplies the historical spine.

This is deliberately separate from the celestial language of Deep Learning Canon. FHE is not a sky of ideas. It is a machine fighting a noise budget.

## Tokens

| Token | Value | Role |
| --- | --- | --- |
| Polar glass | `#eaf0f4` | page substrate |
| Cold white | `#f8fbfc` | elevated reading surfaces |
| Carbon | `#101822` | primary text |
| Cipher blue | `#1f5eff` | ciphertext and active state |
| Lattice violet | `#6e4bdb` | lattice-family schemes |
| Noise amber | `#e79329` | noise consumption and caution |
| Decrypt teal | `#078f83` | successful reveal and refresh |

Typography:

- **Display/math:** STIX Two Text Variable — the page should feel at home beside a cryptography paper
- **Body/interface:** IBM Plex Sans Variable — precise, engineered, quiet
- **Data:** IBM Plex Mono — years, parameters, ciphertext fragments, labels

## Layout

Desktop:

```text
┌──────────────── sticky index ────────────────┐
│ thesis + equation     encrypted arithmetic   │
├──────────────── continuous signal line ──────┤
│ history narrative     timeline instrument    │
├──────────────────────────────────────────────┤
│ scheme genealogy (wide)                      │
├──────────────────────────────────────────────┤
│ capability matrix     noise-budget lab       │
├──────────────────────────────────────────────┤
│ math stack            production systems     │
├──────────────────────────────────────────────┤
│ reading paths + primary sources              │
└──────────────────────────────────────────────┘
```

Mobile becomes a single reading column. Graphs become horizontally scrollable instruments, tables become scheme cards, and every visualization retains a prose fallback.

## Signature

The memorable element is the **noise line**. It begins as a fine ciphertext signal, thickens after multiplications, clips near failure, and becomes thin again when the reader bootstraps. The same visual grammar appears in the historical timeline and the interactive lab.

## Motion

- One orchestrated hero sequence: plaintext seals, the server computes, the result returns still sealed
- Timeline and graph reveal only as they enter the viewport
- Noise responds immediately to operations; bootstrapping produces the only pronounced motion
- `prefers-reduced-motion` removes all transitions and reveals content immediately

## Self-critique

The first direction drifted toward the common dark-crypto palette. That would turn the subject into generic cyberpunk. Polarized glass, mathematical type, and visible instrument marks are more specific: they expose the machinery instead of hiding it in darkness.
