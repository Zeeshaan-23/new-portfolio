import { useRef, useState } from 'react';
import { useMutation, useQuery } from 'convex/react';
import { api } from '../../../convex/_generated/api';
import { useContent } from '../../content/contentContext';

const base = import.meta.env.BASE_URL;

function resolveSrc(src) {
  if (!src) return '';
  if (/^https?:\/\//i.test(src)) return src;
  return encodeURI(`${base}${src.replace(/^\/+/, '')}`);
}

function formatBytes(size) {
  if (typeof size !== 'number' || size <= 0) return '—';
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(2)} MB`;
}

function PhotoRow({ photo, onSave, onDelete }) {
  const [name, setName] = useState(photo.name);
  const [description, setDescription] = useState(photo.description);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');

  const dirty = name !== photo.name || description !== photo.description;

  const handleSave = async () => {
    setBusy(true);
    setNote('');
    try {
      await onSave({
        id: photo.id,
        name,
        description,
        alt: description.trim() || name.trim()
      });
      setNote('saved');
    } catch {
      setNote('save failed');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Delete "${photo.name}"? The file is removed too.`)) return;
    setBusy(true);
    setNote('');
    try {
      await onDelete({ id: photo.id });
    } catch {
      setNote('delete failed');
      setBusy(false);
    }
  };

  return (
    <li className="admin-photo">
      <div className="admin-photo-thumb">
        <img src={resolveSrc(photo.url)} alt={photo.alt || photo.name} loading="lazy" />
      </div>
      <div className="admin-photo-body">
        <div className="admin-fields">
          <label className="admin-field">
            <span className="admin-label">name</span>
            <input
              className="admin-input"
              type="text"
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                setNote('');
              }}
            />
          </label>
          <label className="admin-field is-span">
            <span className="admin-label">description</span>
            <input
              className="admin-input"
              type="text"
              value={description}
              onChange={(event) => {
                setDescription(event.target.value);
                setNote('');
              }}
            />
          </label>
        </div>

        <p className="admin-photo-meta">
          <span>
            uploaded{' '}
            {photo.timestamp ? new Date(photo.timestamp).toLocaleString() : 'unknown'}
          </span>
          <span>size {formatBytes(photo.size)}</span>
          {photo.fileName ? <span>{photo.fileName}</span> : null}
        </p>

        <div className="admin-item-actions">
          <button
            type="button"
            className="admin-btn is-primary"
            disabled={!dirty || busy || !name.trim()}
            onClick={() => void handleSave()}
          >
            save photo
          </button>
          <button
            type="button"
            className="admin-btn is-danger"
            disabled={busy}
            onClick={() => void handleDelete()}
          >
            delete
          </button>
          {note ? <span className="admin-muted">{note}</span> : null}
        </div>
      </div>
    </li>
  );
}

export default function AdminGallery() {
  const photos = useQuery(api.gallery.list);
  const content = useContent();
  const generateUploadUrl = useMutation(api.gallery.generateUploadUrl);
  const addPhoto = useMutation(api.gallery.add);
  const updatePhoto = useMutation(api.gallery.update);
  const removePhoto = useMutation(api.gallery.remove);

  const formRef = useRef(null);
  const [file, setFile] = useState(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);

  const handleUpload = async (event) => {
    event.preventDefault();
    setMessage(null);

    if (!file) {
      setMessage({ error: 'Choose a photo file first.' });
      return;
    }
    if (!file.type.startsWith('image/')) {
      setMessage({ error: 'The file must be an image.' });
      return;
    }

    const title = name.trim() || file.name.replace(/\.[^.]+$/, '');
    setBusy(true);

    try {
      const postUrl = await generateUploadUrl();
      const response = await fetch(postUrl, {
        method: 'POST',
        headers: { 'Content-Type': file.type || 'application/octet-stream' },
        body: file
      });
      if (!response.ok) throw new Error('The upload failed. Try again.');

      const { storageId } = await response.json();
      await addPhoto({
        name: title,
        description: description.trim(),
        alt: description.trim() || title,
        storageId,
        fileName: file.name,
        size: file.size,
        timestamp: Date.now()
      });

      formRef.current?.reset();
      setFile(null);
      setName('');
      setDescription('');
      setMessage({ ok: 'Photo added.' });
    } catch (error) {
      setMessage({ error: error?.message || 'Upload failed. Try again.' });
    } finally {
      setBusy(false);
    }
  };

  const handleImport = async () => {
    const defaults = photos !== undefined && photos.length === 0 ? content.gallery : [];
    if (defaults.length === 0) return;

    setBusy(true);
    setMessage(null);
    try {
      for (const item of defaults) {
        await addPhoto({
          name: item.label,
          description: item.description ?? '',
          alt: item.alt ?? item.label,
          src: item.src,
          timestamp: typeof item.timestamp === 'number' ? item.timestamp : Date.now()
        });
      }
      setMessage({ ok: 'Current photos imported. You can edit or delete them now.' });
    } catch (error) {
      setMessage({ error: error?.message || 'Import failed. Try again.' });
    } finally {
      setBusy(false);
    }
  };

  if (photos === undefined) {
    return <p className="admin-muted">Loading gallery...</p>;
  }

  const hasStaticDefaults = photos.length === 0 && content.gallery.length > 0;

  return (
    <div className="admin-stack">
      <section className="admin-card">
        <h2 className="admin-card-title">Add a photo</h2>
        <form className="admin-stack" ref={formRef} onSubmit={handleUpload}>
          <div className="admin-fields">
            <label className="admin-field">
              <span className="admin-label">file</span>
              <input
                className="admin-file"
                type="file"
                accept="image/*"
                onChange={(event) => {
                  setFile(event.target.files?.[0] ?? null);
                  setMessage(null);
                }}
              />
            </label>
            <label className="admin-field">
              <span className="admin-label">name</span>
              <input
                className="admin-input"
                type="text"
                value={name}
                placeholder="Defaults to the file name"
                onChange={(event) => setName(event.target.value)}
              />
            </label>
            <label className="admin-field is-span">
              <span className="admin-label">description</span>
              <input
                className="admin-input"
                type="text"
                value={description}
                placeholder="Short text for the photo"
                onChange={(event) => setDescription(event.target.value)}
              />
            </label>
          </div>

          <div className="admin-item-actions">
            <button type="submit" className="admin-btn is-primary" disabled={busy || !file}>
              {busy ? 'uploading...' : 'upload photo'}
            </button>
            <span className="admin-hint">
              The timestamp and file size are saved with the photo.
            </span>
          </div>

          {message?.ok ? (
            <p className="admin-status" role="status">
              {message.ok}
            </p>
          ) : null}
          {message?.error ? (
            <p className="admin-error" role="alert">
              {message.error}
            </p>
          ) : null}
        </form>
      </section>

      {hasStaticDefaults ? (
        <section className="admin-card">
          <h2 className="admin-card-title">Current gallery</h2>
          <p className="admin-hint">
            The site uses its built-in photo list until you import it. Import the current photos
            to edit or delete them here.
          </p>
          <div className="admin-item-actions" style={{ marginTop: '10px' }}>
            <button
              type="button"
              className="admin-btn is-primary"
              disabled={busy}
              onClick={() => void handleImport()}
            >
              {busy ? 'importing...' : `import ${content.gallery.length} photos`}
            </button>
          </div>
        </section>
      ) : null}

      <section className="admin-card">
        <h2 className="admin-card-title">Photos ({photos.length})</h2>
        {photos.length === 0 ? (
          <p className="admin-muted">No uploaded photos yet. The site shows none.</p>
        ) : (
          <ul className="admin-photo-list">
            {photos.map((photo) => (
              <PhotoRow
                key={photo.id}
                photo={photo}
                onSave={updatePhoto}
                onDelete={removePhoto}
              />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
