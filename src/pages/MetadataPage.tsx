import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  User,
  Building2,
  Briefcase,
  Mail,
  Phone,
  MapPin,
  Globe,
  Shield,
  Database,
  FileText,
  Info,
} from "lucide-react";
import Header from "@/components/Header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { sampleMetadata } from "@/data/metadataData";
import GlassSection from "@/components/metadata/GlassSection";
import FieldTile from "@/components/metadata/FieldTile";
import PeekRow from "@/components/metadata/PeekRow";

/* ---------- Page ---------- */
const MetadataPage = () => {
  const { id } = useParams<{ id: string }>();
  const record = sampleMetadata.find((r) => r.id === id);

  if (!record) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container py-20 text-center">
          <h1 className="text-2xl font-bold text-foreground">Metadata Not Found</h1>
          <p className="mt-2 text-muted-foreground">The requested metadata record does not exist.</p>
          <Link to="/catalogue">
            <Button variant="outline" className="mt-6 gap-2"><ArrowLeft className="h-4 w-4" /> Back to Catalogue</Button>
          </Link>
        </div>
      </div>
    );
  }

  const m = record.metadata;
  const c = record.contact;
  const r = record.resource;
  const con = record.constraints;
  const t = record.technical;

  const accessColor =
    con.accessConstraints === "Public"
      ? "bg-emerald-500/10 text-emerald-700 border-emerald-200"
      : con.accessConstraints === "Restricted"
        ? "bg-amber-500/10 text-amber-700 border-amber-200"
        : "bg-red-500/10 text-red-700 border-red-200";

  return (
    <div className="min-h-screen" style={{ background: "linear-gradient(180deg, hsl(220 20% 97%) 0%, hsl(220 20% 94%) 100%)" }}>
      <Header />

      {/* Sticky back bar */}
      <div className="sticky top-0 z-30 border-b border-border/40 bg-white/70 backdrop-blur-xl">
        <div className="container flex items-center gap-4 py-3">
          <Link
            to="/catalogue"
            className="group inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium text-muted-foreground transition-all hover:bg-primary/5 hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
            <span className="hidden sm:inline">Back to Catalogue</span>
            <span className="sm:hidden">Back</span>
          </Link>
          <span className="text-muted-foreground/40">|</span>
          <nav className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Link to="/" className="hover:text-primary transition-colors">Home</Link>
            <span>/</span>
            <Link to="/catalogue" className="hover:text-primary transition-colors">Data Catalogue</Link>
            <span>/</span>
            <span className="font-medium text-foreground truncate max-w-[200px]">{record.title}</span>
          </nav>
        </div>
      </div>

      <div className="container py-8">

        {/* ====== HERO SUMMARY CARD ====== */}
        <div
          className="rounded-[20px] border border-white/40 p-6 shadow-[0_8px_40px_-12px_hsla(222,100%,31.4%,0.12)] md:p-8"
          style={{ background: "hsla(0,0%,100%,0.75)", backdropFilter: "blur(20px)" }}
        >
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex-1">
              <h1 className="text-2xl font-extrabold tracking-tight text-foreground md:text-3xl">{record.title}</h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">{record.abstract}</p>

              <div className="mt-4 flex flex-wrap gap-2">
                <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 text-xs">{record.format}</Badge>
                <Badge variant="outline" className="bg-secondary/10 text-secondary border-secondary/20 text-xs">{record.coordinateSystem}</Badge>
                <Badge variant="outline" className="text-xs"><MapPin className="mr-1 h-3 w-3" />{record.location}</Badge>
                <Badge variant="outline" className={`text-xs ${accessColor}`}>{con.accessConstraints}</Badge>
              </div>

              {record.tags.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {record.tags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="text-xs font-normal">{tag}</Badge>
                  ))}
                </div>
              )}
            </div>

            {/* Quick stats */}
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-1 lg:w-48">
              <div className="rounded-2xl border border-white/40 bg-white/50 backdrop-blur-sm p-3 text-center">
                <p className="text-xs text-muted-foreground">Last Updated</p>
                <p className="mt-0.5 text-sm font-semibold text-foreground">{m.lastUpdate}</p>
              </div>
              <div className="rounded-2xl border border-white/40 bg-white/50 backdrop-blur-sm p-3 text-center">
                <p className="text-xs text-muted-foreground">Standard</p>
                <p className="mt-0.5 text-sm font-semibold text-foreground">{m.standard.split("/")[0]}</p>
              </div>
            </div>
          </div>
        </div>

        {/* ====== GLASS SECTIONS ====== */}
        <div className="mt-6 space-y-4">

          {/* 1. Metadata Information */}
          <GlassSection
            icon={Info}
            title="Metadata Information"
            defaultOpen
            peekContent={
              <PeekRow items={[
                { label: "Language", value: m.language },
                { label: "Last Update", value: m.lastUpdate },
                { label: "Standard", value: m.standard.split("/")[0] },
              ]} />
            }
          >
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <FieldTile label="Metadata Language" value={m.language} />
              <FieldTile label="Metadata Standard" value={m.standard} />
              <FieldTile label="Character Set" value={m.characterSet} />
              <FieldTile label="Version" value={m.version} />
              <FieldTile label="Last Update" value={m.lastUpdate} />
              <FieldTile label="Scope" value={m.scope} />
              <FieldTile label="Hierarchy Level" value={m.hierarchyLevel} />
              <FieldTile label="File Identifier" value={m.fileIdentifier} copyable />
              <FieldTile label="Date Stamp" value={m.dateStamp} copyable />
            </div>
          </GlassSection>

          {/* 2. Contact Information */}
          <GlassSection
            icon={User}
            title="Contact Information"
            peekContent={
              <PeekRow items={[
                { label: "Name", value: c.name },
                { label: "Organization", value: c.organization },
                { label: "Email", value: c.email },
              ]} />
            }
          >
            <div className="grid gap-6 lg:grid-cols-2">
              {/* Basic info */}
              <div className="space-y-3">
                <h4 className="text-sm font-semibold text-foreground">Basic Information</h4>
                <div className="space-y-2">
                  {[
                    { Icon: User, text: c.name },
                    { Icon: Building2, text: c.organization },
                    { Icon: Briefcase, text: c.role },
                    { Icon: Mail, text: c.email, copyable: true },
                    { Icon: Phone, text: c.phone, copyable: true },
                    ...(c.fax ? [{ Icon: Phone, text: `Fax: ${c.fax}` }] : []),
                  ].map((item, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-3 rounded-xl bg-white/50 border border-white/30 px-4 py-2.5 text-sm transition-colors hover:bg-white/70"
                    >
                      <item.Icon className="h-4 w-4 text-muted-foreground shrink-0" />
                      <span className="font-medium text-foreground">{item.text}</span>
                    </div>
                  ))}
                  {c.onlineResource && (
                    <div className="flex items-center gap-3 rounded-xl bg-white/50 border border-white/30 px-4 py-2.5 text-sm transition-colors hover:bg-white/70">
                      <Globe className="h-4 w-4 text-muted-foreground shrink-0" />
                      <a href={c.onlineResource} target="_blank" rel="noreferrer" className="text-primary hover:underline font-medium">
                        {c.onlineResource}
                      </a>
                    </div>
                  )}
                </div>
              </div>

              {/* Address */}
              <div className="space-y-3">
                <h4 className="text-sm font-semibold text-foreground">Address</h4>
                <div className="rounded-2xl border border-white/30 bg-white/50 backdrop-blur-sm p-5 space-y-1.5 text-sm">
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 text-muted-foreground shrink-0" />
                    <div>
                      <p className="text-foreground font-medium">{c.address.deliveryPoint}</p>
                      <p className="text-foreground">{c.address.city}, {c.address.administrativeArea}</p>
                      <p className="text-foreground">{c.address.postalCode}, {c.address.country}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </GlassSection>

          {/* 3. Resource Identification */}
          <GlassSection
            icon={FileText}
            title="Resource Identification"
            peekContent={
              <PeekRow items={[
                { label: "Title", value: r.title },
                { label: "Status", value: r.status },
                { label: "Created", value: r.creationDate },
              ]} />
            }
          >
            <div className="space-y-6">
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <FieldTile label="Resource Title" value={r.title} />
                <FieldTile label="Status" value={r.status} />
                <FieldTile label="Creation Date" value={r.creationDate} />
                <FieldTile label="Publication Date" value={r.publicationDate} />
                {r.revisionDate && <FieldTile label="Revision Date" value={r.revisionDate} />}
                <FieldTile label="Maintenance Frequency" value={r.maintenanceFrequency} />
                {r.spatialResolution && <FieldTile label="Spatial Resolution" value={r.spatialResolution} />}
              </div>

              <div className="rounded-2xl border border-white/30 bg-white/40 p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Purpose</p>
                <p className="mt-1.5 text-sm text-foreground leading-relaxed">{r.purpose}</p>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-foreground mb-3">Responsible Party</h4>
                <div className="grid gap-3 sm:grid-cols-3">
                  <FieldTile label="Name" value={r.responsibleParty} />
                  <FieldTile label="Organization" value={r.responsibleOrg} />
                  <FieldTile label="Role" value={r.responsibleRole} />
                </div>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-foreground mb-2">Topic Categories</h4>
                <div className="flex flex-wrap gap-1.5">
                  {r.topicCategory.map((cat) => (
                    <Badge key={cat} variant="secondary" className="text-xs font-normal">{cat}</Badge>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-foreground mb-3">Geographic Extent</h4>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <FieldTile label="Description" value={r.extent.description} />
                  <FieldTile label="West Longitude" value={String(r.extent.westLon)} copyable />
                  <FieldTile label="East Longitude" value={String(r.extent.eastLon)} copyable />
                  <FieldTile label="South Latitude" value={String(r.extent.southLat)} copyable />
                  <FieldTile label="North Latitude" value={String(r.extent.northLat)} copyable />
                  {r.extent.temporalStart && <FieldTile label="Temporal Start" value={r.extent.temporalStart} />}
                  {r.extent.temporalEnd && <FieldTile label="Temporal End" value={r.extent.temporalEnd} />}
                </div>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-foreground mb-2">Keywords</h4>
                <div className="flex flex-wrap gap-1.5">
                  {r.keywords.map((kw) => (
                    <Badge key={kw} variant="outline" className="text-xs font-normal">{kw}</Badge>
                  ))}
                </div>
              </div>
            </div>
          </GlassSection>

          {/* 4. Constraints & Security */}
          <GlassSection
            icon={Shield}
            title="Constraints & Security"
            peekContent={
              <PeekRow items={[
                { label: "Access", value: con.accessConstraints },
                { label: "Classification", value: con.classification },
              ]} />
            }
          >
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-2xl border border-white/30 bg-white/50 p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Access Constraints</p>
                <div className="mt-2">
                  <Badge variant="outline" className={`text-xs ${accessColor}`}>{con.accessConstraints}</Badge>
                </div>
              </div>
              <FieldTile label="Use Constraints" value={con.useConstraints} />
              <div className="rounded-2xl border border-white/30 bg-white/50 p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Classification</p>
                <div className="mt-2">
                  <Badge variant="outline" className="text-xs bg-primary/10 text-primary border-primary/20">{con.classification}</Badge>
                </div>
              </div>
            </div>
            {con.otherConstraints && (
              <div className="mt-4 rounded-2xl border border-white/30 bg-white/40 p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Other Constraints</p>
                <p className="mt-1.5 text-sm text-foreground leading-relaxed">{con.otherConstraints}</p>
              </div>
            )}
            {con.useLimitation && (
              <div className="mt-3 rounded-2xl border border-white/30 bg-white/40 p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Use Limitation</p>
                <p className="mt-1.5 text-sm text-foreground leading-relaxed">{con.useLimitation}</p>
              </div>
            )}
          </GlassSection>

          {/* 5. Technical Details */}
          <GlassSection
            icon={Database}
            title="Technical Details"
            peekContent={
              <PeekRow items={[
                { label: "Format", value: t.distributionFormat },
                { label: "Reference", value: t.referenceSystem },
              ]} />
            }
          >
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <FieldTile label="Spatial Representation Type" value={t.spatialRepresentationType} />
              <FieldTile label="Reference System" value={t.referenceSystem} copyable />
              <FieldTile label="Reference System Authority" value={t.referenceSystemAuthority} />
              <FieldTile label="Distribution Format" value={t.distributionFormat} />
              <FieldTile label="Format Version" value={t.distributionFormatVersion} />
              <FieldTile label="Processing Environment" value={t.processingEnvironment} />
              {t.transferOptions && <FieldTile label="Transfer Options" value={t.transferOptions} />}
            </div>
          </GlassSection>
        </div>
      </div>

      <footer className="mt-12 border-t border-border bg-background py-8">
        <div className="container text-center text-sm text-muted-foreground">
          © 2026 Bahrain Spatial Data Infrastructure. All rights reserved.
        </div>
      </footer>
    </div>
  );
};

export default MetadataPage;
