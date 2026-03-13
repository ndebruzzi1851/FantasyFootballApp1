import { useDropzone } from 'react-dropzone';

interface Props {
  onDrop: (files: File[]) => void;
  file?: File | null;
}

export default function FileDropzone({ onDrop, file }: Props) {
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'text/csv': ['.csv'], 'application/json': ['.json'] },
    maxFiles: 1,
  });

  return (
    <div
      {...getRootProps()}
      className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
        isDragActive ? 'border-emerald-500 bg-emerald-500/10' : 'border-slate-600 hover:border-slate-500'
      }`}
    >
      <input {...getInputProps()} />
      {file ? (
        <div>
          <p className="text-emerald-400 font-medium">{file.name}</p>
          <p className="text-sm text-slate-400 mt-1">{(file.size / 1024).toFixed(1)} KB</p>
        </div>
      ) : (
        <div>
          <p className="text-slate-300">Drop a CSV or JSON file here, or click to browse</p>
          <p className="text-sm text-slate-500 mt-1">Supported: .csv, .json</p>
        </div>
      )}
    </div>
  );
}
