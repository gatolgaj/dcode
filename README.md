# D.Code Studio

> **Deloitte’s AI-native engineering workspace.** Deliver production software faster with a human-guided agent that understands enterprise guardrails—and don’t forget, the dot is green. 🟢

---

<p align="center">
  <a href="https://deloitte.com/dcode">Website</a> •
  <a href="https://marketplace.visualstudio.com/items?itemName=dcode.D-Code">VS Code Marketplace</a> •
  <a href="https://deloitte.com/dcode/updates">Product Updates</a> •
  <a href="https://deloitte.com/dcode/community">Community</a>
</p>

---

## Why D.Code

- **Enterprise-ready from day one** – Built for Deloitte teams with integrated compliance, audit logging, and permission-aware automation.
- **Batteries included** – Access 400+ frontier and open-source models (Gemini 2.5 Pro, Claude 4, GPT-5, DeepSeek, and more) via a managed routing layer—no API key juggling required.
- **Human-in-the-loop by design** – Modes for blueprinting, implementation, and debugging keep consultants in control while the agent accelerates delivery.
- **Ecosystem extensibility** – Plug into the D.Code Marketplace, custom prompts, Envoy AI Gateway routing, and internal knowledge connectors.
- **Open foundations** – Forked from Roo Code and Cline, modernised for Deloitte’s standards, and continuously improved with proprietary enhancements.

## Highlights

| Feature                      | Deloitte Advantage                                                                                                       |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| **Green Dot Mode Selector**  | Visual mode switcher (Architect, Builder, Resolver, Custom) uses the signature green dot for instant context.            |
| **Envoy AI Gateway tooling** | `scripts/install-envoy-ai-gateway.sh` provisions a compliant OpenAI-compatible gateway inside your Kubernetes footprint. |
| **Secure automations**       | Terminal, browser, and Git access with per-action consent, SOC-ready logging, and policy enforcement.                    |
| **Marketplace refresh**      | Curated MCP servers for Deloitte use cases—finance, risk, sustainability, and more.                                      |

## Quick Start

1. **Install D.Code Studio**

    - Find the extension on the [VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=dcode.D-Code), or run `code --install-extension dcode.D-Code`.

2. **Authenticate with Deloitte OneID**

    - Launch the command palette (`⌘⇧P` / `Ctrl+Shift+P`) → `D.Code: Sign In`. Your workspace will inherit the correct entitlements automatically.

3. **Choose your mode**

    - Use `D.Code: Switch Mode` to move between **Architect** (planning), **Builder** (implementation), **Resolver** (debug/remediation), or any custom Deloitte mode you create.

4. **Collaborate with the agent**
    - Request user stories, scaffold solutions, execute scripts, or hand off repetitive tasks. System notifications, green-dot progress badges, and diff previews keep you informed.

## Optional: Local Envoy AI Gateway

D.Code routes seamlessly through Deloitte-approved gateways. For local development or sandbox work you can bootstrap Envoy AI Gateway via:

```bash
export ENVOY_AI_HELM_CHART="oci://ghcr.io/envoyproxy/gateway-helm-charts/aigateway"
export ENVOY_AI_HELM_VERSION="v0.4.1"
export OPENAI_API_KEY="sk-your-key"
bash scripts/install-envoy-ai-gateway.sh
```

The script will:

- Validate prerequisites (`kubectl`, `helm`, `kind`, and `docker`).
- Create a kind cluster (set `SKIP_KIND=1` to target an existing cluster).
- Install Gateway API CRDs.
- Deploy Envoy AI Gateway with Helm and template your OpenAI key into `openai.yaml`.
- Apply the route configuration so D.Code can connect via an OpenAI-compatible endpoint.

Configure the provider inside the extension under **Settings → Providers → Envoy AI Gateway** with your service URL (for Deloitte-hosted environments, use the green-dot gateway address supplied by the platform team).

## Capabilities Snapshot

- **Multi-modal generation** – Code, tests, infrastructure, documentation, presentations, and more; image input/output for supported models.
- **Project context awareness** – Workspace indexing, Git history inspection, and `seeNewChanges` diff briefings tailored to Deloitte delivery frameworks.
- **Automation surfaces** – Terminal execution, browser control, KiloRules-inspired policy automation, and automated commit messaging that respects client confidentiality.
- **Collaboration tooling** – @-mentions, task timelines, and shared knowledge snippets designed for large consulting squads.

## Configuration Matrix

| Provider                 | Included by D.Code | Bring Your Own | Notes                                                       |
| ------------------------ | ------------------ | -------------- | ----------------------------------------------------------- |
| D.Code Router            | ✅                 | —              | Default access to Deloitte-approved models and pricing.     |
| OpenRouter               | ✅                 | ✅             | Override base URL and tokens for client-specific tenancies. |
| Envoy AI Gateway         | —                  | ✅             | Use Deloitte-hosted gateways or the local script above.     |
| LiteLLM / Custom Routers | —                  | ✅             | Integrate with project-specific routing infrastructure.     |
| Ollama / LM Studio       | —                  | ✅             | Run local models securely for air-gapped scenarios.         |
| VS Code LM               | ✅                 | —              | Leverage Microsoft-hosted workspace models where available. |

All providers share a consistent UI for configuring base URLs, keys, headers, and default models. Validation errors surface inline with remediation guidance.

## Develop & Extend

1. **Bootstrap the workspace**
    ```bash
    pnpm install
    pnpm turbo build
    ```
2. **Run the extension in VS Code**
    - Open this repository.
    - Launch **“D.Code: Extension”** from the Run panel.
3. **Create custom Deloitte modes**
    - Add JSON definitions under `src/shared/modes`.
    - Use `scripts/link-packages.ts` for local package linking.
4. **Contribute enhancements**
    - Review [DEVELOPMENT.md](DEVELOPMENT.md) for setup details.
    - Follow Deloitte engineering contribution guidelines (internal link).

## Support & Community

- **Support Desk:** dcode-support@deloitte.com
- **Community Hub:** [deloitte.com/dcode/community](https://deloitte.com/dcode/community) for events, demos, and office hours.
- **Product Updates:** [deloitte.com/dcode/updates](https://deloitte.com/dcode/updates)
- **Brand Guidance:** Use the green dot wisely—refer to the internal brand kit for assets and tone.

## License & Credits

D.Code Studio is distributed under the **Apache 2.0 license**.  
We acknowledge the foundational work of the Roo Code and Cline communities and continue to collaborate with open-source contributors.

---

**Shape the future of delivery. Build with the green dot.**

---
