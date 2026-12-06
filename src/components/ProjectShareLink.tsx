import { useState } from 'react';
import { pageUrl } from '../config/site';
import { useTranslation } from '../i18n';
import { projectPath } from '../utils/projectSlug';
import { projectMediaPath } from '../utils/projectMedia';
import type { Project } from '../types';

interface ProjectShareLinkProps {
  project: Pick<Project, 'name' | 'slug'>;
  className?: string;
  /** Ảnh/trang PDF đang xem. Ảnh đầu tiên là mặc định nên chỉ cần liên kết dự án. */
  mediaKey?: string | null;
}

/** Một nút duy nhất: sao chép liên kết tới đúng thứ đang xem (dự án, hoặc ảnh/trang PDF đang mở). */
export function ProjectShareLink({ project, className, mediaKey }: ProjectShareLinkProps) {
  const { t } = useTranslation();
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);
  const [manualUrl, setManualUrl] = useState<string | null>(null);
  const url = pageUrl(mediaKey && mediaKey !== 'image-1' ? projectMediaPath(project, mediaKey) : projectPath(project));

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedUrl(url);
      setManualUrl(null);
    } catch {
      setManualUrl(url);
    }
  };

  return (
    <span className={`${className || ''} flex flex-wrap gap-x-5 gap-y-2`}>
      <button type="button" onClick={() => void copyLink()} className="hover:text-amber-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700">
        {copiedUrl === url ? t.projectDetail.linkCopied : t.projectDetail.copyLink}
      </button>
      {manualUrl === url && (
        <input
          aria-label={t.projectDetail.copyLink}
          className="mt-2 block w-full rounded border border-stone-300 bg-white px-2 py-1 text-xs text-stone-700"
          readOnly
          value={url}
          onFocus={event => event.currentTarget.select()}
          onClick={event => event.currentTarget.select()}
        />
      )}
    </span>
  );
}
