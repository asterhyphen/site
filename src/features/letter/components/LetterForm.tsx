import type { LetterFormState, LetterPreset, SemesterOption } from "../types";
import {
  COLLEGE_DIRECTORY,
  EVENT_COLLEGE_OPTIONS,
  PEOPLE_DIRECTORY,
  PERSON_OPTIONS,
  PRESET_META,
  RECIPIENT_OPTIONS,
  SALUTATION_OPTIONS,
  SEMESTER_OPTIONS,
  USN_PREFIX,
  getBranchFromUsn,
  getFullUsn,
  getOffsetDateValue,
  getSectionFromUsn,
  parseTeammates,
} from "../utils/letterEngine";

type LetterFormProps = {
  form: LetterFormState;
  onFieldChange: <K extends keyof LetterFormState>(field: K, value: LetterFormState[K]) => void;
  onApplyCollegeAlias: () => void;
  onApplyTeammateAliases: () => void;
  onToggleTeammateChip: (name: string) => void;
  onQuickDateRange: (daysAhead: number, durationDays: number) => void;
};

export default function LetterForm({
  form,
  onFieldChange,
  onApplyCollegeAlias,
  onApplyTeammateAliases,
  onToggleTeammateChip,
  onQuickDateRange,
}: LetterFormProps) {
  const fullUsn = getFullUsn(form.usnSuffix);
  const resolvedBranch = getBranchFromUsn(fullUsn);
  const resolvedSection = getSectionFromUsn(fullUsn);
  const selectedTeammates = parseTeammates(form.teammateNames).map((t) => t.name.toLowerCase());
  const presetMeta = PRESET_META[form.preset];

  return (
    <div className="letter-controls-panel">
      {/* Preset Selector */}
      <div className="letter-preset-group" role="group" aria-label="Letter Template">
        {(Object.keys(PRESET_META) as LetterPreset[]).map((key) => (
          <button
            key={key}
            type="button"
            className={`letter-chip-btn preset-chip ${form.preset === key ? "active" : ""}`}
            onClick={() => onFieldChange("preset", key)}
          >
            {PRESET_META[key].label}
          </button>
        ))}
      </div>

      {/* Live Student Meta Readout */}
      <div className="letter-student-meta" aria-live="polite">
        <span className="meta-pill">{fullUsn}</span>
        <span className="meta-dot" aria-hidden="true">·</span>
        <span>{form.semester} Sem</span>
        <span className="meta-dot" aria-hidden="true">·</span>
        <span>Sec {resolvedSection}</span>
        <span className="meta-dot" aria-hidden="true">·</span>
        <span className="meta-branch">{resolvedBranch}</span>
      </div>

      <div className="letter-form-fields">
        <div className="form-row-two-col">
          <label className="letter-form-label">
            <span className="field-title">Name</span>
            <input
              list="person-options"
              value={form.name}
              onChange={(e) => onFieldChange("name", e.target.value)}
              className="luxury-input"
            />
            <datalist id="person-options">
              {PERSON_OPTIONS.map((option) => (
                <option key={option} value={option} />
              ))}
            </datalist>
          </label>

          <label className="letter-form-label">
            <span className="field-title">Semester</span>
            <select
              value={form.semester}
              onChange={(e) => onFieldChange("semester", e.target.value as SemesterOption)}
              className="luxury-input luxury-select"
            >
              {SEMESTER_OPTIONS.map((sem) => (
                <option key={sem} value={sem}>
                  {sem} Semester
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="form-row-two-col">
          <label className="letter-form-label">
            <span className="field-title">USN</span>
            <div className="usn-input-group">
              <span className="usn-prefix-badge">{USN_PREFIX}</span>
              <input
                value={form.usnSuffix}
                onChange={(e) => onFieldChange("usnSuffix", e.target.value)}
                className="luxury-input usn-suffix-input"
              />
            </div>
          </label>

          <label className="letter-form-label">
            <span className="field-title">Letter Date</span>
            <div className="input-with-quick-action">
              <input
                className="luxury-input"
                type="text"
                value={form.letterDateInput}
                placeholder="DD/MM/YYYY"
                inputMode="numeric"
                maxLength={10}
                onChange={(e) => onFieldChange("letterDateInput", e.target.value)}
              />
              <button
                type="button"
                className="inline-mini-btn"
                onClick={() => onFieldChange("letterDateInput", getOffsetDateValue(0))}
                title="Set letter date to Today"
              >
                Today
              </button>
            </div>
          </label>
        </div>

        <div className="form-row-two-col">
          <label className="letter-form-label">
            <span className="field-title">Recipient</span>
            <select
              value={form.recipientTitle}
              onChange={(e) => onFieldChange("recipientTitle", e.target.value)}
              className="luxury-input luxury-select"
            >
              {RECIPIENT_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>

          <label className="letter-form-label">
            <span className="field-title">Salutation</span>
            <select
              value={form.salutation}
              onChange={(e) => onFieldChange("salutation", e.target.value)}
              className="luxury-input luxury-select"
            >
              {SALUTATION_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>
        </div>

        {form.preset !== "medical" && (
          <div className="letter-form-label">
            <span className="field-title">Teammates</span>
            <textarea
              value={form.teammateNames}
              placeholder="Add teammates by name, alias, or USN"
              onChange={(e) => onFieldChange("teammateNames", e.target.value)}
              onBlur={onApplyTeammateAliases}
              className="luxury-input textarea-input"
            />
            <div className="quick-chips-row" aria-label="Quick add teammates">
              {PEOPLE_DIRECTORY.filter((p) => p.name.toLowerCase() !== form.name.trim().toLowerCase()).map((person) => {
                const isSelected = selectedTeammates.includes(person.name.toLowerCase());
                const shortName = person.name.split(" ")[0];
                return (
                  <button
                    key={person.usnSuffix}
                    type="button"
                    className={`letter-chip-btn ${isSelected ? "active" : ""}`}
                    onClick={() => onToggleTeammateChip(person.name)}
                  >
                    {isSelected ? `✓ ${shortName}` : `+ ${shortName}`}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <label className="letter-form-label">
          <span className="field-title">{presetMeta.eventLabel}</span>
          <input
            value={form.eventName}
            placeholder={presetMeta.eventPlaceholder}
            onChange={(e) => onFieldChange("eventName", e.target.value)}
            className="luxury-input"
          />
        </label>

        {form.preset !== "medical" && (
          <div className="letter-form-label">
            <span className="field-title">Venue / College Name</span>
            <input
              list="event-college-options"
              value={form.eventCollegeName}
              placeholder="Choose or type college name"
              onChange={(e) => onFieldChange("eventCollegeName", e.target.value)}
              onBlur={onApplyCollegeAlias}
              className="luxury-input"
            />
            <datalist id="event-college-options">
              {EVENT_COLLEGE_OPTIONS.map((option) => (
                <option key={option} value={option} />
              ))}
            </datalist>
            <div className="quick-chips-row" aria-label="Quick select college">
              {COLLEGE_DIRECTORY.map((college) => {
                const shortLabel = college.aliases[0].toUpperCase();
                const isSelected = form.eventCollegeName.trim().toLowerCase() === college.name.toLowerCase();
                return (
                  <button
                    key={college.name}
                    type="button"
                    className={`letter-chip-btn ${isSelected ? "active" : ""}`}
                    onClick={() => onFieldChange("eventCollegeName", college.name)}
                  >
                    {shortLabel}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="letter-form-label">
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
                onChange={(e) => onFieldChange("startDate", e.target.value)}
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
                onChange={(e) => onFieldChange("endDate", e.target.value)}
              />
            </label>
          </div>
          <div className="quick-chips-row" aria-label="Quick date presets">
            <button type="button" className="letter-chip-btn" onClick={() => onQuickDateRange(1, 0)}>
              Tomorrow
            </button>
            <button type="button" className="letter-chip-btn" onClick={() => onQuickDateRange(2, 0)}>
              +2 Days
            </button>
            <button type="button" className="letter-chip-btn" onClick={() => onQuickDateRange(2, 1)}>
              2-Day Event
            </button>
            <button type="button" className="letter-chip-btn" onClick={() => onQuickDateRange(3, 2)}>
              3-Day Hackathon
            </button>
          </div>
        </div>

        <label className="letter-form-label">
          <span className="field-title">Extra Note (Optional)</span>
          <input
            value={form.reasonNote}
            placeholder="e.g. We have also registered our project prototype."
            onChange={(e) => onFieldChange("reasonNote", e.target.value)}
            className="luxury-input"
          />
        </label>
      </div>
    </div>
  );
}
