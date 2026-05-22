import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';

export default function UploadZone({ onFile, file, label = 'DROP EVIDENCE IMAGE', multiple = false, maxFiles = 1 }) {
  const onDrop = useCallback(
    (accepted) => {
      if (accepted.length) onFile(multiple ? accepted : accepted[0]);
    },
    [onFile, multiple]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.jpg', '.jpeg', '.png', '.webp', '.bmp'] },
    multiple,
    maxFiles: multiple ? maxFiles : 1,
  });

  const preview = !multiple && file && file instanceof File
    ? URL.createObjectURL(file)
  : null;

  return (
    <div
      {...getRootProps()}
      className={`glass p-8 text-center cursor-pointer transition-all duration-300 ${
        isDragActive ? 'glow-cyan border-cyan-400' : ''
      }`}
      style={{
        borderStyle: 'dashed',
        borderWidth: 2,
        borderColor: isDragActive ? 'var(--cyan)' : 'rgba(0, 245, 255, 0.25)',
      }}
    >
      <input {...getInputProps()} />
      {preview ? (
        <img src={preview} alt="preview" className="max-h-48 mx-auto rounded-lg mb-4" />
      ) : (
        <div className="text-4xl mb-3 opacity-60">📁</div>
      )}
      <p className="font-display text-sm tracking-widest" style={{ color: isDragActive ? 'var(--cyan)' : 'var(--muted)' }}>
        {isDragActive ? 'DROP TO ANALYZE' : label}
      </p>
      <p className="text-xs mt-2 font-mono" style={{ color: 'var(--muted)' }}>
        JPG · PNG · WEBP · max 20MB{multiple ? ' · up to 20 files' : ''}
      </p>
    </div>
  );
}
