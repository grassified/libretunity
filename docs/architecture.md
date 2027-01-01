# Libretunity · Mimari / Architecture

## Türkçe

Kurgusal derlemede veri aşağıdaki yönde akar. Oklar veri aktarımını gösterir. Özel öneriler bu yolun dışındadır. [Kararlar](tr/explanation/decisions.md) · [Sözleşmeler](tr/reference/contracts.md)

```mermaid
flowchart LR
  YAML --> Ajv --> verifyDemo --> JSON
  verifyDemo --> index --> Astro
  Astro --> TR
  Astro --> EN
  Theme --> tokens --> Astro
```

## English

Data flows along the arrows in the synthetic build. Private intake stays outside this path. [Decisions](en/explanation/decisions.md) · [Contracts](en/reference/contracts.md)

```mermaid
flowchart LR
  YAML --> Ajv --> verifyDemo --> JSON
  verifyDemo --> index --> Astro
  Astro --> TR
  Astro --> EN
  Theme --> tokens --> Astro
```
