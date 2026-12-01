import { useEffect, useMemo, useState } from "react";
import type { LetterFormState } from "./types";
import {
  EVENT_COLLEGE_OPTIONS,
  PERSON_OPTIONS,
  USN_PREFIX,
  buildLetter,
  findCollege,
  findPerson,
  formatLetterDate,
  getTomorrowDate,
  normalizeDateInput,
  normalizeUsnSuffix,
  parseTeammates,
  sampleForm,
  slugifyFilenamePart,
  titleCaseName,
} from "./utils/letterEngine";
import { downloadPdfFromText } from "./utils/pdfGenerator";
import "./letter.css";

export default function LetterPage() {
  const [form, setForm] = useState<LetterFormState>(sampleForm);
  const [pdfMessage, setPdfMessage] = useState("");
  const letterDate = useMemo(() => formatLetterDate(getTomorrowDate()), []);
  const generatedLetter = useMemo(() => buildLetter(form, letterDate), [form, letterDate]);
  const [manualLetter, setManualLetter] = useState<string | null>(null);
  const editableLetter = manualLetter ?? generatedLetter;

  useEffect(() => {
    document.title = "Luigi Bois";
  }, []);

  const updateField = (field: keyof LetterFormState, value: string) => {
    setForm((current) => {
      const nextValue =
        field === "startDate" || field === "endDate"
          ? normalizeDateInput(value)
          : field === "name"
            ? titleCaseName(value)
            : field === "usnSuffix"
              ? normalizeUsnSuffix(value)
              : value;

      const next = { ...current, [field]: nextValue };
      if (field === "name") {
        const person = findPerson(value);
        if (person) {
          next.name = person.name;
          next.usnSuffix = person.usnSuffix;
        }
      }
      if (field === "startDate" && (!current.endDate || current.endDate === current.startDate)) {
        next.endDate = nextValue;
      }
      return next;
    });
  };

  const applyCollegeAlias = () => {
    setForm((current) => {
      const college = findCollege(current.eventCollegeName);
      return college ? { ...current, eventCollegeName: college.name } : current;
    });
  };

  const applyTeammateAliases = () => {
    setForm((current) => ({
      ...current,
      teammateNames: parseTeammates(current.teammateNames)
        .map((teammate) => teammate.name)
        .join(", "),
    }));
  };

  const handleDownloadPdf = () => {
    const firstName = slugifyFilenamePart(form.name, "USER");
    const eventName = slugifyFilenamePart(form.eventName, "EVENT");
    const currentYear = new Date().getFullYear();

    downloadPdfFromText(
      editableLetter,
      `${firstName}_${eventName}_${currentYear}.pdf`
    );
    setPdfMessage("PDF downloaded.");
    window.setTimeout(() => setPdfMessage(""), 2200);
  };

  const handleReset = () => {
    setForm(sampleForm);
    setManualLetter(null);
  };

  return (
    <div className="letter-page-container">
      <div className="letter-card-shell">
        <div className="section-header">
          <div className="section-eyebrow" aria-hidden="true">[Document Generator]</div>
          <h2 className="section-title">MacXCode Arena</h2>
          <p className="letter-subtitle">
            Not meant for love letters!! <br /> Hello friend of A5T3R, we got a letter builder cause we are lazy and we are engineers.
          </p>
        </div>

        <div className="letter-builder-body">
          <h3 className="letter-section-heading">Details</h3>
          <div className="letter-layout-grid">
            <div className="letter-controls-panel">
              <div className="letter-form-fields">
                <label className="letter-form-label">
                  <span className="field-title">Name</span>
                  <input
                    list="person-options"
                    value={form.name}
                    onChange={(e) => updateField("name", e.target.value)}
                    className="luxury-input"
                  />
                  <datalist id="person-options">
                    {PERSON_OPTIONS.map((option) => (
                      <option key={option} value={option} />
                    ))}
                  </datalist>
                </label>

                <label className="letter-form-label">
                  <span className="field-title">USN</span>
                  <div className="usn-input-group">
                    <span className="usn-prefix-badge">{USN_PREFIX}</span>
                    <input
                      value={form.usnSuffix}
                      onChange={(e) => updateField("usnSuffix", e.target.value)}
                      className="luxury-input usn-suffix-input"
                    />
                  </div>
                </label>

                <label className="letter-form-label">
                  <span className="field-title">Teammates</span>
                  <textarea
                    value={form.teammateNames}
                    placeholder="Add teammates by name, alias, or USN"
                    onChange={(e) => updateField("teammateNames", e.target.value)}
                    onBlur={applyTeammateAliases}
                    className="luxury-input textarea-input"
                  />
                </label>

                <label className="letter-form-label">
                  <span className="field-title">Event Name</span>
                  <input
                    value={form.eventName}
                    placeholder="Enter event name"
                    onChange={(e) => updateField("eventName", e.target.value)}
                    className="luxury-input"
                  />
                </label>

                <label className="letter-form-label">
                  <span className="field-title">Event College Name</span>
                  <input
                    list="event-college-options"
                    value={form.eventCollegeName}
                    placeholder="Choose or type college name"
                    onChange={(e) => updateField("eventCollegeName", e.target.value)}
                    onBlur={applyCollegeAlias}
                    className="luxury-input"
                  />
                  <datalist id="event-college-options">
                    {EVENT_COLLEGE_OPTIONS.map((option) => (
                      <option key={option} value={option} />
                    ))}
                  </datalist>
                </label>

                <div className="date-fields-row">
                  <label className="letter-form-label">
                    <span className="field-title">Start Date</span>
                    <input
                      className="luxury-input"
                      type="text"
                      value={form.startDate}
                      placeholder="DD/MM/YYYY"
                      inputMode="numeric"
                      maxLength={10}
                      onChange={(e) => updateField("startDate", e.target.value)}
                    />
                  </label>

                  <label className="letter-form-label">
                    <span className="field-title">End Date</span>
                    <input
                      className="luxury-input"
                      type="text"
                      value={form.endDate}
                      placeholder="DD/MM/YYYY"
                      inputMode="numeric"
                      maxLength={10}
                      onChange={(e) => updateField("endDate", e.target.value)}
                    />
                  </label>
                </div>
              </div>

              <div className="letter-btn-actions">
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  className="luxury-btn primary-btn"
                >
                  <span>Save PDF</span>
                  <span className="btn-arrow" aria-hidden="true">↓</span>
                </button>
                <button
                  type="button"
                  onClick={() => setManualLetter(null)}
                  className="luxury-btn secondary-btn"
                >
                  Regenerate Preview
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="luxury-btn secondary-btn"
                >
                  Reset Sample
                </button>
              </div>

              {pdfMessage ? (
                <p className="letter-pdf-status-msg">{pdfMessage}</p>
              ) : null}
            </div>

            <div className="letter-preview-container">
              <div className="preview-header">
                <h4 className="preview-heading">Editable Preview</h4>
              </div>
              <textarea
                className="luxury-textarea-preview"
                value={editableLetter}
                onChange={(e) => setManualLetter(e.target.value)}
                spellCheck={false}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
