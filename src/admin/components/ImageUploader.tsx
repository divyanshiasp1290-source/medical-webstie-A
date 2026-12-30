import { useRef, useState } from 'react';
import { Image as ImageIcon, RotateCcw, Upload } from 'lucide-react';

interface ImageUploaderProps {
  label: string;
  value?: string;
  onChange: (dataUrl: string) => void;
  onClear?: () => void;
  variant?: 'square' | 'arch';
  hint?: string;
  clearLabel?: string;
}

export function ImageUploader({
  label,
  value,
  onChange,
  onClear,
  variant = 'square',
  hint = 'PNG, JPG, or WebP up to 2 MB (stored locally for preview).',
  clearLabel = 'Remove',
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (file: File | undefined) => {
    if (!file) return;
    setError(null);

    if (!file.type.startsWith('image/')) {
      setError('Please choose a valid image file (JPG, PNG, or WebP).');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError('Image must be 2 MB or smaller for local preview.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange(reader.result);
      }
    };
    reader.onerror = () => {
      setError('Could not read the selected image. Please try another file.');
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="va-field">
      <span className="va-label">{label}</span>
      <div className="va-uploader">
        <div className={`va-uploader-preview${variant === 'arch' ? ' is-arch' : ''}`}>
          {value ? (
            <img src={value} alt={`${label} preview`} />
          ) : (
            <ImageIcon size={22} aria-hidden="true" />
          )}
        </div>

        <div className="va-uploader-body">
          <div className="va-uploader-actions">
            <input
              ref={inputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              className="sr-only"
              onChange={(event) => {
                handleFileChange(event.target.files?.[0]);
                event.target.value = '';
              }}
            />
            <button
              type="button"
              className="va-btn va-btn-secondary va-btn-sm"
              onClick={() => inputRef.current?.click()}
            >
              <Upload size={14} aria-hidden="true" />
              {value ? 'Replace Image' : 'Upload Image'}
            </button>
            {value && onClear && (
              <button
                type="button"
                className="va-btn va-btn-ghost va-btn-sm"
                onClick={onClear}
              >
                <RotateCcw size={13} aria-hidden="true" />
                {clearLabel}
              </button>
            )}
          </div>
          <span className="va-help">{hint}</span>
          {error && <span className="va-error">{error}</span>}
        </div>
      </div>
    </div>
  );
}
