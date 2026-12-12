import { forwardRef } from "react";
import { CV_TEMPLATES, lines } from "./cvTemplates.js";

const FONT_SCALE = { Small: "0.85", Medium: "1", Large: "1.15" };
const LINE_H = { Tight: "1.3", Normal: "1.55", Relaxed: "1.8" };

function Section({ title, accent, children, uppercase = false }) {
  if (!children) return null;
  return (
    <section className="mt-4">
      <h2
        className="border-b-2 pb-1 text-sm font-bold tracking-wide"
        style={{
          borderColor: accent,
          color: accent,
          textTransform: uppercase ? "uppercase" : "none",
        }}
      >
        {title}
      </h2>
      <div className="mt-2 text-sm">{children}</div>
    </section>
  );
}

function ListBlock({ items, render }) {
  if (!items || items.length === 0) return null;
  return (
    <div className="space-y-2">
      {items.map((it, i) => (
        <div key={i}>{render(it)}</div>
      ))}
    </div>
  );
}

const CvPreview = forwardRef(function CvPreview({ data }, ref) {
  const tpl = CV_TEMPLATES[data.template] || CV_TEMPLATES.Professional;
  const layout = tpl.layout;
  const accent = data.accent || "#F97316";
  const scale = Number(FONT_SCALE[data.fontSize] || 1);
  const show = data.show || {};
  const visible = (key) => show[key] !== false;
  const photoShape =
    data.photoShape === "Round"
      ? "rounded-full"
      : data.photoShape === "Square"
        ? "rounded-none"
        : data.photoShape === "Hidden"
          ? "hidden"
          : "rounded-xl";
  const photoSize = data.photoSize || 96;

  // Contact line: links show as short labels (GitHub / LinkedIn / Portfolio)
  // instead of the full URL, and stay clickable in the preview.
  const hrefOf = (url) =>
    /^https?:\/\//i.test(url.trim()) ? url.trim() : `https://${url.trim()}`;
  const contactItems = [
    data.email && { label: data.email, href: `mailto:${data.email}` },
    data.phone && {
      label: data.phone,
      href: `tel:${data.phone.replace(/[^+\d]/g, "")}`,
    },
    data.address && { label: data.address },
    data.github && { label: "GitHub", href: hrefOf(data.github) },
    data.linkedin && { label: "LinkedIn", href: hrefOf(data.linkedin) },
    data.portfolio && { label: "Portfolio", href: hrefOf(data.portfolio) },
  ].filter(Boolean);
  const contact = contactItems.map((item, i) => (
    <span key={`${item.label}-${i}`}>
      {i > 0 && "  •  "}
      {item.href ? (
        <a
          href={item.href}
          target="_blank"
          rel="noreferrer"
          title={item.href}
          className="font-semibold underline decoration-dotted underline-offset-2"
          style={{ color: "inherit" }}
        >
          {item.label}
        </a>
      ) : (
        item.label
      )}
    </span>
  ));
  const dobText = data.dob
    ? new Date(`${data.dob}T00:00:00`).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "";
  const personalExtra = [
    dobText ? `DOB: ${dobText}` : "",
    data.nationality ? `Nationality: ${data.nationality}` : "",
  ]
    .filter(Boolean)
    .join("  •  ");

  const sections = (
    <>
      {visible("objective") && data.objective && (
        <Section
          title="Career Objective"
          accent={accent}
          uppercase={layout === "bold"}
        >
          <p>{data.objective}</p>
        </Section>
      )}
      {visible("summary") && data.summary && (
        <Section
          title="Professional Summary"
          accent={accent}
          uppercase={layout === "bold"}
        >
          <p>{data.summary}</p>
        </Section>
      )}
      {visible("education") &&
        (data.education || []).filter(
          (e) => e.degree || e.institution || e.year || e.result,
        ).length > 0 && (
          <Section
            title="Education"
            accent={accent}
            uppercase={layout === "bold"}
          >
            <ListBlock
              items={(data.education || []).filter(
                (e) => e.degree || e.institution || e.year || e.result,
              )}
              render={(e) => (
                <div>
                  <p className="font-semibold">
                    {e.degree || "Degree"} — {e.institution || "Institution"}
                  </p>
                  <p className="text-slate-500">
                    {e.year || ""}
                    {e.result ? ` • ${e.result}` : ""}
                  </p>
                </div>
              )}
            />
          </Section>
        )}
      {visible("experience") &&
        (data.experience || []).filter(
          (e) => e.role || e.company || e.duration || e.description,
        ).length > 0 && (
          <Section
            title="Experience"
            accent={accent}
            uppercase={layout === "bold"}
          >
            <ListBlock
              items={(data.experience || []).filter(
                (e) => e.role || e.company || e.duration || e.description,
              )}
              render={(e) => (
                <div>
                  <p className="font-semibold">
                    {e.role || "Role"} — {e.company || "Company"}
                  </p>
                  <p className="text-slate-500">{e.duration || ""}</p>
                  {e.description && <p>{e.description}</p>}
                </div>
              )}
            />
          </Section>
        )}
      {visible("skills") && lines(data.skills).length > 0 && (
        <Section title="Skills" accent={accent} uppercase={layout === "bold"}>
          <div className="flex flex-wrap gap-1.5">
            {lines(data.skills).map((s) => (
              <span
                key={s}
                className="rounded-full px-2.5 py-1 text-xs font-medium"
                style={{ backgroundColor: `${accent}1a`, color: accent }}
              >
                {s}
              </span>
            ))}
          </div>
          {layout === "tech" && (
            <div className="mt-2 space-y-1">
              {lines(data.skills).map((s, i) => (
                <div key={s} className="flex items-center gap-2 text-xs">
                  <span className="w-24 truncate">{s}</span>
                  <div className="h-1.5 flex-1 rounded bg-slate-200">
                    <div
                      className="h-1.5 rounded"
                      style={{
                        width: `${85 - i * 7}%`,
                        backgroundColor: accent,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Section>
      )}
      {visible("languages") && lines(data.languages).length > 0 && (
        <Section
          title="Languages"
          accent={accent}
          uppercase={layout === "bold"}
        >
          <p>{lines(data.languages).join(" • ")}</p>
        </Section>
      )}
      {visible("projects") && lines(data.projects).length > 0 && (
        <Section title="Projects" accent={accent} uppercase={layout === "bold"}>
          <ul className="list-disc pl-5">
            {lines(data.projects).map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </Section>
      )}
      {visible("certifications") && lines(data.certifications).length > 0 && (
        <Section
          title="Certifications"
          accent={accent}
          uppercase={layout === "bold"}
        >
          <ul className="list-disc pl-5">
            {lines(data.certifications).map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </Section>
      )}
      {visible("awards") && lines(data.awards).length > 0 && (
        <Section title="Awards" accent={accent} uppercase={layout === "bold"}>
          <ul className="list-disc pl-5">
            {lines(data.awards).map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </Section>
      )}
      {visible("hobbies") && lines(data.hobbies).length > 0 && (
        <Section title="Hobbies" accent={accent} uppercase={layout === "bold"}>
          <p>{lines(data.hobbies).join(" • ")}</p>
        </Section>
      )}
      {visible("reference") && data.reference && (
        <Section
          title="Reference"
          accent={accent}
          uppercase={layout === "bold"}
        >
          <p>{data.reference}</p>
        </Section>
      )}
    </>
  );

  const photo =
    data.photo && data.photoShape !== "Hidden" ? (
      <img
        src={data.photo}
        alt="Profile"
        className={`object-cover ${photoShape}`}
        style={{ width: photoSize, height: photoSize }}
      />
    ) : null;

  const header = (
    <header
      className={
        layout === "academic" || layout === "classic" ? "text-center" : ""
      }
    >
      <div
        className={`flex items-center gap-4 ${layout === "academic" || layout === "classic" ? "flex-col" : ""}`}
      >
        {photo}
        <div
          className={
            layout === "academic" || layout === "classic" ? "text-center" : ""
          }
        >
          <h1
            className={`${layout === "creative" ? "text-4xl font-black" : layout === "bold" ? "text-3xl font-black uppercase" : "text-3xl font-bold"} ${layout === "academic" || layout === "elegant" ? "font-serif" : ""}`}
            style={{ color: layout === "executive" ? "#fff" : "#0f172a" }}
          >
            {data.name || "Your Name"}
          </h1>
          {data.title && (
            <p
              className="mt-1 text-base font-medium"
              style={{ color: layout === "executive" ? "#FFE4CC" : accent }}
            >
              {data.title}
            </p>
          )}
          {contactItems.length > 0 && (
            <p
              className="mt-1 text-xs"
              style={{ color: layout === "executive" ? "#FFE4CC" : "#64748b" }}
            >
              {contact}
            </p>
          )}
          {personalExtra && (
            <p className="mt-1 text-xs text-slate-500">{personalExtra}</p>
          )}
        </div>
      </div>
    </header>
  );

  // Sidebar layout (Modern): accent sidebar with contact + skills.
  if (layout === "modern") {
    return (
      <div
        ref={ref}
        className="print-area relative flex w-full overflow-hidden bg-white shadow-xl"
        style={{
          aspectRatio: "210 / 297",
          fontFamily: data.fontFamily,
          fontSize: `${scale}rem`,
          lineHeight: LINE_H[data.lineSpacing] || "1.55",
          backgroundColor: data.bgColor,
        }}
      >
        <aside
          className="w-1/3 p-5 text-white"
          style={{ backgroundColor: accent }}
        >
          {photo}
          <h1 className="mt-3 text-xl font-bold leading-tight">
            {data.name || "Your Name"}
          </h1>
          {data.title && <p className="text-sm opacity-90">{data.title}</p>}
          <div className="mt-4 space-y-1 text-xs opacity-90">
            {contactItems.map((item, i) => (
              <p key={`${item.label}-${i}`} className="break-words">
                {item.href ? (
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noreferrer"
                    title={item.href}
                    className="font-semibold underline decoration-dotted underline-offset-2"
                    style={{ color: "inherit" }}
                  >
                    {item.label}
                  </a>
                ) : (
                  item.label
                )}
              </p>
            ))}
          </div>
          {visible("skills") && lines(data.skills).length > 0 && (
            <div className="mt-5">
              <p className="text-sm font-bold">Skills</p>
              <ul className="mt-1 list-disc pl-4 text-xs">
                {lines(data.skills).map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
          )}
          {visible("languages") && lines(data.languages).length > 0 && (
            <div className="mt-5">
              <p className="text-sm font-bold">Languages</p>
              <p className="mt-1 text-xs">{lines(data.languages).join(", ")}</p>
            </div>
          )}
        </aside>
        <div className="flex-1 p-6 text-slate-800">{sections}</div>
      </div>
    );
  }

  const headerWrap =
    layout === "executive"
      ? {
          backgroundColor: "#0B1F3A",
          color: "#fff",
          padding: "1.5rem",
          margin: "-1.5rem -1.5rem 0",
        }
      : layout === "creative"
        ? {
            backgroundColor: `${accent}14`,
            padding: "1.25rem",
            borderRadius: "1rem",
          }
        : layout === "dark"
          ? {
              backgroundColor: accent,
              color: "#fff",
              padding: "1.25rem",
              borderRadius: "1rem",
            }
          : {};

  return (
    <div
      ref={ref}
      className="print-area relative w-full overflow-hidden bg-white shadow-xl"
      style={{
        aspectRatio: "210 / 297",
        fontFamily: data.fontFamily,
        fontSize: `${scale}rem`,
        lineHeight: LINE_H[data.lineSpacing] || "1.55",
        backgroundColor: data.bgColor,
        color: "#0f172a",
      }}
    >
      <div className="h-full overflow-hidden p-6">
        <div style={headerWrap}>{header}</div>
        {layout === "minimal" && <div className="mt-4 h-px bg-slate-200" />}
        {sections}
      </div>
    </div>
  );
});

export default CvPreview;
