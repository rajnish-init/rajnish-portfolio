export type AutomationStatus = { label: string; detail: string; tone: 'done' | 'validated' | 'dry' | 'pending' }

export const automations = [{
  eyebrow: 'Client engagement · Automation',
  title: 'Self-Service MongoDB Atlas Flex Restore',
  summary: 'Replaced a manual, shift-dependent process for copying a production MongoDB Atlas database into a serverless test cluster with a parameterized Argo WorkflowTemplate. One submit handles restore, database user creation, and IP whitelisting for a ticket; a scheduled cleanup expires temporary access it created.',
  status: [
    { label: 'Deployed on the SRE cluster', detail: 'WorkflowTemplate and cleanup CronWorkflow.', tone: 'done' },
    { label: 'Validated on the cluster', detail: 'Read-only verify action: clone repo, install tools, read secrets, authenticate, and confirm both projects.', tone: 'validated' },
    { label: 'Validated against live Atlas', detail: 'whitelist, create-user, and cleanup loop from a local test run.', tone: 'validated' },
    { label: 'Dry-run validated', detail: 'restore prints the exact mongodump/mongorestore commands without running them.', tone: 'dry' },
    { label: 'Pending at time of writing', detail: 'Real end-to-end restore/full run on the cluster.', tone: 'pending' },
  ] as AutomationStatus[],
  before: ['Whitelist requester IP on source and destination', 'Connect both clusters in Compass', 'Fetch admin password from the cloud key vault', 'Find database name when only a tenant ID is given', 'mongodump from source', 'mongorestore --drop into destination', 'Create DB user and share connection string'],
  problems: 'Every step was manual, shift-dependent, error-prone, and requests arrived without standard inputs, causing back-and-forth.',
  after: 'One parameterized workflow submit with a standard input contract.',
  flow: ['Ticket inputs', 'Argo WorkflowTemplate', 'Runtime image + repo clone', 'Action dispatcher', 'Atlas Admin API', 'mongodump / mongorestore', 'Credentials block'],
  cleanup: ['Scheduled CronWorkflow', 'Find tagged IPs and users', 'Match ticket, requester, timestamp', 'Expire temporary access'],
  contract: [
    ['action', 'required: full | restore | whitelist | create-user | verify'], ['env', 'required; selects source project and connection secret'], ['sourceDbName / tenantId', 'one required'], ['collections', 'optional CSV; empty means whole database'], ['requesterIp', 'comma-separated IP or CIDR list'], ['dbUsername', 'comma-separated username list'], ['ticketId / requester', 'audit metadata'], ['drop', 'optional; defaults to true'],
  ],
  example: 'argo submit --from workflowtemplate/<template-name> -p action=full -p env=<env> -p sourceDbName=<source-db-name> -p dbUsername="<user-1>, <user-2>" -p requesterIp="<ip-1>, <ip-2>" -p ticketId=<ticket-id> -p requester=<requester>',
  decisions: [
    ['Argo WorkflowTemplate + CronWorkflow', 'Matches patterns used by existing cluster health-check jobs.'], ['Bash, curl, Mongo tools', 'Consistent with the existing scripts.'], ['Public mongo image + runtime repo clone', 'No custom image or container registry to maintain.'], ['Kubernetes secrets at runtime', 'The cloud key vault remains the password origin; no cloud identity is needed in the container.'], ['Comma-separated users and IPs', 'One submit can cover the whole ticket.'], ['Fixed destination, per-environment source', 'The env input selects the source project and connection string.'],
  ],
  log: [
    ['Unbound variable under set -u', 'A command-substitution subshell hid globals.', 'Set globals and call the function directly.'], ['Bash namerefs failed on macOS', 'Bash 3.2 lacks the feature.', 'Use a global array for portable CSV splitting.'], ['Cleanup expired nothing locally', 'GNU date -d differs from BSD date.', 'Add a cross-platform fallback.'], ['Control-plane actions demanded connection strings', 'Config loading was not action-aware.', 'Only restore/full load database connections.'], ['CronWorkflow rejected', 'This Argo version expects a schedules list.', 'Confirm the shape by inspecting existing cron workflows.'], ['Atlas API returned 403 from the cluster', 'The API key access list excluded cluster egress.', 'Add the egress address to the key access list without exposing it.'], ['Pod blocked on a missing secret', 'The volume was required for every action.', 'Make it optional; restore/full fail clearly until it exists.'], ['API key saw zero projects', 'It was not attached to a project.', 'Grant project-level access.'],
  ],
  safety: ['The source production cluster is read-only; writes go to the test destination and reversible Atlas control-plane entries.', 'Everything created on Atlas is tagged with ticket, requester, and timestamp for cleanup.', 'Testing progressed from stubbed binaries to real API controls, restore dry-run, and cluster verify.', 'Secrets live in Kubernetes secrets and none are committed.', 'Generated DB passwords are printed once in the job log as the agreed handout mechanism.',],
  planned: 'Complete a real restore on the cluster, merge the feature branch, rotate the API key used during testing, and add an optional expiry-date input.',
  stack: ['Argo Workflows', 'Kubernetes', 'MongoDB Atlas (Flex)', 'Atlas Admin API', 'Bash', 'mongodump / mongorestore', 'mongosh', 'curl', 'jq', 'Azure AKS', 'Kubernetes Secrets', 'Azure Key Vault', 'Git'],
}] as const
