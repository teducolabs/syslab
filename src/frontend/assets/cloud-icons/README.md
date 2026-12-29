# Official cloud architecture icons

One SVG per catalog entry, named after the component id in `src/shared/catalog/components.json`.
`catalog/cloudIcons.ts` picks them up automatically: add a file named `<component-id>.svg` to give an entry an icon.

| Prefix | Source | Version |
| --- | --- | --- |
| `aws-*` | [AWS Architecture Icons](https://aws.amazon.com/architecture/icons/) (Architecture-Service-Icons, 32px set) | 2026-07-31 package |
| `azure-*`, `microsoft-sql-server` | [Azure Architecture Icons](https://learn.microsoft.com/en-us/azure/architecture/icons/) | Azure_Public_Service_Icons V25 |
| `azure-entra-id` | [Microsoft Entra architecture icons](https://learn.microsoft.com/en-us/entra/architecture/architecture-icons), color icon | October 2023 package |
| `gcp-*` | [Google Cloud icons](https://cloud.google.com/icons): core product icons, else the legacy per-product set | downloaded 2026-12-29 |

## Terms

- AWS: "We allow customers and partners to use these toolkits and assets to create architecture diagrams."
- Microsoft: "Microsoft permits the use of these icons in architectural diagrams, training materials, or documentation.
  You can copy, distribute, and display the icons only for the permitted use unless granted explicit permission by Microsoft."
- Google Cloud: published for use in architecture diagrams.

Use them only to represent the service in a diagram. Do not crop, recolor, flip, rotate or distort them.
The files are kept exactly as shipped in the vendor packages.

Notes: `aws-alb` and `aws-nlb` use the Elastic Load Balancing service icon, `aws-rds-proxy` uses the Amazon RDS icon,
`azure-blob-storage` uses Storage Accounts, `azure-ai-search` uses Cognitive Search (its former name).
`aws-internet-gateway` and `aws-nat-gateway` come from the Resource-Icons 48px set of the same package.
`gcp-managed-instance-groups` uses the Compute Engine icon. Firebase products use the Firebase logo in `assets/brand-logos`.
