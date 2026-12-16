import path from "node:path";
import { defineConfig } from "@rspress/core";

const SITE_URL = "https://tsdevstack.dev";
const OG_IMAGE = `${SITE_URL}/favicon-180.png`;

export default defineConfig({
  root: "content",
  route: {
    cleanUrls: true,
  },
  globalStyles: path.join(__dirname, "global-styles.css"),
  title: "tsdevstack",
  description:
    "Full-stack, cloud-native TypeScript framework for production microservices",
  icon: "/favicon.svg",
  // Emit llms.txt, llms-full.txt, and per-page .md so AI agents can consume the docs.
  llms: true,
  // Emit sitemap.xml; robots.txt (content/public) points crawlers to it.
  sitemap: { siteUrl: SITE_URL },
  head: [
    ["meta", { property: "og:site_name", content: "tsdevstack" }],
    ["meta", { property: "og:image", content: OG_IMAGE }],
    ["meta", { name: "twitter:card", content: "summary" }],
    ["meta", { name: "twitter:image", content: OG_IMAGE }],
    ["meta", { name: "twitter:site", content: "@tsdevstack" }],
    (route) => [
      "meta",
      { property: "og:url", content: `${SITE_URL}${route.routePath}` },
    ],
  ],
  themeConfig: {
    nav: [
      { text: "Docs", link: "/docs/introduction/what-is-tsdevstack" },
      { text: "Blog", link: "/blog/" },
    ],
    socialLinks: [
      {
        icon: "github",
        mode: "link",
        content: "https://github.com/tsdevstack",
      },
      {
        icon: "x",
        mode: "link",
        content: "https://x.com/tsdevstack",
      },
      {
        icon: "discord",
        mode: "link",
        content: "https://discord.gg/2EMFkqc8QR",
      },
      {
        icon: "npm",
        mode: "link",
        content: "https://www.npmjs.com/org/tsdevstack",
      },
      {
        icon: {
          svg: `<svg width="100%" height="100%" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-label="Medium"><title>Medium</title><path fill="currentColor" d="M4.21 0A4.201 4.201 0 0 0 0 4.21v15.58A4.201 4.201 0 0 0 4.21 24h15.58A4.201 4.201 0 0 0 24 19.79v-1.093c-.137.013-.278.02-.422.02-2.577 0-4.027-2.146-4.09-4.832a7.592 7.592 0 0 1 .022-.708c.093-1.186.475-2.241 1.105-3.022a3.885 3.885 0 0 1 1.395-1.1c.468-.237 1.127-.367 1.664-.367h.023c.101 0 .202.004.303.01V4.211A4.201 4.201 0 0 0 19.79 0Zm.198 5.583h4.165l3.588 8.435 3.59-8.435h3.864v.146l-.019.004c-.705.16-1.063.397-1.063 1.254h-.003l.003 10.274c.06.676.424.885 1.063 1.03l.02.004v.145h-4.923v-.145l.019-.005c.639-.144.994-.353 1.054-1.03V7.267l-4.745 11.15h-.261L6.15 7.569v9.445c0 .857.358 1.094 1.063 1.253l.02.004v.147H4.405v-.147l.019-.004c.705-.16 1.065-.397 1.065-1.253V6.987c0-.857-.358-1.094-1.064-1.254l-.018-.004zm19.25 3.668c-1.086.023-1.733 1.323-1.813 3.124H24V9.298a1.378 1.378 0 0 0-.342-.047Zm-1.862 3.632c-.1 1.756.86 3.239 2.204 3.634v-3.634z"/></svg>`,
        },
        mode: "link",
        content: "https://medium.com/@kram.gyorgy",
      },
      {
        icon: {
          svg: `<svg width="100%" height="100%" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-label="dev.to"><title>dev.to</title><path fill="currentColor" fill-rule="evenodd" d="M7.42 10.05c-.18-.16-.46-.23-.84-.23H6l.02 2.44.04 2.45.56-.02c.41 0 .63-.07.83-.26.24-.24.26-.36.26-2.2 0-1.91-.02-1.96-.29-2.18zM0 4.94v14.12h24V4.94H0zM8.56 15.3c-.44.58-1.06.77-2.53.77H4.71V8.53h1.4c1.67 0 2.16.18 2.6.9.27.43.29.6.32 2.57.05 2.23-.02 2.73-.47 3.3zm5.09-5.47h-2.47v1.77h1.52v1.28l-.72.04-.75.03v1.77l1.22.03 1.2.04v1.28h-1.6c-1.53 0-1.6-.01-1.87-.3l-.3-.28v-3.16c0-3.02.01-3.18.25-3.48.23-.31.25-.31 1.88-.31h1.64v1.3zm4.68 5.45c-.17.43-.64.79-1 .79-.18 0-.45-.15-.67-.39-.32-.32-.45-.63-.82-2.08l-.9-3.39-.45-1.67h.76c.4 0 .75.02.75.05 0 .06 1.16 4.54 1.26 4.83.04.15.32-.7.73-2.3l.66-2.52.74-.04c.4-.02.73 0 .73.04 0 .14-1.67 6.38-1.8 6.68z"/></svg>`,
        },
        mode: "link",
        content: "https://dev.to/gyorgy",
      },
    ],
    footer: {
      message: "© 2026 tsdevstack. Built with Rspress.",
    },
    sidebar: {
      "/docs/": [
        {
          text: "Introduction",
          items: [
            {
              text: "What is tsdevstack?",
              link: "/docs/introduction/what-is-tsdevstack",
            },
            { text: "Supported Apps", link: "/docs/introduction/supported-apps" },
            {
              text: "Architecture Overview",
              link: "/docs/introduction/architecture-overview",
            },
          ],
        },
        {
          text: "Getting Started",
          items: [
            { text: "Quick Start", link: "/docs/getting-started/quick-start" },
            { text: "Prerequisites", link: "/docs/getting-started/prerequisites" },
            { text: "Installation", link: "/docs/getting-started/installation" },
            { text: "Your First App", link: "/docs/getting-started/your-first-app" },
            {
              text: "Project Structure",
              link: "/docs/getting-started/project-structure",
            },
          ],
        },
        {
          text: "Local Development",
          items: [
            {
              text: "Running Locally",
              link: "/docs/local-development/running-locally",
            },
            { text: "Adding Apps", link: "/docs/local-development/adding-apps" },
            {
              text: "Database Migrations",
              link: "/docs/local-development/database-migrations",
            },
            { text: "Tech Stack", link: "/docs/local-development/tech-stack" },
            { text: "Debugging", link: "/docs/local-development/debugging" },
          ],
        },
        {
          text: "Building APIs",
          items: [
            {
              text: "OpenAPI Decorators",
              link: "/docs/building-apis/openapi-decorators",
            },
            { text: "Gateway Routing", link: "/docs/building-apis/gateway-routing" },
            { text: "DTO Generation", link: "/docs/building-apis/dto-generation" },
            { text: "Swagger Docs", link: "/docs/building-apis/swagger-docs" },
          ],
        },
        {
          text: "Features",
          items: [
            { text: "Observability", link: "/docs/features/observability" },
            { text: "Cloud Logs", link: "/docs/features/cloud-logs" },
            {
              text: "Traces and Dashboards",
              link: "/docs/features/traces-and-dashboards",
            },
            { text: "Object Storage", link: "/docs/features/object-storage" },
            { text: "Async Messaging", link: "/docs/features/async-messaging" },
            { text: "Scheduled Jobs", link: "/docs/features/scheduled-jobs" },
            { text: "MCP Server", link: "/docs/features/mcp-server" },
            { text: "Agent Skills", link: "/docs/features/agent-skills" },
          ],
        },
        {
          text: "Authentication",
          items: [
            { text: "Overview", link: "/docs/authentication/overview" },
            { text: "JWT Tokens", link: "/docs/authentication/jwt-tokens" },
            {
              text: "Protected Routes",
              link: "/docs/authentication/protected-routes",
            },
            {
              text: "Session Management",
              link: "/docs/authentication/session-management",
            },
            { text: "Roles", link: "/docs/authentication/roles" },
            { text: "API Keys", link: "/docs/authentication/api-keys" },
            {
              text: "Managing Users",
              link: "/docs/authentication/managing-users",
            },
          ],
        },
        {
          text: "Secrets",
          items: [
            { text: "How Secrets Work", link: "/docs/secrets/how-secrets-work" },
            { text: "Local Secrets", link: "/docs/secrets/local-secrets" },
            { text: "Cloud Secrets", link: "/docs/secrets/cloud-secrets" },
            { text: "User vs Framework", link: "/docs/secrets/user-vs-framework" },
          ],
        },
        {
          text: "Customization",
          items: [
            { text: "Framework Files", link: "/docs/customization/framework-files" },
            { text: "Escape Hatches", link: "/docs/customization/escape-hatches" },
            {
              text: "Docker Overrides",
              link: "/docs/customization/docker-overrides",
            },
            {
              text: "Kong Customization",
              link: "/docs/customization/kong-customization",
            },
            { text: "Kong Plugins", link: "/docs/customization/kong-plugins" },
            {
              text: "WAF Customization",
              link: "/docs/customization/waf-customization",
            },
            {
              text: "Custom Email Provider",
              link: "/docs/customization/email-provider",
            },
          ],
        },
        {
          text: "Security",
          items: [
            {
              text: "Compliance Readiness",
              link: "/docs/security/compliance-readiness",
            },
            {
              text: "Cryptography",
              link: "/docs/security/cryptography",
            },
          ],
        },
        {
          text: "Third-Party Integrations",
          items: [
            {
              text: "Resend (Email)",
              link: "/docs/integrations/resend",
            },
          ],
        },
        {
          text: "Infrastructure",
          items: [
            { text: "Architecture", link: "/docs/infrastructure/architecture" },
            { text: "Environments", link: "/docs/infrastructure/environments" },
            {
              text: "Service Configuration",
              link: "/docs/infrastructure/service-configuration",
            },
            { text: "CI/CD Setup", link: "/docs/infrastructure/cicd-setup" },
            { text: "Domain Setup", link: "/docs/infrastructure/domain-setup" },
            {
              text: "Account Hardening",
              link: "/docs/infrastructure/account-hardening",
            },
            {
              text: "GCP",
              items: [
                { text: "Overview", link: "/docs/infrastructure/providers/gcp/" },
                {
                  text: "Account Setup",
                  link: "/docs/infrastructure/providers/gcp/account-setup",
                },
                {
                  text: "Architecture",
                  link: "/docs/infrastructure/providers/gcp/architecture",
                },
                {
                  text: "Cost Estimation",
                  link: "/docs/infrastructure/providers/gcp/cost-estimation",
                },
                {
                  text: "DNS & Domains",
                  link: "/docs/infrastructure/providers/gcp/dns-and-domains",
                },
                { text: "CI/CD", link: "/docs/infrastructure/providers/gcp/cicd" },
              ],
            },
            {
              text: "AWS",
              items: [
                { text: "Overview", link: "/docs/infrastructure/providers/aws/" },
                {
                  text: "Account Setup",
                  link: "/docs/infrastructure/providers/aws/account-setup",
                },
                {
                  text: "Architecture",
                  link: "/docs/infrastructure/providers/aws/architecture",
                },
                {
                  text: "Cost Estimation",
                  link: "/docs/infrastructure/providers/aws/cost-estimation",
                },
                {
                  text: "DNS & Domains",
                  link: "/docs/infrastructure/providers/aws/dns-and-domains",
                },
                { text: "CI/CD", link: "/docs/infrastructure/providers/aws/cicd" },
              ],
            },
            {
              text: "Azure",
              items: [
                { text: "Overview", link: "/docs/infrastructure/providers/azure/" },
                {
                  text: "Account Setup",
                  link: "/docs/infrastructure/providers/azure/account-setup",
                },
                {
                  text: "Architecture",
                  link: "/docs/infrastructure/providers/azure/architecture",
                },
                {
                  text: "Cost Estimation",
                  link: "/docs/infrastructure/providers/azure/cost-estimation",
                },
                {
                  text: "DNS & Domains",
                  link: "/docs/infrastructure/providers/azure/dns-and-domains",
                },
                { text: "CI/CD", link: "/docs/infrastructure/providers/azure/cicd" },
              ],
            },
          ],
        },
        {
          text: "Packages",
          items: [
            { text: "tsdevstack (CLI)", link: "/docs/packages/tsdevstack" },
            { text: "nest-common", link: "/docs/packages/nest-common" },
            { text: "cli-mcp", link: "/docs/packages/cli-mcp" },
            { text: "telemetry", link: "/docs/packages/telemetry" },
            {
              text: "react-bot-detection",
              link: "/docs/packages/react-bot-detection",
            },
          ],
        },
        {
          text: "Reference",
          items: [
            { text: "CLI Commands", link: "/docs/reference/cli-commands" },
            { text: "Glossary", link: "/docs/reference/glossary" },
          ],
        },
        {
          text: "Releases",
          items: [
            { text: "v0.15.0", link: "/docs/releases/v0.15.0" },
            { text: "v0.14.0", link: "/docs/releases/v0.14.0" },
            { text: "v0.13.0", link: "/docs/releases/v0.13.0" },
            { text: "v0.12.0", link: "/docs/releases/v0.12.0" },
            { text: "v0.11.0", link: "/docs/releases/v0.11.0" },
            { text: "v0.10.0", link: "/docs/releases/v0.10.0" },
            { text: "v0.9.0", link: "/docs/releases/v0.9.0" },
            { text: "v0.8.0", link: "/docs/releases/v0.8.0" },
            { text: "v0.7.0", link: "/docs/releases/v0.7.0" },
            { text: "v0.6.1", link: "/docs/releases/v0.6.1" },
            { text: "v0.6.0", link: "/docs/releases/v0.6.0" },
            { text: "v0.5.0", link: "/docs/releases/v0.5.0" },
            {
              text: "nest-common 0.3.0",
              link: "/docs/releases/nest-common-0.3.0",
            },
            { text: "v0.3.2", link: "/docs/releases/v0.3.2" },
            { text: "v0.3.1", link: "/docs/releases/v0.3.1" },
            { text: "v0.3.0", link: "/docs/releases/v0.3.0" },
            { text: "v0.2.8", link: "/docs/releases/v0.2.8" },
            { text: "v0.2.7", link: "/docs/releases/v0.2.7" },
            { text: "v0.2.6", link: "/docs/releases/v0.2.6" },
            { text: "v0.2.5", link: "/docs/releases/v0.2.5" },
            { text: "v0.2.4", link: "/docs/releases/v0.2.4" },
            { text: "v0.2.3", link: "/docs/releases/v0.2.3" },
            { text: "v0.2.2", link: "/docs/releases/v0.2.2" },
            { text: "v0.2.1", link: "/docs/releases/v0.2.1" },
            { text: "v0.2.0", link: "/docs/releases/v0.2.0" },
            { text: "v0.1.29 – v0.1.30", link: "/docs/releases/v0.1.29-0.1.30" },
            { text: "v0.1.28", link: "/docs/releases/v0.1.28" },
            { text: "v0.1.24 – v0.1.27", link: "/docs/releases/v0.1.24-0.1.27" },
            { text: "v0.1.19 – v0.1.23", link: "/docs/releases/v0.1.19-0.1.23" },
            { text: "v0.1.17 – v0.1.18", link: "/docs/releases/v0.1.17-0.1.18" },
            { text: "v0.1.6 – v0.1.16", link: "/docs/releases/v0.1.6-0.1.16" },
            { text: "v0.1.5", link: "/docs/releases/v0.1.5" },
            { text: "v0.1.1 – v0.1.4", link: "/docs/releases/v0.1.1-0.1.4" },
          ],
        },
      ],
    },
  },
  markdown: {
    showLineNumbers: true,
  },
});
