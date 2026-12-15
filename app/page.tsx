import { BoxComputer } from "@/components/machine/box-computer"
import { JsonLd, personSchema, websiteSchema } from "@/lib/portfolio/json-ld"

// Homepage renders the visible FX-01 Standby Boot Hub (with H1, bio, and real
// <a href> links) inside BoxComputer, plus Person + WebSite JSON-LD. Zero
// sr-only hidden crawl walls (D17 / D18).
export default function Home() {
  return (
    <>
      <JsonLd schema={personSchema()} />
      <JsonLd schema={websiteSchema()} />
      <BoxComputer />
    </>
  )
}
