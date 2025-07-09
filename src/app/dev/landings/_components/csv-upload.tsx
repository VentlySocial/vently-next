"use client";

import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { bulkAddLandings } from '../_actions/landings-actions';
import Papa from 'papaparse';

const SAMPLE_CSV = `keyword,path,title,description\nexample-keyword,/example-path,Example Title,Example description here.`;

export default function CsvUpload() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    setError(null);
    setSuccess(false);
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        const data = results.data as Array<{ keyword: string, path: string, title: string, description: string }>;
        // Validate required fields
        const valid = data.every(row => row.keyword && row.path && row.title && row.description);
        if (!valid) {
          setError('CSV must have columns: keyword, path, title, description');
          setUploading(false);
          return;
        }
        try {
          await bulkAddLandings(
            data.map(row => ({
              keyword: row.keyword,
              path: row.path,
              title: row.title,
              description: row.description,
            }))
          );
          setSuccess(true);
        } catch (err) {
          console.error(err);
          setError('Failed to upload CSV.');
        } finally {
          setUploading(false);
        }
      },
      error: () => {
        setError('Failed to parse CSV.');
        setUploading(false);
      },
    });
  }

  function handleDownloadSample() {
    const blob = new Blob([SAMPLE_CSV], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sample-ad-landing-pages.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="flex flex-col gap-2">
      <label className="font-medium">Bulk Add via CSV</label>
      <Button
        type="button"
        onClick={handleDownloadSample}
        className="w-fit mb-2"
      >
        Download Sample CSV
      </Button>
      <input
        ref={inputRef}
        type="file"
        accept=".csv"
        className="block"
        onChange={handleFileChange}
        disabled={uploading}
      />
      <Button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        className="w-fit"
      >
        {uploading ? 'Uploading...' : 'Upload CSV'}
      </Button>
      {error && <div className="text-red-500 text-sm">{error}</div>}
      {success && <div className="text-green-600 text-sm">Upload successful!</div>}
      <div className="text-xs text-gray-500 mt-1">CSV columns required: <code>keyword, path, title, description</code></div>
    </div>
  );
} 