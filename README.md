# Frequency Hopping Simulator

**Visualize frequency hopping in wireless communications.**

An interactive student project for exploring how simulated phones move between frequency bands over time.

> [!WARNING]
> This repository is archived and is no longer actively maintained.

<a href="https://tanguy-bonandrini.fr/simulator/">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://tanguylegazon.github.io/assets/fh-simulator/readme/preview-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="https://tanguylegazon.github.io/assets/fh-simulator/readme/preview.png">
  <img alt="Open the Frequency Hopping Simulator — desktop preview" src="https://tanguylegazon.github.io/assets/fh-simulator/readme/preview.png">
</picture>
</a>

## Features

- Configurable number of phones and frequency bands.
- Adjustable hopping sequence number (HSN) and simulation speed.
- Live frequency chart and visualization of phones around an antenna.
- Start and pause the simulation at any time.

## Usage

Use a desktop browser at least 1100 px wide. The controls adjust the simulation parameters; press Space or select Play/Pause to start or stop it.

> [!NOTE]
> This is a simplified educational model, not an implementation of the GSM frequency hopping algorithm. HSN 0 cycles through the bands; other values use a deterministic shuffle. Distinct bands are assigned when enough are available.

## Development

No build step is required. Clone the repository and serve the static site locally:

```sh
git clone https://github.com/tanguylegazon/fh-simulator.git
cd fh-simulator
python3 -m http.server --bind 127.0.0.1 8000
```

Open [http://127.0.0.1:8000](http://127.0.0.1:8000) in your browser.

Run the simulation and vendored dependency tests with Node.js 24:

```sh
node --test
```

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.

Third-party materials are subject to their respective licenses. See [THIRD-PARTY-LICENSES.md](THIRD-PARTY-LICENSES.md) for details.
