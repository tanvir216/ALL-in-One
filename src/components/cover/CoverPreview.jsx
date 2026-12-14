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

// Box colours. "Classic Black/Green" matches the sample cover:
// a black bordered box and a light-green Submitted By / To header.
const BOX_THEMES = {
  "Classic Black/Green": {
    border: "#111827",
    headerBg: "#dcfce7",
    shadeBg: "#f0fdf4",
  },
  Navy: { border: "#0B1F3A", headerBg: "#dbeafe", shadeBg: "#eff6ff" },
  Green: { border: "#16a34a", headerBg: "#dcfce7", shadeBg: "#f0fdf4" },
  Orange: { border: "#ea580c", headerBg: "#ffedd5", shadeBg: "#fff7ed" },
  Purple: { border: "#9333ea", headerBg: "#f3e8ff", shadeBg: "#faf5ff" },
};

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

  // ---- Per-item alignment: every item can go Left / Center / Right ----
  const logoFallback =
    data.logoPosition === "Top Left"
      ? "Left"
      : data.logoPosition === "Top Right"
        ? "Right"
        : "Center";
  const alignOf = (key) =>
    (
      data.align?.[key] ||
      (key === "logo" ? logoFallback : data.textAlign) ||
      "Center"
    ).toLowerCase();
  const justifyOf = (key) => {
    const a = alignOf(key);
    return a === "center"
      ? "center"
      : a === "right"
        ? "flex-end"
        : "flex-start";
  };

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

  // ---- Box styles ----
  const theme =
    data.boxTheme === "Accent Colour"
      ? {
          border: data.accent,
          headerBg: `${data.accent}2b`,
          shadeBg: `${data.accent}14`,
        }
      : BOX_THEMES[data.boxTheme] || BOX_THEMES["Classic Black/Green"];
  const boxBorder =
    isDark && theme.border === "#111827" ? "#f8fafc" : theme.border;
  const boxHeaderBg = isDark ? "rgba(255,255,255,0.14)" : theme.headerBg;
  const boxShadeBg = isDark ? "rgba(255,255,255,0.07)" : theme.shadeBg;

  const boxStyleFor = (styleName) => {
    switch (styleName) {
      case "Simple Box":
      case "Simple Boxes":
        return { border: `1.5px solid ${boxBorder}` };
      case "Double Box":
        return { border: `5px double ${boxBorder}` };
      case "Shaded Box":
      case "Shaded Boxes":
        return {
          border: `1.5px solid ${boxBorder}`,
          backgroundColor: boxShadeBg,
        };
      case "Rounded Box":
      case "Rounded Boxes":
        return {
          border: `1.5px solid ${boxBorder}`,
          borderRadius: 14,
          backgroundColor: boxShadeBg,
        };
      default:
        return {};
    }
  };

  const titleBox = data.titleBox || "None";
  const courseStyle = data.courseStyle || "One Line";
  const submittedBox = data.submittedBox || "None";
  const courseInLines = courseStyle !== "One Line";
  const courseInBox =
    courseStyle === "Simple Box" ||
    courseStyle === "Shaded Box" ||
    courseStyle === "Rounded Box";

  const divider = (className) => (
    <div
      className={`flex ${className}`}
      style={{ justifyContent: justifyOf("divider") }}
    >
      <div className="h-px w-24" style={{ backgroundColor: data.accent }} />
    </div>
  );

  // Lines shown inside the Submitted By / Submitted To boxes,
  // like the sample cover (Name, ID, Batch, Semester / Instructor...).
  const submittedByLines = (
    <>
      <p>
        <strong>Name:</strong> {data.studentName || "Your Name"}
      </p>
      {data.studentId && (
        <p>
          <strong>ID:</strong> {data.studentId}
        </p>
      )}
      {data.batch && (
        <p>
          <strong>Batch:</strong> {data.batch}
        </p>
      )}
      {data.semester && (
        <p>
          <strong>Semester:</strong> {data.semester}
        </p>
      )}
      {data.section && (
        <p>
          <strong>Section:</strong> {data.section}
        </p>
      )}
    </>
  );
  const submittedToLines = (
    <>
      <p>
        <strong>Instructor:</strong> {data.teacherName || "Teacher Name"}
      </p>
      {data.designation && (
        <p>
          <strong>Designation:</strong> {data.designation}
        </p>
      )}
      {data.department && <p>Department of {data.department}</p>}
    </>
  );

  const renderSubmittedBox = () => {
    if (submittedBox === "Table Box") {
      return (
        <div className="text-sm" style={{ border: `1.5px solid ${boxBorder}` }}>
          <div
            className="grid grid-cols-2"
            style={{ borderBottom: `1.5px solid ${boxBorder}` }}
          >
            <p
              className="px-3 py-2 text-center font-bold"
              style={{
                backgroundColor: boxHeaderBg,
                borderRight: `1.5px solid ${boxBorder}`,
              }}
            >
              Submitted By
            </p>
            <p
              className="px-3 py-2 text-center font-bold"
              style={{ backgroundColor: boxHeaderBg }}
            >
              Submitted To
            </p>
          </div>
          <div className="grid grid-cols-2">
            <div
              className="px-4 py-3"
              style={{
                borderRight: `1.5px solid ${boxBorder}`,
                textAlign: alignOf("submittedBy"),
                minHeight: 112,
              }}
            >
              {submittedByLines}
            </div>
            <div
              className="px-4 py-3"
              style={{
                textAlign: alignOf("submittedTo"),
                minHeight: 112,
              }}
            >
              {submittedToLines}
            </div>
          </div>
        </div>
      );
    }
    // Simple / Shaded / Rounded: two separate boxes side by side.
    return (
      <div className="grid grid-cols-2 gap-3 text-sm">
        <div
          className="px-4 py-3"
          style={{
            ...boxStyleFor(submittedBox),
            textAlign: alignOf("submittedBy"),
          }}
        >
          <p className="mb-2 text-center font-bold">Submitted By</p>
          {submittedByLines}
        </div>
        <div
          className="px-4 py-3"
          style={{
            ...boxStyleFor(submittedBox),
            textAlign: alignOf("submittedTo"),
          }}
        >
          <p className="mb-2 text-center font-bold">Submitted To</p>
          {submittedToLines}
        </div>
      </div>
    );
  };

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
          className="w-full px-4 py-4"
          style={{ background: bannerGradient, textAlign: alignOf("type") }}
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
        style={{ textAlign: alignOf("university"), ...fontStyle }}
      >
        {showLogo && (
          <div className="flex" style={{ justifyContent: justifyOf("logo") }}>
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
              textAlign: alignOf("university"),
            }}
          >
            {uniStyled}
          </p>
          {showDept && (
            <p
              className="mt-1 text-sm"
              style={{ color: pageMuted, textAlign: alignOf("department") }}
            >
              {data.department
                ? `Department of ${data.department}`
                : "Department Name"}
            </p>
          )}
          {showSem && data.semester && (
            <p
              className="text-xs"
              style={{ color: pageMuted, textAlign: alignOf("department") }}
            >
              {data.semester}
            </p>
          )}
        </div>

        {showDividers && divider("my-4")}

        <p
          className="text-xs font-bold tracking-[0.25em]"
          style={{ color: data.accent, textAlign: alignOf("type") }}
        >
          {(data.type || "Assignment").toUpperCase()}
          {data.section ? `  •  SECTION ${data.section}` : ""}
        </p>

        {/* Title / Topic — optionally inside a box, like the sample */}
        <div
          className="mt-2 flex"
          style={{ justifyContent: justifyOf("title") }}
        >
          <h1
            className={`text-2xl leading-tight ${design.titleClass} ${
              titleBox !== "None" ? "px-4 py-3" : ""
            }`}
            style={{
              color: layout === "blueprint" ? "#fff" : undefined,
              width: titleBox !== "None" ? "86%" : "100%",
              textAlign: alignOf("title"),
              ...boxStyleFor(titleBox),
            }}
          >
            {data.assignmentTitle || "Assignment Title"}
          </h1>
        </div>

        {/* Course info — one line, separate lines, or inside a box */}
        <div
          className="mt-3 flex"
          style={{ justifyContent: justifyOf("course") }}
        >
          {courseInLines ? (
            <div
              className={`text-sm ${courseInBox ? "px-4 py-3" : ""}`}
              style={{
                width: courseInBox ? "86%" : "auto",
                maxWidth: "100%",
                textAlign: alignOf("course"),
                ...boxStyleFor(courseStyle),
              }}
            >
              <p>
                <strong>Course Code:</strong> {data.courseCode || "CSE-101"}
              </p>
              <p>
                <strong>Course Title:</strong>{" "}
                {data.courseTitle || "Course Title"}
              </p>
              {showDate && data.date && (
                <p>
                  <strong>Date Submission:</strong> {formatDate(data.date)}
                </p>
              )}
            </div>
          ) : (
            <p
              className="w-full text-sm font-semibold"
              style={{ color: pageMuted, textAlign: alignOf("course") }}
            >
              {data.courseTitle || "Course Title"}
              {data.courseCode ? `  •  ${data.courseCode}` : ""}
            </p>
          )}
        </div>

        {showPhoto && data.photo && (
          <div
            className="mt-4 flex"
            style={{ justifyContent: justifyOf("photo") }}
          >
            <img
              src={data.photo}
              alt="Student"
              className="h-20 w-20 rounded-full object-cover"
            />
          </div>
        )}

        <div className="mt-auto">
          {showDividers && divider("mb-4")}
          {submittedBox !== "None" ? (
            renderSubmittedBox()
          ) : layout === "modern" ? (
            <div
              className="rounded-xl border-l-4 p-3 text-sm"
              style={{
                borderColor: data.accent,
                backgroundColor: isDark ? "rgba(255,255,255,0.06)" : "#f8fafc",
                textAlign: alignOf("submittedBy"),
              }}
            >
              <p>
                <strong>Submitted By:</strong> {data.studentName || "Your Name"}
                {data.studentId ? ` (${data.studentId})` : ""}
                {data.batch ? ` • Batch: ${data.batch}` : ""}
              </p>
              <p className="mt-1">
                <strong>Submitted To:</strong>{" "}
                {data.teacherName || "Teacher Name"}, {data.designation || ""}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div style={{ textAlign: alignOf("submittedBy") }}>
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
                {data.batch && (
                  <p style={{ color: pageMuted }}>Batch: {data.batch}</p>
                )}
              </div>
              <div style={{ textAlign: alignOf("submittedTo") }}>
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
          {/* In Lines/Box course style the date already sits with the
              course info, so it is not repeated at the bottom. */}
          {showDate && data.date && !courseInLines && (
            <p
              className="mt-4 text-xs"
              style={{ color: pageMuted, textAlign: alignOf("date") }}
            >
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
