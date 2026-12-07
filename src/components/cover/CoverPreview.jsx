import { forwardRef } from "react";
import {
  COVER_DESIGNS,
  FONT_SIZES,
  FONT_STYLES,
  LINE_SPACINGS,
  BORDER_STYLES,
  BG_PATTERNS,
  PAGE_MARGINS,
} from "./coverDesigns.js";
import { PAGE_RATIOS } from "../../lib/pdf.js";

function formatDate(iso) {
  if (!iso) return "";
  return new Date(`${iso}T00:00:00`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

const CoverPreview = forwardRef(function CoverPreview({ data }, ref) {
  const design = COVER_DESIGNS[data.design] || COVER_DESIGNS.Classic;
  const layout = design.layout;
  const isDarkLayout =
    layout === "dark" || layout === "blueprint" || layout === "neon";
  const isDarkBg = data.bgColor === "#0B1F3A";
  const isDark = isDarkLayout || isDarkBg;
  const textColor = isDark ? "#f8fafc" : "#0f172a";
  const mutedColor = isDark ? "#cbd5e1" : "#64748b";

  const headerTransform =
    data.headerStyle === "UPPERCASE"
      ? "uppercase"
      : data.headerStyle === "Capitalize"
        ? "capitalize"
        : "none";
  const headerVariant =
    data.headerStyle === "Small Caps" ? "small-caps" : "normal";

  const fontStyle = FONT_STYLES[data.fontStyle] || FONT_STYLES.Normal;
  const scale = Number(FONT_SIZES[data.fontSize] || 1);
  const patternClass = BG_PATTERNS[data.bgPattern] || "";

  let patternStyle = {};
  if (data.bgPattern === "Light Gradient")
    patternStyle = { background: "linear-gradient(180deg, #ffffff, #FFF4E6)" };
  else if (data.bgPattern === "Accent Gradient")
    patternStyle = {
      background: `linear-gradient(180deg, ${data.accent}22, #ffffff)`,
    };

  const borderStyle = BORDER_STYLES[data.borderStyle] || "none";
  const showFrame =
    data.borderStyle === "Shadow Frame" ||
    data.borderStyle === "Elegant Corner";

  const isGradient = layout === "gradient";
  const isColorful = layout === "colorful";
  const bannerGradient =
    layout === "ocean"
      ? "linear-gradient(90deg, #0B1F3A, #F97316, #FFB020)"
      : layout === "sunset"
        ? "linear-gradient(90deg, #ea580c, #db2777, #7c3aed)"
        : layout === "gold"
          ? "linear-gradient(90deg, #b45309, #d97706, #f59e0b)"
          : `linear-gradient(90deg, ${data.accent}, #7c3aed)`;

  let pageBg = data.bgColor;
  if (layout === "dark") pageBg = "#0B1F3A";
  else if (layout === "blueprint") pageBg = "#0B1F3A";
  else if (layout === "ocean") pageBg = "#f0f9ff";
  else if (layout === "forest") pageBg = "#f0fdf4";
  else if (layout === "sunset") pageBg = "#fff7ed";
  else if (layout === "mono") pageBg = "#f8fafc";
  else if (layout === "gold") pageBg = "#fffbeb";
  else if (isGradient) pageBg = undefined;
  const pageText =
    layout === "blueprint" ? "#ffffff" : isDarkLayout ? "#f8fafc" : textColor;
  const pageMuted = layout === "blueprint" ? "#FFE4CC" : mutedColor;

  const align = (data.textAlign || "Center").toLowerCase();
  const justify =
    align === "center"
      ? "center"
      : align === "right"
        ? "flex-end"
        : "flex-start";
  const logoPos = data.logoPosition || "Top Center";
  const logoJustify =
    logoPos === "Top Left"
      ? "flex-start"
      : logoPos === "Top Right"
        ? "flex-end"
        : "center";
  const show = data.show || {};
  const showLogo = show.logo !== false;
  const showPhoto = show.photo !== false;
  const showDate = show.date !== false;
  const showDept = show.department !== false;
  const showSem = show.semester !== false;
  const showDividers = show.dividers !== false;

  const uni = data.university || "University Name";
  const uniStyled =
    data.headerStyle === "UPPERCASE"
      ? uni.toUpperCase()
      : data.headerStyle === "Capitalize"
        ? uni.replace(/\b\w/g, (c) => c.toUpperCase())
        : uni;

  return (
    <div
      ref={ref}
      className={`print-area relative w-full overflow-hidden bg-white shadow-xl ${patternClass}`}
      style={{
        aspectRatio: PAGE_RATIOS[data.pageSize] || PAGE_RATIOS.A4,
        backgroundColor: pageBg,
        color: pageText,
        fontFamily: data.fontFamily,
        lineHeight: LINE_SPACINGS[data.lineSpacing] || "1.5",
        fontSize: `${scale}rem`,
        borderColor:
          layout === "mono"
            ? "#0B1F3A"
            : layout === "gold"
              ? "#b45309"
              : data.accent,
        borderStyle:
          borderStyle === "none" ? undefined : borderStyle.split(" ")[0],
        borderWidth: data.borderStyle === "None" ? 0 : undefined,
        boxShadow: showFrame
          ? `inset 0 0 0 8px #fff, inset 0 0 0 10px ${data.accent}`
          : undefined,
        ...patternStyle,
      }}
    >
      {design.pageClass.includes("border-t") && (
        <div
          className="h-2 w-full"
          style={{
            backgroundColor: layout === "mono" ? "#0B1F3A" : data.accent,
          }}
        />
      )}
      {(isGradient ||
        isColorful ||
        layout === "ocean" ||
        layout === "sunset" ||
        layout === "gold") && (
        <div
          className="w-full py-4 text-center"
          style={{ background: bannerGradient }}
        >
          <span className="text-xs font-bold tracking-[0.3em] text-white">
            {(data.type || "Assignment").toUpperCase()}
          </span>
        </div>
      )}
      {layout === "royal" && (
        <div
          className="w-full py-2 text-center text-xs tracking-[0.3em]"
          style={{ color: "#b45309" }}
        >
          ✦ ✦ ✦
        </div>
      )}
      {layout === "crest" && (
        <div
          className="mt-2 text-center text-2xl"
          style={{ color: data.accent }}
        >
          🛡
        </div>
      )}

      <div
        className={`flex h-full flex-col ${PAGE_MARGINS[data.pageMargin] || PAGE_MARGINS.Normal}`}
        style={{ textAlign: align, ...fontStyle }}
      >
        {showLogo && (
          <div className="flex" style={{ justifyContent: logoJustify }}>
            {data.logo ? (
              <img
                src={data.logo}
                alt="University logo"
                style={{
                  width: data.logoSize,
                  height: data.logoSize,
                  objectFit: "contain",
                }}
              />
            ) : (
              <div
                className="flex items-center justify-center rounded-full border-2 border-dashed"
                style={{
                  width: data.logoSize,
                  height: data.logoSize,
                  borderColor: data.accent,
                  color: data.accent,
                  fontSize: "0.7rem",
                }}
              >
                LOGO
              </div>
            )}
          </div>
        )}

        <div className="mt-4">
          <p
            className="text-lg font-bold leading-snug"
            style={{
              textTransform: headerTransform,
              fontVariant: headerVariant,
            }}
          >
            {uniStyled}
          </p>
          {showDept && (
            <p className="mt-1 text-sm" style={{ color: pageMuted }}>
              {data.department
                ? `Department of ${data.department}`
                : "Department Name"}
            </p>
          )}
          {showSem && data.semester && (
            <p className="text-xs" style={{ color: pageMuted }}>
              {data.semester}
            </p>
          )}
        </div>

        {showDividers && (
          <div
            className="mx-auto my-4 h-px w-24"
            style={{ backgroundColor: data.accent }}
          />
        )}

        <p
          className="text-xs font-bold tracking-[0.25em]"
          style={{ color: data.accent }}
        >
          {(data.type || "Assignment").toUpperCase()}
          {data.section ? `  •  SECTION ${data.section}` : ""}
        </p>
        <h1
          className={`mt-2 text-2xl leading-tight ${design.titleClass}`}
          style={{ color: layout === "blueprint" ? "#fff" : undefined }}
        >
          {data.assignmentTitle || "Assignment Title"}
        </h1>
        <p className="mt-2 text-sm font-semibold" style={{ color: pageMuted }}>
          {data.courseTitle || "Course Title"}
          {data.courseCode ? `  •  ${data.courseCode}` : ""}
        </p>

        {showPhoto && data.photo && (
          <div className="mt-4 flex justify-center">
            <img
              src={data.photo}
              alt="Student"
              className="h-20 w-20 rounded-full object-cover"
            />
          </div>
        )}

        <div className="mt-auto">
          {showDividers && (
            <div
              className="mx-auto mb-4 h-px w-24"
              style={{ backgroundColor: data.accent }}
            />
          )}
          {layout === "modern" ? (
            <div
              className="rounded-xl border-l-4 p-3 text-left text-sm"
              style={{
                borderColor: data.accent,
                backgroundColor: isDark ? "rgba(255,255,255,0.06)" : "#f8fafc",
              }}
            >
              <p>
                <strong>Submitted By:</strong> {data.studentName || "Your Name"}
                {data.studentId ? ` (${data.studentId})` : ""}
              </p>
              <p className="mt-1">
                <strong>Submitted To:</strong>{" "}
                {data.teacherName || "Teacher Name"}, {data.designation || ""}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p
                  className="text-xs font-bold tracking-wider"
                  style={{ color: data.accent }}
                >
                  SUBMITTED BY
                </p>
                <p className="mt-1 font-semibold">
                  {data.studentName || "Your Name"}
                </p>
                {data.studentId && (
                  <p style={{ color: pageMuted }}>ID: {data.studentId}</p>
                )}
              </div>
              <div>
                <p
                  className="text-xs font-bold tracking-wider"
                  style={{ color: data.accent }}
                >
                  SUBMITTED TO
                </p>
                <p className="mt-1 font-semibold">
                  {data.teacherName || "Teacher Name"}
                </p>
                <p style={{ color: pageMuted }}>{data.designation || ""}</p>
              </div>
            </div>
          )}
          {showDate && data.date && (
            <p className="mt-4 text-xs" style={{ color: pageMuted }}>
              Submission Date: {formatDate(data.date)}
            </p>
          )}
        </div>
      </div>

      {data.watermark && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span className="rotate-[-30deg] text-4xl font-black uppercase opacity-10">
            {data.watermark}
          </span>
        </div>
      )}
    </div>
  );
});

export default CoverPreview;
