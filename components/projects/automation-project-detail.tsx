import {
  SoftwareProjectDetail,
  type ProjectDetailViewProps,
} from "@/components/projects/software-project-detail"

/**
 * Automation project detail view (`projectType === "automation"`).
 *
 * Currently delegates to `SoftwareProjectDetail` to preserve identical output
 * until automation-specific content & sections (e.g. triggers/cron schedule,
 * workflow graph, connected integrations, prompts, run telemetry) are provided.
 */
export function AutomationProjectDetail(props: ProjectDetailViewProps) {
  return <SoftwareProjectDetail {...props} />
}
