# HUNT Framework

> [English version](README.md)

Navegador interactivo de recursos para **Threat Hunting** — 259+ recursos organizados en un árbol colapsable, inspirado en [OSINT Framework](https://github.com/lockfale/osint-framework).

Haz clic en los nodos para expandir categorías. Los nodos hoja abren el recurso en una nueva pestaña.

## Sitio en vivo

**https://osnolanarf.github.io/huntframework/**

---

## Categorías

| # | Categoría | Subcategorías |
|---|-----------|---------------|
| 1 | **Frameworks & Methods** | Playbooks, Threat Modeling, Detection Engineering, Adversary Simulation |
| 2 | **MITRE ATT&CK** | Tactics & Techniques, APT Groups, Sigma / Detection |
| 3 | **Threat Intelligence** | IOC Search, Threat Feeds, Research Feeds, Threat Maps, Sharing Platforms, Phishing Analysis, Annual Reports |
| 4 | **Log Sources & Telemetry** | Windows Events, Sysmon / Logging Config, Cloud Logs |
| 5 | **Query Languages** | Splunk, CrowdStrike / LogScale, KQL / Microsoft Defender |
| 6 | **Network Analysis** | Packet Analysis |
| 7 | **Endpoint Analysis** | Memory & Forensics, Process Analysis, EDR / Live Response, Linux Hunting, AD / Identity, Credential & Hash Cracking |
| 8 | **Pivoting & Recon** | IP & Domain, Attack Surface Intel, Breach & Leak Intelligence |
| 9 | **Malware Analysis** | Static Analysis, Sandboxes, Samples, Hash Lookup |
| 10 | **Vulnerability Research** | CVE / NVD, Exploits |
| 11 | **Tools & Platforms** | SIEM / SOAR, Attacker Tradecraft |
| 12 | **Training & Learning** | Labs & Practice, Datasets, Communities |

---

## Leyenda

| Tag | Significado |
|-----|-------------|
| `(T)` | Herramienta local — requiere instalación |
| `(F)` | Free / open source |
| `(R)` | Registro requerido |
| `(C)` | Comercial / freemium |

---

## Añadir recursos

Edita `data/hunt.json`. Esquemas de nodo:

```json
{ "name": "Herramienta (F)", "type": "url", "url": "https://...", "description": "Descripción breve" }
```

```json
{ "name": "Categoría", "type": "folder", "children": [] }
```

---

## Stack técnico

- [D3.js v3](https://d3js.org/) — árbol SVG interactivo y colapsable
- HTML / CSS / JS puro — sin frameworks, sin build tools
- [Hack font](https://sourcefoundry.org/hack/) vía jsDelivr CDN
- [GitHub Pages](https://pages.github.com/) — hosting estático gratuito

---

## Licencia

MIT
