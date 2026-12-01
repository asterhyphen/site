import { useEffect, useMemo, useRef, useState } from "react";
import LetterForm from "./components/LetterForm";
import LetterPreview from "./components/LetterPreview";
import type { LetterFormState, PreviewMode } from "./types";
import {
  buildLetterParts,
  defaultFormState,
  extractFormPatchFromText,
  findCollege,
  findPerson,
  getOffsetDateValue,
  normalizeDateInput,
  normalizeUsnSuffix,
  parseTeammates,
  slugifyFilenamePart,
  syncPreviewWithFormChange,
  titleCaseName,
} from "./utils/letterEngine";
import { downloadPdfFromText } from "./utils/pdfGenerator";
import "./letter.css";

const STORAGE_KEY = "asterhyphen_letter_draft_v2";

function loadInitialState(): { form: LetterFormState; letterText: string } {
  try {
    const params = new URLSearchParams(window.location.search);
    const shared = params.get("draft");
    if (shared) {
      const json = decodeURIComponent(escape(atob(shared)));
      const parsed = JSON.parse(json) as Partial<LetterFormState>;
      const mergedForm: LetterFormState = { ...defaultFormState, ...parsed };
      return {
        form: mergedForm,
        letterText: buildLetterParts(mergedForm).fullText,
      };
    }

    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as { form?: Partial<LetterFormState>; letterText?: string };
      const mergedForm: LetterFormState = { ...defaultFormState, ...(parsed.form ?? {}) };
      return {
        form: mergedForm,
        letterText: parsed.letterText ?? buildLetterParts(mergedForm).fullText,
      };
    }
  } catch {
    // Fallback gracefully on malformed local draft or query param
  }

  return {
    form: defaultFormState,
    letterText: buildLetterParts(defaultFormState).fullText,
  };
}

export default function LetterPage() {
  const initialState = useMemo(() => loadInitialState(), []);
  const [form, setForm] = useState<LetterFormState>(initialState.form);
  const [letterText, setLetterText] = useState<string>(initialState.letterText);
  const [previewMode, setPreviewMode] = useState<PreviewMode>("edit");
  const [statusMessage, setStatusMessage] = useState("");
  const statusTimerRef = useRef<number | null>(null);

  const generatedParts = useMemo(() => buildLetterParts(form), [form]);
  const isCustomEdited = letterText.trim() !== generatedParts.fullText.trim();

  useEffect(() => {
    document.title = "Luigi Bois";
    return () => {
      if (statusTimerRef.current) {
        window.clearTimeout(statusTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ form, letterText }));
    } catch {
      // Ignore storage quota errors
    }
  }, [form, letterText]);

  const showStatus = (message: string) => {
    setStatusMessage(message);
    if (statusTimerRef.current) {
      window.clearTimeout(statusTimerRef.current);
    }
    statusTimerRef.current = window.setTimeout(() => setStatusMessage(""), 2400);
  };

  const applyFormUpdate = (updater: (current: LetterFormState) => LetterFormState, presetChanged = false) => {
    setForm((currentForm) => {
      const nextForm = updater(currentForm);
      const prevParts = buildLetterParts(currentForm);
      const nextParts = buildLetterParts(nextForm);
      setLetterText((currentText) =>
        syncPreviewWithFormChange(currentText, prevParts, nextParts, presetChanged)
      );
      return nextForm;
    });
  };

  const handleFieldChange = <K extends keyof LetterFormState>(field: K, value: LetterFormState[K]) => {
    applyFormUpdate((current) => {
      let nextValue = value;
      if (typeof value === "string") {
        if (field === "startDate" || field === "endDate" || field === "letterDateInput") {
          nextValue = normalizeDateInput(value) as LetterFormState[K];
        } else if (field === "name") {
          nextValue = titleCaseName(value) as LetterFormState[K];
        } else if (field === "usnSuffix") {
          nextValue = normalizeUsnSuffix(value) as LetterFormState[K];
        }
      }

      const next: LetterFormState = { ...current, [field]: nextValue };

      if (field === "name" && typeof value === "string") {
        const person = findPerson(value);
        if (person) {
          next.name = person.name;
          next.usnSuffix = person.usnSuffix;
        }
      }

      if (
        field === "startDate" &&
        typeof nextValue === "string" &&
        (!current.endDate || current.endDate === current.startDate)
      ) {
        next.endDate = nextValue;
      }

      return next;
    }, field === "preset");
  };

  const handleTextChange = (nextText: string) => {
    setLetterText(nextText);
    const patch = extractFormPatchFromText(nextText, form);
    if (patch) {
      setForm((current) => ({ ...current, ...patch }));
    }
  };

  const handleApplyCollegeAlias = () => {
    applyFormUpdate((current) => {
      const college = findCollege(current.eventCollegeName);
      return college ? { ...current, eventCollegeName: college.name } : current;
    });
  };

  const handleApplyTeammateAliases = () => {
    applyFormUpdate((current) => ({
      ...current,
      teammateNames: parseTeammates(current.teammateNames)
        .map((teammate) => teammate.name)
        .join(", "),
    }));
  };

  const handleToggleTeammateChip = (personName: string) => {
    applyFormUpdate((current) => {
      const existing = parseTeammates(current.teammateNames).map((t) => t.name);
      const exists = existing.some((name) => name.toLowerCase() === personName.toLowerCase());
      const nextList = exists
        ? existing.filter((name) => name.toLowerCase() !== personName.toLowerCase())
        : [...existing, personName];

      return { ...current, teammateNames: nextList.join(", ") };
    });
  };

  const handleQuickDateRange = (daysAhead: number, durationDays: number) => {
    applyFormUpdate((current) => ({
      ...current,
      startDate: getOffsetDateValue(daysAhead),
      endDate: getOffsetDateValue(daysAhead + durationDays),
    }));
  };

  const handleDownloadPdf = () => {
    const firstName = slugifyFilenamePart(form.name, "USER");
    const eventSlug = slugifyFilenamePart(form.eventName, "EVENT");
    const currentYear = new Date().getFullYear();

    downloadPdfFromText(letterText, `${firstName}_${eventSlug}_${currentYear}.pdf`);
    showStatus("PDF downloaded.");
  };

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(letterText);
      showStatus("Letter copied to clipboard.");
    } catch {
      showStatus("Copy failed — select text manually.");
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleShareLink = async () => {
    try {
      const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(form))));
      const shareUrl = `${window.location.origin}${window.location.pathname}?draft=${encodeURIComponent(encoded)}`;
      await navigator.clipboard.writeText(shareUrl);
      showStatus("Shareable pre-filled link copied.");
    } catch {
      showStatus("Could not copy share link.");
    }
  };

  const handleRegenerate = () => {
    setLetterText(generatedParts.fullText);
    showStatus("Preview synced to template.");
  };

  const handleResetSample = () => {
    const freshText = buildLetterParts(defaultFormState).fullText;
    setForm(defaultFormState);
    setLetterText(freshText);
    localStorage.removeItem(STORAGE_KEY);
    if (window.location.search) {
      window.history.replaceState({}, "", window.location.pathname);
    }
    showStatus("Reset to 5th sem defaults.");
  };

  return (
    <div className="letter-page-container">
      <div className="letter-card-shell">
        <div className="section-header letter-header">
          <div className="section-eyebrow" aria-hidden="true">Document Generator</div>
          <h1 className="section-title">MacXCode Arena</h1>
          <p className="letter-subtitle">
            Not meant for love letters. <br />
            Hello friend of A5T3R — edit fields on the left and the letter on the right in parallel.
          </p>
        </div>

        <div className="letter-builder-body">
          <div className="letter-layout-grid">
            <LetterForm
              form={form}
              onFieldChange={handleFieldChange}
              onApplyCollegeAlias={handleApplyCollegeAlias}
              onApplyTeammateAliases={handleApplyTeammateAliases}
              onToggleTeammateChip={handleToggleTeammateChip}
              onQuickDateRange={handleQuickDateRange}
            />

            <LetterPreview
              text={letterText}
              isCustomEdited={isCustomEdited}
              previewMode={previewMode}
              statusMessage={statusMessage}
              onModeChange={setPreviewMode}
              onTextChange={handleTextChange}
              onDownloadPdf={handleDownloadPdf}
              onCopyText={handleCopyText}
              onPrint={handlePrint}
              onShareLink={handleShareLink}
              onRegenerate={handleRegenerate}
              onResetSample={handleResetSample}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
