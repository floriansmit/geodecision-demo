# GeoDecision — Horizon Europe proposal demonstrator

**[Launch GeoDecision](https://floriansmit.github.io/geodecision-demo/)**

This interactive prototype was developed specifically to visualize the GeoDecision concept proposed for a Horizon Europe geothermal research and innovation call. It is intended to complement the written proposal and allow evaluators to explore the envisioned decision-support workflow hands-on. It is not a finished project deliverable or a validated product.

GeoDecision is an interactive geothermal decision-support and optimization prototype. Explore how subsurface geology, engineering design, energy demand, economics and uncertainty affect geothermal development opportunities.

## Explore

- Hydrothermal doublets, enhanced geothermal systems (EGS), advanced closed-loop systems (AGS) and monowells.
- Synthetic geological realizations, reservoir horizons, maps and geological sections.
- Heating, cooling and electricity scenarios.
- Well architectures, drilling and completion assumptions, project and equity cash flow, NPV and comparative cost metrics.
- Candidate screening, Pareto comparisons, preference weights and regional development programmes.

## Getting started

Open the live application, select an energy objective, adjust Scenario controls and select **Run model**. Explore the geological, engineering, economics, uncertainty and optimization tabs. In regional programme mode, run the scenario before building a programme.

Calculations execute locally in a browser worker using Python, NumPy and Pandas through Pyodide. No installation or dedicated calculation server is needed. The first visit downloads the runtime and dependencies. Mobile performance depends on device capacity.

## Scientific scope

The demo uses synthetic geology, demand and constraints, and illustrative reduced-order engineering and economic calculations. It is not a calibrated site model, validated engineering design, resource estimate, financial recommendation or permitting assessment. The tested packaged engine reproduces the native engine for selected synthetic scenarios; this verifies implementation parity, not predictive accuracy.

## Distribution

This repository contains the packaged web demo only, including compiled Python bytecode, minified browser assets and synthetic datasets. It does not contain the complete development source or history. Bytecode is not a security boundary. Pyodide and its numerical dependencies have their own licenses.

GeoDecision Community distribution: see [LICENSE](LICENSE) for Apache-2.0 terms. Developed by Green Growth Scientific. 
