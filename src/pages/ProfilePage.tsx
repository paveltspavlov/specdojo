import { useState } from 'react';
import { useGame, useI18n } from '../game/GameContext';
import { parseProgress, STORAGE_KEY, type Progress } from '../lib/progress';

export function ProfilePage() {
  const { progress, setName, replaceProgress, reset } = useGame();
  const { t } = useI18n();
  const [message, setMessage] = useState('');
  const [confirming, setConfirming] = useState(false);

  function download() {
    const blob = new Blob([JSON.stringify(progress, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'specdojo-progress.json';
    link.click();
    URL.revokeObjectURL(url);
  }

  async function onImport(file: File | undefined) {
    if (!file) return;
    try {
      const parsed: Progress | null = parseProgress(JSON.parse(await file.text()));
      if (!parsed) {
        setMessage(t.importBad);
        return;
      }
      replaceProgress(parsed);
      setMessage(t.importOk);
    } catch {
      setMessage(t.importBad);
    }
  }

  return (
    <div className="stack page">
      <h1>{t.profile}</h1>
      <p className="note">{t.storageNote}</p>
      <label className="locator-task">
        {t.name}
        <input value={progress.name} maxLength={40} onChange={(event) => setName(event.target.value)} data-testid="profile-name" />
      </label>
      <div className="row-actions">
        <button type="button" className="primary" data-testid="export-progress" onClick={download}>
          {t.exportProgress}
        </button>
        <label className="ghost file">
          {t.importProgress}
          <input
            type="file"
            accept="application/json"
            data-testid="import-progress"
            onChange={(event) => void onImport(event.target.files?.[0])}
          />
        </label>
      </div>
      {message ? <p role="status">{message}</p> : null}
      <p className="muted">
        localStorage · <code>{STORAGE_KEY}</code>
      </p>
      {confirming ? (
        <div className="row-actions">
          <p>{t.resetConfirm}</p>
          <button
            type="button"
            className="danger"
            data-testid="reset-confirm"
            onClick={() => {
              reset();
              setConfirming(false);
            }}
          >
            {t.resetYes}
          </button>
          <button type="button" className="ghost" onClick={() => setConfirming(false)}>
            {t.back}
          </button>
        </div>
      ) : (
        <button type="button" className="danger" data-testid="reset-progress" onClick={() => setConfirming(true)}>
          {t.reset}
        </button>
      )}
    </div>
  );
}
