import {
  SoftwareProjectDetail,
  type ProjectDetailViewProps,
} from "@/components/projects/software-project-detail"

/**
 * Hardware project detail view (`projectType === "hardware"`).
 *
 * Currently delegates to `SoftwareProjectDetail` to preserve identical output
 * until hardware-specific content & sections (e.g. BOM, wiring/pinout,
 * firmware architecture, hardware photos, enclosure specs) are provided.
 */
export function HardwareProjectDetail(props: ProjectDetailViewProps) {
  return <SoftwareProjectDetail {...props} />
}
