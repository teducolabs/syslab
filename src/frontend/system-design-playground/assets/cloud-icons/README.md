# Official cloud architecture icons

One SVG per catalog entry, named after the component id in `src/shared/catalog/components.json`.
`catalog/cloudIcons.ts` picks them up automatically: add a file named `<component-id>.svg` to give an entry an icon.

| Prefix | Source | Version |
| --- | --- | --- |
| `aws-*` | [AWS Architecture Icons](https://aws.amazon.com/architecture/icons/) (Architecture-Service-Icons, 32px set) | 2026-07-31 package |
| `azure-*`, `microsoft-sql-server` | [Azure Architecture Icons](https://learn.microsoft.com/en-us/azure/architecture/icons/) | Azure_Public_Service_Icons V25 |

## Terms

- AWS: "We allow customers and partners to use these toolkits and assets to create architecture diagrams."
- Microsoft: "Microsoft permits the use of these icons in architectural diagrams, training materials, or documentation.
  You can copy, distribute, and display the icons only for the permitted use unless granted explicit permission by Microsoft."

Use them only to represent the service in a diagram. Do not crop, recolor, flip, rotate or distort them.
The files are kept exactly as shipped in the vendor packages.

Notes: `aws-alb` and `aws-nlb` use the Elastic Load Balancing service icon, `aws-rds-proxy` uses the Amazon RDS icon,
`azure-blob-storage` uses Storage Accounts, `azure-ai-search` uses Cognitive Search (its former name).
Microsoft Entra ID has no plain service icon in the package, so `azure-entra-id` keeps the generic icon.
