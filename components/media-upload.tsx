'use client';

import { useEffect, useState } from 'react';

type Preview = { name: string; url: string; video: boolean };

export function MediaUpload({ name, multiple = false, maxFiles = 1, maxImageMB = 8, maxVideoMB = 25 }: {
  name: string; multiple?: boolean; maxFiles?: number; maxImageMB?: number; maxVideoMB?: number;
}) {
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<Preview[]>([]);
  const [error, setError] = useState('');
  useEffect(() => {
    const next = files.map((file) => ({ name: file.name, url: URL.createObjectURL(file), video: file.type === 'video/mp4' }));
    setPreviews(next);
    return () => next.forEach((item) => URL.revokeObjectURL(item.url));
  }, [files]);
  return <div className="media-upload">
    <input name={name} type="file" accept="image/jpeg,image/png,image/webp,video/mp4" multiple={multiple} required={!multiple} onChange={(event) => {
      const next = Array.from(event.currentTarget.files || []);
      setFiles(next);
      const invalid = next.find((file) => !['image/jpeg','image/png','image/webp','video/mp4'].includes(file.type) || file.size > (file.type === 'video/mp4' ? maxVideoMB : maxImageMB) * 1024 * 1024);
      setError(next.length > maxFiles ? `Choose up to ${maxFiles} files.` : invalid ? `Images must be under ${maxImageMB} MB and MP4 videos under ${maxVideoMB} MB.` : '');
      event.currentTarget.setCustomValidity(next.length > maxFiles || invalid ? 'Please choose supported files within the size limit.' : '');
    }} />
    {error && <small className="upload-error" role="alert">{error}</small>}
    {previews.length > 0 && <div className="upload-previews" aria-label="Selected media preview">{previews.map((item) => <div className="upload-preview" key={item.url}>
      {item.video ? <video src={item.url} muted autoPlay loop playsInline controls preload="metadata" /> : <img src={item.url} alt={`Preview of ${item.name}`} />}
      <small>{item.name}</small>
    </div>)}</div>}
  </div>;
}
