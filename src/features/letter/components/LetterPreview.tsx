import type { PreviewMode } from "../types";
import { getTextStats } from "../utils/letterEngine";
import LetterPaperSheet from "./LetterPaperSheet";

type LetterPreviewProps = {
  text: string;
  isCustomEdited: boolean;
  previewMode: PreviewMode;
  statusMessage: string;
  onModeChange: (mode: PreviewMode) => void;
  onTextChange: (nextText: string) => void;
  onDownloadPdf: () => void;
  onCopyText: () => void;
  onPrint: () => void;
  onShareLink: () => void;
  onRegenerate: () => void;
  onResetSample: () => void;
};

export default function LetterPreview({
  text,
  isCustomEdited,
  previewMode,
  statusMessage,
  onModeChange,
  onTextChange,
  onDownloadPdf,
  onCopyText,
  onPrint,
  onShareLink,
  onRegenerate,
  onResetSample,
}: LetterPreviewProps) {
  const stats = getTextStats(text);

  return (
    <div className="letter-preview-container">
      <div className="preview-toolbar">
        <div className="preview-tabs" role="tablist" aria-label="Preview View Mode">
          <button
            type="button"
            role="tab"
            aria-selected={previewMode === "edit"}
            className={`preview-tab-btn ${previewMode === "edit" ? "active" : ""}`}
            onClick={() => onModeChange("edit")}
          >
            Editable Text
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={previewMode === "paper"}
            className={`preview-tab-btn ${previewMode === "paper" ? "active" : ""}`}
            onClick={() => onModeChange("paper")}
          >
            A4 Paper View
          </button>
        </div>

        <div className="preview-sync-badge" title="Form inputs and preview update each other in parallel">
          <span className={`sync-indicator ${isCustomEdited ? "custom" : "synced"}`} />
          <span>{isCustomEdited ? "Custom + Live Sync" : "Parallel Synced"}</span>
        </div>
      </div>

      {previewMode === "edit" ? (
        <textarea
          className="luxury-textarea-preview"
          value={text}
          onChange={(e) => onTextChange(e.target.value)}
          spellCheck={false}
          aria-label="Editable output letter preview"
        />
      ) : (
        <LetterPaperSheet text={text} />
      )}

      <div className="preview-footer-meta">
        <span>
          {stats.words} words · {stats.lines} lines · {stats.estimatedPages} page{stats.estimatedPages > 1 ? "s" : ""}
        </span>
        {statusMessage ? <span className="letter-pdf-status-msg">{statusMessage}</span> : null}
      </div>

      <div className="letter-btn-actions">
        <button type="button" onClick={onDownloadPdf} className="luxury-btn primary-btn">
          <span>Save PDF</span>
          <span className="btn-arrow" aria-hidden="true">↓</span>
        </button>
        <button type="button" onClick={onCopyText} className="luxury-btn">
          Copy Text
        </button>
        <button type="button" onClick={onPrint} className="luxury-btn">
          Print A4
        </button>
        <button type="button" onClick={onShareLink} className="luxury-btn">
          Share Link
        </button>
        {isCustomEdited ? (
          <button type="button" onClick={onRegenerate} className="luxury-btn">
            Reset Text
          </button>
        ) : null}
        <button type="button" onClick={onResetSample} className="luxury-btn">
          Reset All
        </button>
      </div>

      {/* Dedicated Print-Only Container */}
      <div className="print-only-sheet" aria-hidden="true">
        <LetterPaperSheet text={text} />
      </div>
    </div>
  );
}
