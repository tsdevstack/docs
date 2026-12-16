# Agent Skills

tsdevstack ships twelve agent skills: small instruction files that load into your AI assistant and trigger on their own when your work touches what they cover. They hold the parts of the framework an agent would otherwise guess at, such as how authentication is layered, how an endpoint reaches the gateway, and which deploy command already includes which steps.

The skills follow the open [Agent Skills](https://agentskills.io) format, so they work with Claude Code, Cursor, Codex and the other agents the `skills` CLI supports.

## Install

A new project gets them from `init`, see [What init does](#what-init-does). For any project, at any time:

```bash
# all tsdevstack skills
npx skills add tsdevstack/skills

# into one agent
npx skills add tsdevstack/skills -a <your-agent>

# just one skill
npx skills add tsdevstack/skills --skill tsdevstack-add-an-endpoint

# list them first
npx skills add tsdevstack/skills --list
```

Update them later:

```bash
npx skills update
```

## The skills

Each skill is short and links to the matching docs page, so your agent reads the same source you do.

### Across the project

| Skill | Your agent uses it when |
|-------|-------------------------|
| `tsdevstack-auth-model` | Adding or changing authentication on an endpoint, reading the logged-in user or partner, working with partner API keys or service-to-service calls, or looking into a 401, 403 or 404 through the gateway |
| `tsdevstack-nest-common` | Writing backend code and deciding how to do bootstrap, secrets, database, Redis, logging, metrics, rate limiting, roles or email |
| `tsdevstack-secrets` | Adding, reading or debugging a secret or config value |
| `tsdevstack-messaging` | One service emits an event and other services react to it |
| `tsdevstack-storage` | Adding file upload or download to a service |

### Local development

| Skill | Your agent uses it when |
|-------|-------------------------|
| `tsdevstack-run-locally` | Starting the project locally, or a container won't come up, a port is taken, or a route returns 502 or 404 |
| `tsdevstack-add-an-endpoint` | Adding or changing an API endpoint, or an endpoint returns 404 through the gateway |
| `tsdevstack-db-changes` | Adding or changing a database model, creating or applying migrations, or debugging a migration error |
| `tsdevstack-service-and-worker-lifecycle` | Adding or removing a service, a worker or a cron job |
| `tsdevstack-frontend-bff` | Working on the Next.js frontend of a `fullstack-auth` project: calling the backend, handling the session, using the generated API client |

### Cloud

| Skill | Your agent uses it when |
|-------|-------------------------|
| `tsdevstack-command-model` | About to run a deploy or generate command, to know which steps each one already includes |
| `tsdevstack-deploy-troubleshoot` | A cloud deploy fails or behaves wrong |

## What init does

At the end of scaffolding, `init` asks whether to set up the skills. If you say yes, the `skills` CLI asks which agents to install them into.

When init runs without a terminal, which is how AI agents and CI run it, there is nobody to answer. Pass the agent instead:

```bash
npx @tsdevstack/cli init --name my-app --template fullstack-auth --agent claude-code
```

With `--agent`, the skills install for that agent without any questions. Without it, a run with no terminal skips the install and prints the commands to run later.

After the tsdevstack skills, init also installs Next.js's `next-dev-loop` skill, for checking a frontend change in the running app. It needs `agent-browser` on your machine, and init prints the install command.

The skills are an optional extra. If an install fails, for example on a wrong agent id, the project is still complete and init prints the command to run later.

## The agent guide

A scaffolded project includes an `AGENTS.md` that tells any AI assistant how to work in a tsdevstack repo: use the [MCP server](/docs/features/mcp-server) for framework operations, follow the skills when they are installed, and fetch the docs for depth.

For an existing project, copy `AGENTS.md` from a freshly scaffolded project into your repo root. It is the same for every tsdevstack project.
