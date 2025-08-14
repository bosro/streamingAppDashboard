'use client';

import React, { useCallback, useState } from 'react';
import { useDropzone, Accept } from 'react-dropzone';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import { Upload, File, X, Image as ImageIcon } from 'lucide-react';

interface FileUploadProps {
  accept?: Accept;
  multiple?: boolean;
  maxFiles?: number;
  maxSize?: number; // in bytes
  onUpload: (files: File[]) => void;
  loading?: boolean;
  className?: string;
  disabled?: boolean;
}

export const FileUpload: React.FC<FileUploadProps> = ({
  accept,
  multiple = false,
  maxFiles = 10,
  maxSize = 100 * 1024 * 1024, // 100MB
  onUpload,
  loading = false,
  className,
  disabled = false,
}) => {
  const [uploadProgress, setUploadProgress] = useState(0);

  const onDrop = useCallback((acceptedFiles: File[], rejectedFiles: any[]) => {
    if (rejectedFiles.length > 0) {
      // Handle rejected files
      rejectedFiles.forEach((file) => {
        file.errors.forEach((error: any) => {
          if (error.code === 'file-too-large') {
            console.error(`File ${file.file.name} is too large`);
          } else if (error.code === 'file-invalid-type') {
            console.error(`File ${file.file.name} has invalid type`);
          }
        });
      });
    }

    if (acceptedFiles.length > 0) {
      onUpload(acceptedFiles);
    }
  }, [onUpload]);

  const {
    getRootProps,
    getInputProps,
    isDragActive,
    isDragAccept,
    isDragReject,
  } = useDropzone({
    onDrop,
    accept,
    multiple,
    maxFiles,
    maxSize,
    disabled: disabled || loading,
  });

  const getDropzoneClassName = () => {
    let baseClass = 'border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ';
    
    if (isDragAccept) {
      baseClass += 'border-status-success bg-status-success/10 ';
    } else if (isDragReject) {
      baseClass += 'border-status-error bg-status-error/10 ';
    } else if (isDragActive) {
      baseClass += 'border-accent-500 bg-accent-500/10 ';
    } else {
      baseClass += 'border-metallic-lightGray hover:border-accent-500 hover:bg-accent-500/5 ';
    }

    if (disabled || loading) {
      baseClass += 'opacity-50 cursor-not-allowed ';
    }

    return baseClass;
  };

  const acceptedFormats = accept ? Object.keys(accept).join(', ') : 'any file type';

  return (
    <div className={cn('space-y-4', className)}>
      <div
        {...getRootProps()}
        className={getDropzoneClassName()}
      >
        <input {...getInputProps()} />
        
        <div className="space-y-4">
          <div className="mx-auto h-16 w-16 rounded-full bg-metallic-darkGray flex items-center justify-center">
            {accept?.['image/*'] ? (
              <ImageIcon className="h-8 w-8 text-metallic-lightGray" />
            ) : (
              <Upload className="h-8 w-8 text-metallic-lightGray" />
            )}
          </div>

          {loading ? (
            <div className="space-y-2">
              <p className="text-metallic-white font-medium">Uploading...</p>
              <Progress value={uploadProgress} className="max-w-xs mx-auto" />
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-metallic-white font-medium">
                {isDragActive
                  ? 'Drop the files here...'
                  : 'Drag & drop files here, or click to select files'
                }
              </p>
              
              <div className="text-sm text-metallic-silver space-y-1">
                <p>Supported formats: {acceptedFormats}</p>
                <p>Max file size: {(maxSize / (1024 * 1024)).toFixed(0)}MB</p>
                {multiple && <p>Max files: {maxFiles}</p>}
              </div>
            </div>
          )}

          {!loading && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={disabled}
            >
              Choose Files
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export const FilePreview: React.FC<{
  files: File[];
  onRemove: (index: number) => void;
}> = ({ files, onRemove }) => {
  if (files.length === 0) return null;

  return (
    <div className="space-y-2">
      <h4 className="text-sm font-medium text-metallic-white">Selected Files:</h4>
      <div className="space-y-2">
        {files.map((file, index) => (
          <div
            key={index}
            className="flex items-center justify-between p-3 bg-metallic-darkGray rounded-lg"
          >
            <div className="flex items-center space-x-3">
              <File className="h-5 w-5 text-accent-500" />
              <div>
                <p className="text-sm font-medium text-metallic-white">{file.name}</p>
                <p className="text-xs text-metallic-silver">
                  {(file.size / (1024 * 1024)).toFixed(2)} MB
                </p>
              </div>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => onRemove(index)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
};