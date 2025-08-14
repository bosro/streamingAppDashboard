"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FileUpload } from "@/components/ui/file-upload";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  FileVideo,
  Upload,
  Image as ImageIcon,
  Clock,
  Shield,
} from "lucide-react";
import { toast } from "react-hot-toast";

const contentSchema = z.object({
  title: z
    .string()
    .min(1, "Title is required")
    .max(200, "Title must be less than 200 characters"),
  description: z.string().optional(),
  category: z.enum(["VIDEOS", "SHORTS", "MINDGASM", "AUDIOBOOKS"], {
    error: "Category is required",
  }),
  type: z.enum(["VIDEO", "AUDIO"], {
    error: "Content type is required",
  }),
  fileUrl: z.string().url().optional(),
  hlsUrl: z.string().url().optional(),
  thumbnailUrl: z.string().url().optional(),
  duration: z.number().min(0, "Duration must be positive").optional(),
  isPremium: z.boolean().default(false),
  isAdultContent: z.boolean().default(false),
  tags: z.array(z.string()).default([]),
  isPublished: z.boolean().default(false),
});

type ContentFormData = z.infer<typeof contentSchema>;

interface ContentFormProps {
  initialData?: Partial<ContentFormData>;
  onSubmit: (data: ContentFormData) => void;
  isLoading?: boolean;
}

interface UploadProgress {
  file: number;
  thumbnail: number;
  hls: number;
}

export const ContentForm: React.FC<ContentFormProps> = ({
  initialData,
  onSubmit,
  isLoading = false,
}) => {
  const [uploadProgress, setUploadProgress] = useState<UploadProgress>({
    file: 0,
    thumbnail: 0,
    hls: 0,
  });
  const [isProcessing, setIsProcessing] = useState(false);

  const form = useForm<ContentFormData>({
    resolver: zodResolver(contentSchema),
    defaultValues: {
      title: "",
      description: "",
      category: "VIDEOS",
      type: "VIDEO",
      duration: 0,
      isPremium: false,
      isAdultContent: false,
      tags: [],
      isPublished: false,
      ...initialData,
    },
  });

  const contentType = form.watch("type");
  const category = form.watch("category");

  const handleFileUpload = async (
    files: File[],
    type: "content" | "thumbnail"
  ) => {
    if (files.length === 0) return;

    const file = files[0];
    setIsProcessing(true);

    try {
      // Mock upload with progress
      const progressKey = type === "content" ? "file" : "thumbnail";

      for (let i = 0; i <= 100; i += 10) {
        setUploadProgress((prev) => ({ ...prev, [progressKey]: i }));
        await new Promise((resolve) => setTimeout(resolve, 100));
      }

      // Mock URL
      const mockUrl = URL.createObjectURL(file);

      if (type === "content") {
        form.setValue("fileUrl", mockUrl);

        // Auto-detect duration for video/audio files
        if (file.type.startsWith("video/") || file.type.startsWith("audio/")) {
          const duration = await getMediaDuration(file);
          form.setValue("duration", Math.round(duration));
        }

        // Generate HLS for videos
        if (file.type.startsWith("video/")) {
          await generateHLS(file);
        }
      } else {
        form.setValue("thumbnailUrl", mockUrl);
      }

      toast.success(
        `${type === "content" ? "Content" : "Thumbnail"} uploaded successfully`
      );
    } catch (error) {
      toast.error(`Failed to upload ${type}`);
    } finally {
      setIsProcessing(false);
      setUploadProgress((prev) => ({
        ...prev,
        [type === "content" ? "file" : "thumbnail"]: 0,
      }));
    }
  };

  const generateHLS = async (file: File) => {
    // Mock HLS generation
    setUploadProgress((prev) => ({ ...prev, hls: 0 }));

    for (let i = 0; i <= 100; i += 5) {
      setUploadProgress((prev) => ({ ...prev, hls: i }));
      await new Promise((resolve) => setTimeout(resolve, 50));
    }

    const mockHlsUrl = URL.createObjectURL(file).replace(/\.[^/.]+$/, ".m3u8");
    form.setValue("hlsUrl", mockHlsUrl);

    setUploadProgress((prev) => ({ ...prev, hls: 0 }));
    toast.success("HLS stream generated successfully");
  };

  const getMediaDuration = (file: File): Promise<number> => {
    return new Promise((resolve) => {
      const media = document.createElement(
        file.type.startsWith("video/") ? "video" : "audio"
      );
      media.preload = "metadata";

      media.onloadedmetadata = () => {
        resolve(media.duration);
      };

      media.src = URL.createObjectURL(file);
    });
  };

  const formatDuration = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, "0")}:${secs
        .toString()
        .padStart(2, "0")}`;
    }
    return `${minutes}:${secs.toString().padStart(2, "0")}`;
  };

  const handleSubmit = (data: ContentFormData) => {
    if (!data.fileUrl && !initialData?.fileUrl) {
      toast.error("Please upload content file");
      return;
    }
    onSubmit(data);
  };

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
      {/* Basic Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileVideo className="h-5 w-5" />
            Content Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            label="Title"
            {...form.register("title")}
            error={form.formState.errors.title?.message}
            placeholder="Enter content title"
          />

          <div>
            <label className="block text-sm font-medium text-metallic-silver mb-2">
              Description
            </label>
            <textarea
              {...form.register("description")}
              rows={4}
              className="w-full px-3 py-2 border border-metallic-lightGray bg-metallic-darkGray rounded-md text-metallic-white placeholder-metallic-lightGray focus:ring-2 focus:ring-accent-500 focus:border-accent-500"
              placeholder="Describe your content..."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-metallic-silver mb-2">
                Category
              </label>
              <select
                {...form.register("category")}
                className="w-full px-3 py-2 border border-metallic-lightGray bg-metallic-darkGray rounded-md text-metallic-white focus:ring-2 focus:ring-accent-500"
              >
                <option value="VIDEOS">Videos</option>
                <option value="SHORTS">Shorts</option>
                <option value="MINDGASM">MindGasm</option>
                <option value="AUDIOBOOKS">Audiobooks</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-metallic-silver mb-2">
                Content Type
              </label>
              <select
                {...form.register("type")}
                className="w-full px-3 py-2 border border-metallic-lightGray bg-metallic-darkGray rounded-md text-metallic-white focus:ring-2 focus:ring-accent-500"
              >
                <option value="VIDEO">Video</option>
                <option value="AUDIO">Audio</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center space-x-2">
              <Switch
                checked={form.watch("isPremium")}
                onCheckedChange={(checked: boolean) =>
                  form.setValue("isPremium", checked)
                }
              />
              <label className="text-sm font-medium text-metallic-white">
                Premium Content
              </label>
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                checked={form.watch("isAdultContent")}
                onCheckedChange={(checked: boolean) =>
                  form.setValue("isAdultContent", checked)
                }
              />
              <label className="text-sm font-medium text-metallic-white flex items-center gap-1">
                <Shield className="h-4 w-4" />
                18+ Content
              </label>
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                checked={form.watch("isPublished")}
                onCheckedChange={(checked: boolean) =>
                  form.setValue("isPublished", checked)
                }
              />
              <label className="text-sm font-medium text-metallic-white">
                Published
              </label>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* File Upload */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Content Files
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Main Content File */}
          <div>
            <label className="block text-sm font-medium text-metallic-silver mb-2">
              {contentType === "VIDEO" ? "Video File" : "Audio File"}
            </label>

            {!form.watch("fileUrl") ? (
              <FileUpload
                accept={
                  contentType === "VIDEO"
                    ? { "video/*": [".mp4", ".mov", ".avi", ".mkv"] }
                    : { "audio/*": [".mp3", ".wav", ".m4a", ".flac"] }
                }
                onUpload={(files) => handleFileUpload(files, "content")}
                loading={uploadProgress.file > 0}
                className="border-2 border-dashed border-metallic-lightGray rounded-lg p-8"
              />
            ) : (
              <div className="flex items-center justify-between p-4 bg-metallic-darkGray rounded-lg">
                <div className="flex items-center gap-3">
                  <FileVideo className="h-8 w-8 text-accent-500" />
                  <div>
                    <p className="font-medium text-metallic-white">
                      Content uploaded
                    </p>
                    <p className="text-sm text-metallic-silver">
                      Ready for processing
                    </p>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => form.setValue("fileUrl", "")}
                >
                  Replace
                </Button>
              </div>
            )}

            {uploadProgress.file > 0 && (
              <div className="mt-2">
                <div className="flex items-center justify-between text-sm text-metallic-silver mb-1">
                  <span>Uploading content...</span>
                  <span>{uploadProgress.file}%</span>
                </div>
                <Progress value={uploadProgress.file} className="h-2" />
              </div>
            )}

            {uploadProgress.hls > 0 && (
              <div className="mt-2">
                <div className="flex items-center justify-between text-sm text-metallic-silver mb-1">
                  <span>Generating HLS stream...</span>
                  <span>{uploadProgress.hls}%</span>
                </div>
                <Progress value={uploadProgress.hls} className="h-2" />
              </div>
            )}
          </div>

          {/* Thumbnail */}
          <div>
            <label className="block text-sm font-medium text-metallic-silver mb-2">
              Thumbnail Image
            </label>

            {!form.watch("thumbnailUrl") ? (
              <FileUpload
                accept={{ "image/*": [".jpg", ".jpeg", ".png", ".webp"] }}
                onUpload={(files) => handleFileUpload(files, "thumbnail")}
                loading={uploadProgress.thumbnail > 0}
                className="border-2 border-dashed border-metallic-lightGray rounded-lg p-6"
              />
            ) : (
              <div className="flex items-center justify-between p-4 bg-metallic-darkGray rounded-lg">
                <div className="flex items-center gap-3">
                  <img
                    src={form.watch("thumbnailUrl")}
                    alt="Thumbnail"
                    className="h-16 w-24 object-cover rounded"
                  />
                  <div>
                    <p className="font-medium text-metallic-white">
                      Thumbnail uploaded
                    </p>
                    <p className="text-sm text-metallic-silver">
                      Preview image ready
                    </p>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => form.setValue("thumbnailUrl", "")}
                >
                  Replace
                </Button>
              </div>
            )}

            {uploadProgress.thumbnail > 0 && (
              <div className="mt-2">
                <div className="flex items-center justify-between text-sm text-metallic-silver mb-1">
                  <span>Uploading thumbnail...</span>
                  <span>{uploadProgress.thumbnail}%</span>
                </div>
                <Progress value={uploadProgress.thumbnail} className="h-2" />
              </div>
            )}
          </div>

          {/* Duration */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Input
                label="Duration (seconds)"
                type="number"
                {...form.register("duration", { valueAsNumber: true })}
                error={form.formState.errors.duration?.message}
                placeholder="0"
                leftIcon={<Clock className="h-4 w-4" />}
              />
              {(() => {
                const duration = form.watch("duration");
                return duration !== undefined && duration > 0 ? (
                  <p className="text-sm text-metallic-silver mt-1">
                    Formatted: {formatDuration(duration)}
                  </p>
                ) : null;
              })()}
            </div>

            <div>
              <label className="block text-sm font-medium text-metallic-silver mb-2">
                File URLs (Auto-generated)
              </label>
              <div className="space-y-2">
                {form.watch("fileUrl") && (
                  <div className="text-xs text-metallic-silver">
                    <span className="font-medium">File:</span> Available
                  </div>
                )}
                {form.watch("hlsUrl") && (
                  <div className="text-xs text-metallic-silver">
                    <span className="font-medium">HLS:</span> Available
                  </div>
                )}
                {form.watch("thumbnailUrl") && (
                  <div className="text-xs text-metallic-silver">
                    <span className="font-medium">Thumbnail:</span> Available
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tags */}
      <Card>
        <CardHeader>
          <CardTitle>Tags & Metadata</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-metallic-silver mb-2">
              Tags (comma-separated)
            </label>
            <Input
              placeholder="meditation, relaxation, premium..."
              onChange={(e) => {
                const tags = e.target.value
                  .split(",")
                  .map((tag) => tag.trim())
                  .filter(Boolean);
                form.setValue("tags", tags);
              }}
              defaultValue={form.watch("tags")?.join(", ")}
            />
          </div>

          {form.watch("tags")?.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {form.watch("tags").map((tag, index) => (
                <Badge key={index} variant="secondary">
                  {tag}
                </Badge>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Submit */}
      <div className="flex justify-end space-x-4">
        <Button type="button" variant="outline">
          Save as Draft
        </Button>
        <Button
          type="submit"
          loading={isLoading || isProcessing}
          loadingText={isProcessing ? "Processing..." : "Saving..."}
          disabled={isProcessing}
        >
          {initialData ? "Update Content" : "Create Content"}
        </Button>
      </div>
    </form>
  );
};
